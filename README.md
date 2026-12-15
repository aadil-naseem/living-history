# Living History

Step inside art history. A walkable 3D experience in the browser: a compass-shaped hub of four eras, with full first-person worlds built inside Van Gogh's *The Starry Night* and the Ajanta cave frescoes.

- `01_PROJECT_BRIEF.md`: what and why
- `02_TECHNICAL_BLUEPRINT.md`: how, phase by phase
- `03_DESIGN.md`: how it looks and moves
- `PROGRESS.md`: phase tracker, decisions and notes

## Run

```
npm install
npm run dev
```

`/` is the landing page and `/world` is the hub. `/world?scene=starry-night` and `/world?scene=padmapani` open a world directly, and `/world?webgl=off` shows the no-WebGL fallback.

## Controls

| Key | Action |
|---|---|
| `W A S D` | Move (`Shift` to run) |
| Mouse | Look, after a click |
| Arrow keys | Walk and turn, if the browser refuses mouse capture |
| `P` | See the flat painting, inside a world |
| `C` | Start or stop the cinematic tour |
| `H` | Hide the interface |
| `M` | Mute or unmute |
| `Esc` | Release the mouse |

Left untouched for ten seconds, the experience starts the cinematic tour by itself.

## Check

```
npm test
npm run lint
npm run build
```

## Assets

Every image is public domain or openly licensed; sources are in `src/assets/data/artworks.json` and `credits.json`, and are credited on the landing page. To rebuild them from the originals:

```
npm run assets:fetch
npm run assets:process
npm run assets:palettes
node scripts/build_world_textures.mjs
```

Desktop only. Pure static frontend: no backend, and nothing in the experience calls an AI model.
