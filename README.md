# TOPPLE · The comment section is the game

[![TOPPLE checks](https://github.com/0xSHSH/topple-reddit/actions/workflows/ci.yml/badge.svg)](https://github.com/0xSHSH/topple-reddit/actions/workflows/ci.yml) · [Play locally](#play-locally) · [Reddit playtest](#playtest-on-reddit) · [How it works](#how-it-works)

**Built for Reddit’s Games with a Hook Hackathon** using **Devvit Web, Phaser 3 and Matter.js**. TOPPLE is an interactive Reddit post for subreddit communities. Each player writes a short take and drops it onto a shared tower. A clever comment can become a gold support. A badly balanced block can bring the whole thread down.

| Pick a spot | Write a take | Aim | See where it lands |
|:---:|:---:|:---:|:---:|
| ![Practice tower of five snack suggestions](docs/images/start.png) | ![Writing Cinnamon toast in the composer](docs/images/write.png) | ![A translucent block previews the drop](docs/images/aim.png) | ![Cinnamon toast becomes the sixth block](docs/images/placed.png) |

*Screenshots from the local practice game. The [original concept artwork](assets/hero_mockup.jpeg) is included separately.*

## Play locally

Use Node.js 22.12 or newer and npm. No Reddit account is needed for practice.

```bash
git clone https://github.com/0xSHSH/topple-reddit.git
cd topple-reddit
npm ci
npm run dev
```

Open [127.0.0.1:5173](http://127.0.0.1:5173). Practice begins with five sample blocks. Drop as many as you like, try an off-center landing, or refresh to start again. All practice data stays in memory. Nothing is submitted to Reddit.

## How to play on Reddit

1. Open the interactive post and read the theme. Tap **+ Add a block** and write up to 80 characters.
2. Select **Aim & drop**. Drag across the playfield to move and tilt the preview. Choose **Cancel drop** to back out.
3. **Releasing in the playfield submits your text as a public Reddit comment under your username.** The server checks eligibility and simulates the tower.
4. Open **Records** for the Hall of Heights. A collapsed tower keeps the height it reached before the final drop.

| Rule | Effect |
|---|---|
| Daily tower | One placement per user per community per UTC day. A new post is scheduled at midnight UTC. |
| MEGA weekend | Friday through Sunday, participating communities share a tower and a daily placement limit. Monday starts a new local round. |
| Score of +5 or higher | Gold blocks have greater friction and lower density. |
| Score of −3 or lower | Rotten blocks have less grip and greater density. Accounts under five days old start with this material until score sync. |
| Vote sync | Scores refresh every ten minutes. The game replays the stack and checks for a collapse. |
| Tower limit | Up to 60 blocks per tower to bound simulation work. |

## Playtest on Reddit

The GitHub repository contains the source. A Reddit installation and live playtest are separate steps.

1. Use a Reddit developer account and a test subreddit you moderate. Confirm the app name in [devvit.json](devvit.json) is registered to your account. Change it to your own registered name if needed.
2. Run the commands below, replacing `YOUR_TEST_SUB` with the subreddit name without `r/`. The scripts fetch Devvit CLI 0.15.8 through npm.
3. In the subreddit moderator menu, select **TOPPLE: Create today's tower**. Open the post and check the theme and record.
4. In the test community, verify comment attribution, a second placement being blocked, score updates and **TOPPLE: Remove this block**. Check a second installation before relying on cross-community rankings.

```bash
npm run login
npm run build
npm run playtest -- YOUR_TEST_SUB
```

A playtest can create real comments and scheduled posts. Use a private test community. The CLI upload and publishing commands are intentionally separate from CI.

## How it works

```mermaid
flowchart LR
    A[Phaser client] -->|Text and position| B[Devvit Express API]
    B -->|Submit as player| C[Reddit comments]
    B --> D[Matter.js simulation]
    B --> E[(Devvit Redis)]
    C -->|Scheduled score sync| D
    D -->|Recomputed tower| E
    E -->|Ordered blocks| A
```

The client and server use the same fixed-step physics code. The server owns the block order and collapse verdict. The client checks for changes every 20 seconds while the tower is idle. The local practice adapter is excluded from the production bundle.

| Source | Purpose |
|---|---|
| [Tower scene](src/client/scenes/TowerScene.ts) | Touch controls, preview, sound and collapse animation |
| [Shared simulation](src/shared/sim.ts) | Drop order, settling, tilt and fall checks |
| [Game rules](src/shared/constants.ts) | Materials, thresholds and theme pool |
| [Server](src/server/index.ts) | Player API, moderator menu and scheduled jobs |
| [Tower state](src/server/core/towerState.ts) | Placement limits, comment mapping, Redis storage and vote updates |
| [Weekend rounds](src/server/core/megaTopple.ts) | UTC calendar and shared round selection |

## Verification

```bash
npm run check
npm test
npm run build
```

[GitHub Actions](.github/workflows/ci.yml) runs these commands on pushes and pull requests. Tests cover the Devvit manifest, input validation, weekend boundaries, deterministic replay, duplicate placements, vote changes and moderation. Reddit and Redis calls in these tests use mocks. Production builds write the post to `dist/client` and the server to `dist/server/index.cjs`.

**Release checks still needed:** authenticated Devvit playtest, live cron execution, moderation across installations, and performance with simultaneous players. Reddit comment submission and Redis persistence are separate operations. After a network failure, check the thread and reload before retrying.

[Original hackathon drafts](docs/original/) preserve the initial submission material. Use the instructions above for this version. [MIT license](LICENSE).


---

If you found this repository useful, you can support [Shanmukh Sharma’s open-source work](https://buymeacoffee.com/shanmukhsharma).

[![Buy me a coffee](https://img.shields.io/badge/Buy_me_a_coffee-FFDD00?style=flat-square&logo=buymeacoffee&logoColor=000000)](https://buymeacoffee.com/shanmukhsharma)
