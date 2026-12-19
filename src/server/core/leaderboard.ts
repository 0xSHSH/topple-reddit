/** Hall of Heights (per-sub best days) + global Tallest Towers (per day). */
import { redis } from '@devvit/web/server';
import { KEYS } from '../../shared/constants';
import type { LeaderboardRow } from '../../shared/types';

/** Record a finished/standing tower height for a sub on a given date. */
export async function recordHeight(sub: string, date: string, height: number): Promise<void> {
  // zAdd keeps the MAX height per date because we only ever write upward.
  await redis.zAdd(KEYS.hallOfHeights(sub), { member: date, score: height });
  await redis.global.zAdd(KEYS.globalToday(date), { member: sub, score: height });
}

/** Top N days for a subreddit (highest towers ever). */
export async function hallOfHeights(sub: string, n = 10): Promise<LeaderboardRow[]> {
  const rows = await redis.zRange(KEYS.hallOfHeights(sub), 0, n - 1, {
    reverse: true,
    by: 'rank',
  });
  return rows.map((r, i) => ({ rank: i + 1, label: r.member, height: r.score }));
}

/** Top N subreddits today (cross-sub rivalry). */
export async function globalToday(date: string, n = 10): Promise<LeaderboardRow[]> {
  const rows = await redis.global.zRange(KEYS.globalToday(date), 0, n - 1, {
    reverse: true,
    by: 'rank',
  });
  return rows.map((r, i) => ({ rank: i + 1, label: r.member === 'MEGA' ? 'MEGA weekend' : `r/${r.member}`, height: r.score }));
}
