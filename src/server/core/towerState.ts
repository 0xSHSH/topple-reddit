import { redis, reddit } from '@devvit/web/server';
import { randomUUID } from 'node:crypto';
import {
  KEYS,
  GOLD_THRESHOLD,
  ROTTEN_THRESHOLD,
  NEW_ACCOUNT_DAYS,
  MAX_DROP_ROT,
} from '../../shared/constants';
import type { Block, TowerState, UserState, VoteState, PlaceBlockResponse } from '../../shared/types';
import { simulate } from '../../shared/sim';
import { getThemeForDate } from './themes';
import { validateText } from './moderation';
import { recordHeight } from './leaderboard';
import type { Round } from './megaTopple';

const store = (r: Round) => (r.mega ? redis.global : redis);
const key = (r: Round) => KEYS.tower(r.owner, r.round);
const vote = (score: number): VoteState =>
  score >= GOLD_THRESHOLD ? 'gold' : score <= ROTTEN_THRESHOLD ? 'rotten' : 'normal';

export async function getTower(r: Round): Promise<TowerState> {
  const raw = await store(r).get(key(r));
  if (raw) return JSON.parse(raw);
  const best = await store(r).get(KEYS.record(r.owner));
  return {
    subreddit: r.mega ? 'MEGA' : r.sub,
    date: r.round,
    theme: r.mega ? 'Weekend MEGA · One shared tower' : await getThemeForDate(r.date),
    blocks: [],
    collapsed: false,
    record: best ? JSON.parse(best) : { height: 0, date: '', keystoneAuthor: null },
  };
}

export async function getUser(r: Round, uid: string, username: string): Promise<UserState> {
  const [raw, placed] = await Promise.all([
    redis.get(KEYS.userState(uid)),
    store(r).get(KEYS.userPlaced(uid, r.date)),
  ]);
  return {
    streak: 0,
    blocksPlaced: 0,
    blocksSurviving: 0,
    keystones: 0,
    skin: 'wood',
    isNewAccount: false,
    ...(raw ? JSON.parse(raw) : {}),
    username,
    placedToday: !!placed,
  };
}

// Serialize placement, vote changes and moderation for this tower only.
async function change<T>(r: Round, work: (t: TowerState) => Promise<T>) {
  const db = store(r),
    lock = key(r) + ':lock',
    token = randomUUID();
  await db.set(lock, token, { nx: true, expiration: new Date(Date.now() + 30000) });
  if ((await db.get(lock)) !== token) throw new Error('Tower busy');
  try {
    return await work(await getTower(r));
  } finally {
    if ((await db.get(lock)) === token) await db.del(lock);
  }
}

export async function placeBlock(
  r: Round,
  uid: string,
  postId: `t3_${string}`,
  input: unknown,
): Promise<PlaceBlockResponse> {
  const fail = (error: string) => ({ ok: false, error, toppled: false, height: 0, newRecord: false });
  const { text, x, rot } = (input ?? {}) as { text: unknown; x: number; rot: number };
  const mod = validateText(text);
  if (!mod.ok) return fail(mod.error!);
  if (!Number.isFinite(x) || !Number.isFinite(rot)) return fail('Choose a drop position.');
  const account = await reddit.getCurrentUser();
  if (!account) return fail('Sign in to play.');
  return change(r, async (tower) => {
    if (tower.collapsed) return fail('This tower has toppled.');
    if (tower.blocks.length >= 60) return fail('The tower is complete!');
    const user = await getUser(r, uid, account.username);
    if (user.placedToday) return fail('You already placed a block today.');
    const comment = await reddit.submitComment({ id: postId, text: mod.cleaned, runAs: 'USER' });
    const block: Block = {
      commentId: comment.id,
      author: account.username,
      text: mod.cleaned,
      x: Math.max(0, Math.min(1, x)),
      rot: Math.max(-MAX_DROP_ROT, Math.min(MAX_DROP_ROT, rot)),
      dropOrder: tower.blocks.length,
      score: 1,
      ts: Date.now(),
      voteState:
        Date.now() - account.createdAt.getTime() < NEW_ACCOUNT_DAYS * 86400000 ? 'rotten' : 'normal',
    };
    tower.blocks.push(block);
    tower.collapsed = simulate(tower.blocks).toppled;
    const height = tower.blocks.length - Number(tower.collapsed);
    const newRecord = height > tower.record.height;
    if (newRecord) tower.record = { height, date: r.round, keystoneAuthor: account.username };
    const db = store(r);
    user.blocksPlaced++;
    // Devvit transactions use installation scope. mSet preserves global scope too.
    const placedKey = KEYS.userPlaced(uid, r.date);
    await db.mSet({
      [key(r)]: JSON.stringify(tower),
      [placedKey]: '1',
      ...(newRecord ? { [KEYS.record(r.owner)]: JSON.stringify(tower.record) } : {}),
    });
    await db.expire(placedKey, 172800);
    await Promise.all([
      redis.set(KEYS.commentBlock(comment.id), JSON.stringify(r)),
      redis.set(KEYS.userState(uid), JSON.stringify(user)),
      recordHeight(r.mega ? 'MEGA' : r.sub, r.date, height),
    ]);
    return { ok: true, block, toppled: tower.collapsed, height, newRecord };
  });
}

export async function syncVotesForTower(r: Round) {
  const snapshot = await getTower(r);
  if (!snapshot.blocks.length || snapshot.collapsed) return;
  // Fetch outside the write lock, then merge by comment ID into the latest tower.
  const scores = new Map<string, number | null>();
  for (let i = 0; i < snapshot.blocks.length; i += 6) {
    await Promise.all(
      snapshot.blocks.slice(i, i + 6).map(async (b) => {
        try {
          const c = await reddit.getCommentById(b.commentId as `t1_${string}`);
          scores.set(
            b.commentId,
            c.removed || ['[deleted]', '[removed]'].includes(c.body) ? null : c.score,
          );
        } catch {
          /* A transient API failure must not rot a block. */
        }
      }),
    );
  }
  await change(r, async (t) => {
    if (t.collapsed) return;
    t.blocks = t.blocks.filter((b) => scores.get(b.commentId) !== null);
    t.blocks.forEach((b, i) => {
      b.dropOrder = i;
      const score = scores.get(b.commentId);
      if (typeof score === 'number') {
        b.score = score;
        b.voteState = vote(score);
      }
    });
    t.collapsed = simulate(t.blocks).toppled;
    await store(r).set(key(r), JSON.stringify(t));
  });
}

export async function removeBlock(id: string) {
  const raw = await redis.get(KEYS.commentBlock(id));
  if (!raw) return false;
  const r: Round = JSON.parse(raw);
  await change(r, async (t) => {
    t.blocks = t.blocks.filter((b) => b.commentId !== id).map((b, dropOrder) => ({ ...b, dropOrder }));
    t.collapsed = t.collapsed || simulate(t.blocks).toppled;
    await store(r).set(key(r), JSON.stringify(t));
  });
  await redis.del(KEYS.commentBlock(id));
  return true;
}
