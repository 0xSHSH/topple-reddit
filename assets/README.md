# assets/

The game runs with **zero binary art** — block faces, the dust particle, and the
loading bar are all generated procedurally in `PreloadScene.ts`. This keeps the
bundle tiny and dodges the "AI slop art" pitfall.

## Optional: add sound for extra polish
Drop these files in `assets/sounds/`, then uncomment the `this.load.audio(...)`
lines in `src/client/scenes/PreloadScene.ts` and call `this.sound.play('thunk')`
at the relevant moments in `TowerScene.ts`:

| File | Played when | Vibe |
|---|---|---|
| `thunk.mp3` | a block lands & settles | soft wooden knock |
| `creak.mp3` | tower leans / wobbles | tension |
| `crash.mp3` | collapse begins | wooden avalanche |
| `chime.mp3` | new record set | triumphant sparkle |

Use royalty-free SFX (e.g. Kenney.nl, Freesound CC0). Keep each file < 100 KB.

## Optional: fonts
Place a `.woff2` in `assets/fonts/` and load it via CSS `@font-face` in
`style.css` if you want a more handcrafted look. A rounded, friendly sans
(e.g. Baloo 2, Fredoka) fits the workshop theme.
