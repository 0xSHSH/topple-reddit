# 📝 Devpost Submission Copy — TOPPLE

Paste these into the Devpost fields. Edit names/links before submitting.

## Project title
**TOPPLE — The Comment Section Is the Game**

## Tagline / short description
Every comment is a brick. A daily community physics tower where upvotes make
blocks golden and load-bearing, downvotes make them crumble. Build high, don't topple.

## Inspiration
r/place proved Redditors will collectively build something massive out of tiny
individual contributions. We asked the obvious next question: what if the comment
section had gravity? What if your hot take wasn't just text — but a physical brick
the whole subreddit has to balance on?

## What it does
TOPPLE gives each subreddit a fresh, themed tower every day. You write a short
take; it becomes a real Reddit comment AND a wooden block you aim and drop onto a
live, shared, physics-simulated tower. Upvotes turn blocks gold and load-bearing;
downvotes make them rot and slip. The community's collective goal is to beat
yesterday's height without toppling. When it falls, it collapses in slow-motion —
and a new foundation rises tomorrow.

## How we built it
- **Devvit Web** for the Interactive Post + serverless backend (Express).
- **Phaser 3** renders the game inside the post's WebView.
- **matter-js** runs a **deterministic** rigid-body simulation shared between
  client and server, so the tower looks identical everywhere with no real-time desync.
- **Redis** stores the ordered block list, leaderboards (sorted sets), streaks, themes.
- **Reddit API** creates a real comment per block and syncs comment scores → block
  vote-states. The Devvit **scheduler** posts a fresh tower daily and resyncs votes.

## Challenges we ran into
- **Deterministic shared physics.** A live shared world desyncs instantly. We
  switched to an append-and-resimulate model from a server-authoritative ordered
  list, with fixed timesteps and matched constants on both sides.
- **Mapping votes to physics** without making it punishing or exploitable.
- **Mobile input** — keeping text entry on the native keyboard while Phaser owns the canvas.
- **Spam resistance** that's fun, not bureaucratic (downvote-to-rot is in-game moderation).

## Accomplishments we're proud of
A genuinely shared, asynchronous physics game that is native to the Reddit feed,
a collapse moment that makes people gasp, and comments that are *literally* gameplay —
something no standalone web game could do.

## What we learned
Reddit's primitives (comments, votes, subreddit identity) are far richer as game
*mechanics* than as a scoreboard. And determinism is the unlock for
"multiplayer-feeling" physics on a serverless platform.

## What's next
- **MEGA TOPPLE**: weekly cross-subreddit event, one tower, no resets.
- Community-voted daily themes and cosmetic block skins.
- Seasonal physics (heavier "spooky" blocks in October).

## Built with
devvit, devvit-web, phaser, matter-js, typescript, redis, express, reddit-api, vite

## Prize categories targeted
Best App with a Hook · Best Use of Phaser · Best Use of User Contributions ·
Best Use of Retention Mechanics

## Demo post explanation
The demo post is a live, pre-seeded TOPPLE tower in a public subreddit. Tap
"+ Add your block", type a take, aim, and drop. Upvote a block to make it golden;
downvote one to watch it rot. The experience is fully self-explanatory from the post.
