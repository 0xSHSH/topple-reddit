# 🏗️ TOPPLE — Devpost One-Pager

![TOPPLE hero](assets/hero_mockup.jpeg)

> **The comment section is the game.** Every comment is a brick on a shared,
> daily, physics-simulated tower. Upvotes make blocks golden and load-bearing;
> downvotes make them crumble. Build high, don't topple — then come back tomorrow.

**Built on:** Devvit Web · Phaser 3 · matter-js · Redis · Reddit API
**Targets:** Best App with a Hook · Best Use of Phaser · Best Use of User Contributions · Best Use of Retention Mechanics

---

## The 10-second pitch
Open the post → a tower of strangers' hot takes is gently wobbling → you type a
take, aim, and drop your block → upvote a few (they turn gold and hold the tower
up) → push too far and the whole thing collapses in slow-motion. Fresh theme,
fresh foundation, tomorrow.

## Why it's only possible on Reddit
- **Comments ARE the blocks.** Each block is a real Reddit comment.
- **Votes ARE the physics.** Upvotes → gold/load-bearing; downvotes → rotten/unstable.
- **Subreddit identity.** Every sub gets its own tower + theme + record.
- **The crowd moderates by playing.** Bad takes get downvoted, rot, and fall away.

## The hook (why people return)
- **Daily**: new theme + foundation at 00:00 UTC.
- **Overnight cliffhanger**: votes keep shifting; your block — and the tower — can fall after you leave.
- **Weekly MEGA TOPPLE**: every subreddit builds ONE shared global tower (Fri→Sun).
- **Streaks, Hall of Heights, global Tallest Towers** keep score.

## The tech that makes judges nod
![Architecture](assets/architecture_diagram.jpeg)

A single **deterministic matter-js simulation** (`src/shared/sim.ts`) runs on
**both** the server (authoritative collapse verdict) and the Phaser client
(rendering). Same ordered block list in → identical tower out, on every device,
with **no real-time desync** — the unlock for a shared physics game on a
serverless platform.

## Play it
👉 **[Live demo post](#)** — tap "+ Add your block", type a take, aim, drop.

## Links
- App listing: developer.reddit.com/apps/topple
- Source: github.com/you/topple
- Demo video: (link)
