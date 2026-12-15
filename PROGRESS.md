# Progress

| Phase | Status | Notes |
|---|---|---|
| 0 | DONE (deploy deferred) | Vite + React 19.3 + R3F 9.8 + drei 10.7 + Tailwind 4. Spinning cube renders at `/world` on WebGL 2; `/` links to it. Tests, lint and build pass. |
| 1 | DONE | 15 artworks (2 walkable, 13 flat) downloaded, resized to 1600px and described in `artworks.json`, each with a palette extracted from its own image. Licenses read from the Met and Wikimedia Commons records. `npm test` validates fields, files, palettes and licenses. |
| 2 | DONE | Compass hub at `/world`: ground with compass rose and quadrant tints, four primitive monuments, dusk sky, zone labels, first-person movement with collisions. Layout rules are unit-tested; walking, strafing, sprinting, turning and wall-stopping checked in the browser. |
| 3 | TODO | |
| 4 | TODO | |
| 5 | TODO | |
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

## Deferred

- Phase 1 collected the 15 artwork images. Extra textures for the two walkable worlds (for example the CC0 Ajanta Cave 1 wall photos by Biswas Dibyendu on Commons) are collected at the start of Phases 4 and 6, once each scene's needs are known.

- Phase 0 live URL: neither the Vercel nor the Netlify CLI is installed, and deploying needs an account login. `vercel.json` is ready; `npm run build` output in `dist/` is what gets deployed.
