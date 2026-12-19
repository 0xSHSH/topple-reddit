# 🛠️ TOPPLE — Complete Setup Guide (zero to demo post)

Follow this exactly. Total time first run: ~30–45 minutes.

> Devvit evolves fast. If any command name or import differs, trust the output
> of `npm create devvit@latest` for your installed CLI version and use
> **WHERE_TO_COPY.md** to drop these files into that fresh template.

---

## 0. Prerequisites

- **Node.js 20+** (`node -v` must show v20 or higher).
- A **Reddit account** (use a throwaway if you like; you'll need to verify email).
- **Git** (optional but recommended).
- A code editor (VS Code recommended).

Install the Devvit CLI globally:

```bash
npm install -g devvit
devvit --version
```

---

## 1. Create your test subreddit (do this first)

1. On reddit.com, create a new subreddit, e.g. **r/topple_dev_yourname**.
   - Set it to **Public** or **Restricted** (NOT private — judges must see the demo post later).
   - Make yourself a moderator (you are by default as creator).
2. Note the exact name. You'll playtest here.

---

## 2. Get the code in place

### Option A — Recommended: start from the official template, then copy

```bash
npm create devvit@latest topple-app
# When prompted, choose the **Phaser** template (Devvit Web).
cd topple-app
```

Now open **WHERE_TO_COPY.md** and copy each file from THIS project into the
matching location in `topple-app`. This guarantees your `devvit.json`/build
wiring matches your exact CLI version.

### Option B — Use this folder directly

```bash
cd topple
npm install
```

If `devvit upload` later complains about config schema, fall back to Option A.

---

## 3. Log in and link the app

```bash
devvit login
```

A browser opens — authorize the CLI. Then make sure the `name` in `devvit.json`
is **globally unique** (e.g. `topple-yourname`). App names are taken first-come.

```bash
# rename if needed: edit "name" in devvit.json
```

---

## 4. Build

```bash
npm run build
```

This runs two builds:
- `vite build` → `dist/client/` (the Phaser WebView).
- `vite build --config vite.server.config.ts` → `dist/server/index.cjs` (the backend).

Both must succeed before upload. If the client build can't find `phaser`, run
`npm install` again.

---

## 5. Playtest live on your subreddit

```bash
devvit playtest r/topple_dev_yourname
```

- This hot-reloads the app into your subreddit.
- In the subreddit, use the **subreddit menu → "TOPPLE: Create today's tower"**
  (mod-only menu action) to create a live post.
- Open the post. You should see the foundation + the **"+ Add your block"** button.
- Type a take → aim → drop. A real comment appears in the comment section.

Keep `playtest` running while you iterate; edits rebuild automatically.

---

## 6. Verify the core loop (smoke test)

Run through **TEST_CHECKLIST** in this file (bottom) before recording anything.

---

## 7. Upload a private build (for yourself / testers)

```bash
npm run deploy      # = build + devvit upload
```

This uploads a versioned build. It is installable only by you until published.

Install it on your subreddit from the app details page that the CLI prints, or:

```bash
devvit install r/topple_dev_yourname
```

---

## 8. Schedule + daily post

The scheduler in `devvit.json` runs:
- `daily-reset` at `0 0 * * *` (00:00 UTC) → creates a fresh tower post.
- `sync-votes` every 10 minutes → updates gold/rotten states from comment scores.

To test the daily job without waiting, temporarily change the cron to
`*/5 * * * *` during development, then revert before submission.

---

## 9. Publish for the hackathon

```bash
devvit publish
```

- Submits your app for review to appear on **developer.reddit.com**.
- After approval, create your **public demo post** in a public subreddit and
  make sure there are already a few blocks on the tower so it looks alive.

### What to submit on Devpost
1. **App listing** — the developer.reddit.com link to your app.
2. **Demo post** — a public Reddit post running a live, pre-seeded tower.
3. (Optional) the developer satisfaction survey for the Feedback Award.

---

## 10. Pre-seed the demo tower (critical for judging)

Judges judge the live post. An empty tower is a dead demo. Before submission:
- Place 8–15 blocks yourself (or with friends) using fun on-theme takes.
- Upvote 2–3 so they turn **gold** (load-bearing, visible payoff).
- Downvote 1 so a **rotten** block is visible.
- Leave the tower standing but a little wobbly — tension sells it.

---

## TEST_CHECKLIST

- [ ] Post loads on **mobile web**, **desktop web**, and the **Reddit app**.
- [ ] First-time user understands the goal in < 10s with no instructions.
- [ ] Typing → aim → drop creates a block AND a real comment.
- [ ] Reloading the post shows the **identical** tower (determinism holds).
- [ ] Upvoting a block (then waiting for sync, or forcing sync-votes) turns it gold.
- [ ] Downvoting past the threshold turns a block rotten.
- [ ] A deliberately bad stack **topples** with slow-mo + dust + Results card.
- [ ] Rate limit blocks a 2nd placement by the same user the same day.
- [ ] Links / over-length / empty text are rejected with a clear message.
- [ ] Mod "Remove this block" menu action removes the block + re-indexes.
- [ ] Leaderboard shows Hall of Heights and toggles to Global.
- [ ] No console errors; 60fps with 30+ blocks on a mid-range phone.

## Common mistakes to avoid

- ❌ Private subreddit for the demo → judges can't play. Use Public.
- ❌ Empty tower at submission → looks broken. Pre-seed it.
- ❌ Changing physics constants on only one side → client/server disagree. Edit
      `src/shared/constants.ts` only; both import it.
- ❌ Forgetting to revert the test cron back to daily.
- ❌ Non-unique app `name` in devvit.json → upload fails.
