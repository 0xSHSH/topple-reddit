import express from 'express';
import { context, reddit, redis, createServer, getServerPort } from '@devvit/web/server';
import { getTower, getUser, placeBlock, syncVotesForTower, removeBlock } from './core/towerState';
import { hallOfHeights, globalToday } from './core/leaderboard';
import { roundFor } from './core/megaTopple';
import { KEYS } from '../shared/constants';

const app = express();
app.use(express.json({ limit: '4kb' }));
const round = () => roundFor(context.subredditName);

app.get('/api/init', async (_req, res) => {
  const r = round();
  const [tower, user] = await Promise.all([
    getTower(r),
    getUser(r, context.userId ?? 'anon', (await reddit.getCurrentUsername()) ?? ''),
  ]);
  res.json({ type: 'init', payload: { tower, user, megaActive: r.mega } });
});

app.post('/api/place', async (req, res) => {
  const r = round();
  if (!context.userId || !context.postId) {
    res.status(401).json({ payload: { message: 'Sign in to place a block.' } });
    return;
  }
  if (req.body?.round !== r.round || req.body?.mega !== r.mega) {
    res.status(409).json({ payload: { message: 'The round changed. Reload to play.' } });
    return;
  }
  const result = await placeBlock(r, context.userId, context.postId, req.body);
  res.json({ type: 'placeResult', payload: result });
});

app.get('/api/leaderboard', async (req, res) => {
  const r = round();
  const rows = req.query.scope === 'global' ? await globalToday(r.date) : await hallOfHeights(r.mega ? 'MEGA' : r.sub);
  res.json({ type: 'leaderboard', payload: rows });
});

async function createPost() {
  const r = round();
  const tower = await getTower(r);
  const post = await reddit.submitCustomPost({
    subredditName: r.sub,
    title: `TOPPLE · ${tower.theme} · ${r.date}`,
  });
  await redis.set(KEYS.postForDate(r.sub, r.date), post.id);
  return post;
}

app.post('/internal/scheduler/daily-reset', async (_req, res) => {
  const r = round();
  if (!(await redis.get(KEYS.postForDate(r.sub, r.date)))) await createPost();
  res.json({});
});
app.post('/internal/scheduler/sync-votes', async (_req, res) => {
  const r = round();
  // Each installation receives this cron. Only one needs to sync the shared tower.
  if (
    !r.mega ||
    (await redis.global.set('mega:sync:' + Math.floor(Date.now() / 600000), '1', {
      nx: true,
      expiration: new Date(Date.now() + 1200000),
    })) === 'OK'
  )
    await syncVotesForTower(r);
  res.json({});
});
app.post('/internal/menu/create-post', async (_req, res) => {
  const post = await createPost();
  res.json({
    navigateTo: `https://www.reddit.com/r/${context.subredditName}/comments/${post.id.slice(3)}`,
  });
});
app.post('/internal/menu/remove-block', async (_req, res) => {
  const removed = context.commentId && (await removeBlock(context.commentId));
  res.json({ showToast: removed ? 'Block removed.' : 'No matching block here.' });
});
app.post('/internal/triggers/install', async (_req, res) => {
  await getTower(round());
  res.json({});
});
const errorHandler: express.ErrorRequestHandler = (error, _req, res, _next) => {
  const busy = error instanceof Error && error.message === 'Tower busy';
  res
    .status(busy ? 409 : 500)
    .json({
      payload: {
        message: busy ? 'Tower busy. Try again shortly.' : 'Request failed. Refresh before retrying.',
      },
    });
};
app.use(errorHandler);
createServer(app).listen(getServerPort());
