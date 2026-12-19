# 📦 WHERE TO COPY — mapping this code into a fresh Devvit Phaser template

Use this if you start from `npm create devvit@latest` (Phaser template) — the
**recommended** path, because the generated `devvit.json` + build scripts match
your exact installed CLI version.

## Step 1 — Generate the template

```bash
npm create devvit@latest topple-app    # choose the Phaser template
cd topple-app
```

The generated layout is usually:

```
topple-app/
├── devvit.json (or devvit.yaml)
├── package.json
├── src/
│   ├── client/      # Phaser webview
│   ├── server/      # serverless backend
│   └── shared/      # shared types
└── ...
```

## Step 2 — Copy files (source → destination)

| Copy FROM this project | TO the template | Notes |
|---|---|---|
| `src/shared/types.ts` | `src/shared/types.ts` | overwrite |
| `src/shared/constants.ts` | `src/shared/constants.ts` | overwrite |
| `src/shared/sim.ts` | `src/shared/sim.ts` | **the core**; new file |
| `src/server/index.ts` | `src/server/index.ts` | merge routes if template has a starter |
| `src/server/core/*.ts` | `src/server/core/*.ts` | new folder |
| `src/client/main.ts` | `src/client/main.ts` | overwrite the template's entry |
| `src/client/index.html` | `src/client/index.html` | overwrite (keep template's script path style) |
| `src/client/style.css` | `src/client/style.css` | overwrite |
| `src/client/bridge/devvitBridge.ts` | `src/client/bridge/devvitBridge.ts` | new file |
| `src/client/objects/BlockSprite.ts` | `src/client/objects/BlockSprite.ts` | new file |
| `src/client/scenes/*.ts` | `src/client/scenes/*.ts` | new folder |
| `assets/` | `assets/` (or template's static dir) | optional sounds/fonts |

## Step 3 — Merge config (do NOT blindly overwrite)

Open the template's `devvit.json` and ADD these blocks from this project's
`devvit.json` (keep the template's `post.dir` / `server.entry` paths if they differ):

- `permissions` → ensure `reddit: { scopes: ["read","submit","modposts"] }`, `redis: true`, `media: true`.
- `menu.items` → the two menu actions (create post, remove block).
- `scheduler.tasks` → `daily-reset` and `sync-votes`.
- `triggers.onAppInstall` → `/internal/triggers/install`.

> If your template uses **devvit.yaml** instead of devvit.json, translate the
> same keys into YAML — the structure is identical.

## Step 4 — Merge dependencies

Make sure `package.json` includes (versions can match the template's pins):

```
dependencies:  @devvit/public-api, @devvit/web, express, matter-js, phaser
devDependencies: @types/express, @types/matter-js, devvit, typescript, vite
```

Then:

```bash
npm install
```

## Step 5 — Verify imports

The only thing that varies across Devvit versions is the **server import surface**
in `src/server/index.ts`:

```ts
import { context, reddit, redis, createServer, getServerPort } from '@devvit/web/server';
```

If your template imports these from a different path (e.g. `@devvit/server`),
change the import line to match — the rest of the code is unaffected.

## Step 6 — Build + playtest

```bash
npm run build
devvit playtest r/your_test_sub
```

Then continue from **SETUP_GUIDE.md → section 5**.

---

### TL;DR
`shared/` and `client/` and `server/core/` are pure, portable code — copy as-is.
Only `devvit.json` and the one server import line need to be aligned with your
template version.
