import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { redis, reddit } from '@devvit/web/server';
import { parseAppConfig } from '../node_modules/@devvit/shared-types/schemas/config-file.v1.js';
import { simulate } from '../src/shared/sim';
import { roundFor } from '../src/server/core/megaTopple';
import { validateText } from '../src/server/core/moderation';
import { placeBlock, getTower, syncVotesForTower, removeBlock } from '../src/server/core/towerState';

test('Devvit accepts the manifest', () => {
  assert.ok(parseAppConfig(readFileSync('devvit.json', 'utf8')).name);
});
test('weekend uses Friday across month and year boundaries', () => {
  const round = (d: string) => roundFor('test', new Date(d + 'T00:00Z'));
  assert.equal(round('2026-01-01').mega, false);
  assert.equal(round('2026-01-02').mega, true);
  assert.equal(round('2026-01-04').round, '2026-01-02');
  assert.equal(round('2026-01-05').mega, false);
  assert.equal(round('2023-01-01').round, '2022-12-30');
});
test('reject malformed text, empty text and URLs', () => {
  for (const s of [null, [], {}, ' ', 'a'.repeat(81), 'https://example.org', 'example.com'])
    assert.equal(validateText(s).ok, false);
  assert.equal(validateText('a'.repeat(80)).ok, true);
});
test('replay order is stable and an off-center stack can fall', () => {
  const blocks = Array.from({ length: 10 }, (_, dropOrder) => ({
    dropOrder,
    x: 0.5,
    rot: 0,
    score: 1,
    text: 'toast',
    ts: 0,
    author: 'test',
    commentId: String(dropOrder),
    voteState: 'normal' as const,
  }));
  assert.deepEqual(simulate(blocks), simulate([...blocks].reverse()));
  assert.equal(simulate(blocks).toppled, false);
  assert.equal(simulate(blocks.map((b) => ({ ...b, x: b.dropOrder % 2 ? 0.17 : 0.83 }))).toppled, true);
});
for (const day of ['2026-01-01', '2026-01-03']) {
  test('placement, duplicate protection, vote sync and removal ' + day, async (t) => {
    const r = roundFor('test', new Date(day));
    const stores = [redis, redis.global];
    for (const db of stores) {
      const data = new Map<string, string>();
      const mock = (name: string, fn: Function) => t.mock.method(db as any, name, fn as any);
      mock('get', (k: string) => data.get(k));
      mock('set', (k: string, v: string, opts: any) => {
        if (opts?.nx && data.has(k)) return '';
        data.set(k, v);
        return 'OK';
      });
      mock('del', (k: string) => data.delete(k));
      mock('mSet', (obj: Record<string, string>) =>
        Object.entries(obj).forEach(([k, v]) => data.set(k, v)),
      );
      mock('expire', () => 1);
      mock('zAdd', () => 1);
    }
    const user = { username: 'tester', createdAt: new Date(0) };
    t.mock.method(reddit, 'getCurrentUser', async () => user);
    const send = t.mock.method(reddit, 'submitComment', async () => ({ id: 't1_123' }));
    const place = (x: number) => placeBlock(r, 'user', 't3_post', { text: 'toast', x, rot: 0 });
    assert.equal((await place(NaN)).ok, false);
    assert.equal((await place(0.5)).height, 1);
    assert.equal((await place(0.5)).ok, false);
    assert.equal(send.mock.callCount(), 1);
    assert.equal(send.mock.calls[0].arguments[0].runAs, 'USER');
    t.mock.method(reddit, 'getCommentById', async () => ({ score: 6, body: 'toast' }));
    await syncVotesForTower(r);
    assert.equal((await getTower(r)).blocks[0].voteState, 'gold');
    assert.equal(await removeBlock('t1_123'), true);
    assert.equal((await getTower(r)).blocks.length, 0);
  });
}
