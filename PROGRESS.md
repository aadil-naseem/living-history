# Progress

| Phase | Status | Notes |
|---|---|---|
| 0 | DONE (deploy deferred) | Vite + React 19.3 + R3F 9.8 + drei 10.7 + Tailwind 4. Spinning cube renders at `/world` on WebGL 2; `/` links to it. Tests, lint and build pass. |
| 1 | DONE | 15 artworks (2 walkable, 13 flat) downloaded, resized to 1600px and described in `artworks.json`, each with a palette extracted from its own image. Licenses read from the Met and Wikimedia Commons records. `npm test` validates fields, files, palettes and licenses. |
| 2 | DONE | Compass hub at `/world`: ground with compass rose and quadrant tints, four primitive monuments, dusk sky, zone labels, first-person movement with collisions. Layout rules are unit-tested; walking, strafing, sprinting, turning and wall-stopping checked in the browser. |
| 3 | DONE | All 15 artworks stand as panels in their zones, read from `artworks.json` and shown unlit in their true colors. Facing a panel lifts it, glows it in its own palette and opens its info card. Every zone has a `[ coming soon ]` door. Tests cover panel placement and that removing a data entry removes its panel. |
| 4 | DONE | Starry Night world: the painting's own sky wrapped on a dome and animated along a flow field built from its swirls; 3D cypress, village, church and hills textured with crops of the painting; walking with collisions; `P` cross-fades to the flat painting. Layout unit-tested; sky motion and `P` checked in the browser. |
| 5 | DONE | West doorway is a gilt portal showing the painting. Walking in fades to the world; the exit portal or the "Return to the hub" button fades back, arriving in front of the villa. Checked end to end in the browser by walking both ways. |
| 6 | TODO | |
| 7 | TODO | |
| 8 | TODO | |
| 9 | TODO (stretch) | |
| 10 | TODO (stretch) | |

## Decisions

- Hosting target: Vercel (`vercel.json` rewrites every route to `index.html`).
- Indian heritage walkable world: Ajanta Cave 1, Bodhisattva Padmapani.
- Design amendments A1-A7 are logged in `03_DESIGN.md` §10.
- Artwork list is final. Changes from the first draft, all made after looking at the actual images:
  - Starry Night is stitched from the four public-domain Google Arts & Culture tiles on Commons; the single 44567px file is too large for Commons to resize.
  - Padmapani uses the public-domain reproduction, not the higher-resolution CC BY photo, which has a purple lighting cast.
  - Pichwai is Met 2022.436 (Deccan, 19th century); Met 456958 turned out to be a storage photo of folded cloth.
  - Shakuntala is dated 1898, per the Sree Chitra Art Gallery record on Google Arts & Culture.
- Asset pipeline: `npm run assets:fetch`, then `assets:process`, then `assets:palettes`. Originals stay in `.source-images/` (gitignored).

## Notes for later phases

- The info card is a screen-space card (`components/PanelCard.jsx`), not a 3D-anchored `<Html>`: it stays legible at any distance and angle. Zone and door labels do use `<Html>`.
- Under pointer lock there is no cursor, so "hover" means standing near a panel and facing it. Mouse hover also works when the pointer is free.
- All four zones have a ghost door for now. Phases 5 and 6 replace the West and South doors with portals.
- `<Html>` labels must be given `portal={labelLayer}`; see the comment in `hub/Zone.jsx`.
- The arrow keys walk and turn as a fallback when a browser refuses pointer lock; the prompt changes to say so.

## Deferred

- Phase 1 collected the 15 artwork images. Extra textures for the two walkable worlds (for example the CC0 Ajanta Cave 1 wall photos by Biswas Dibyendu on Commons) are collected at the start of Phases 4 and 6, once each scene's needs are known.

- Phase 0 live URL: neither the Vercel nor the Netlify CLI is installed, and deploying needs an account login. `vercel.json` is ready; `npm run build` output in `dist/` is what gets deployed.
