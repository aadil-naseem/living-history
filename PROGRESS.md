# Progress

| Phase | Status | Notes |
|---|---|---|
| 0 | DONE | Vite + React 19.3 + R3F 9.8 + drei 10.7 + Tailwind 4. Deployed on Vercel from GitHub at https://living-history-pink.vercel.app/ and redeployed on every push to `main`. |
| 1 | DONE | 15 artworks (2 walkable, 13 flat) downloaded, resized to 1600px and described in `artworks.json`, each with a palette extracted from its own image. Licenses read from the Met and Wikimedia Commons records. `npm test` validates fields, files, palettes and licenses. |
| 2 | DONE | Compass hub at `/world`: ground with compass rose and quadrant tints, four primitive monuments, dusk sky, zone labels, first-person movement with collisions. Layout rules are unit-tested; walking, strafing, sprinting, turning and wall-stopping checked in the browser. |
| 3 | DONE | All 15 artworks stand as panels in their zones, read from `artworks.json` and shown unlit in their true colors. Facing a panel lifts it, glows it in its own palette and opens its info card. Every zone has a `[ coming soon ]` door. Tests cover panel placement and that removing a data entry removes its panel. |
| 4 | DONE | Starry Night world: the painting's own sky wrapped on a dome and animated along a flow field built from its swirls; 3D cypress, village, church and hills textured with crops of the painting; walking with collisions; `P` cross-fades to the flat painting. Layout unit-tested; sky motion and `P` checked in the browser. |
| 5 | DONE | West doorway is a gilt portal showing the painting. Walking in fades to the world; the exit portal or the "Return to the hub" button fades back, arriving in front of the villa. Checked end to end in the browser by walking both ways. |
| 6 | DONE | Ajanta Cave 1 world: a rock-cut hall with a colonnade, painted ceiling and lit shrine. The visitor carries a lamp, and Padmapani and three more Cave 1 murals come out of the dark as light reaches them; flickering oil lamps, drifting dust and a shaft of light over the shrine figure. South doorway is a portal. Layout unit-tested; the journey in and out walked in the browser. |
| 7 | DONE | Quality Low/High (remembered; auto-lowers on a struggling frame rate), cinematic tour (`C`, or by itself after 10 idle seconds: hub, Starry Night, hub, Ajanta, and round again), hide-UI (`H`), loading screen with progress bar, flat-artwork fallback when WebGL is missing. Checked in the browser: Low quality in both worlds, the full tour with no input, and the fallback forced with `?webgl=off`. |
| 8 | DONE | Hero page: the wordmark "STEP INSIDE" set wider than the page over footage of both worlds, which cross-fade every 9 seconds with a caption naming each; subhead, one gilt CTA, preview cards, and a credits section for every image. Phones get a plain desktop-only notice in place of the CTA and at `/world`. Checked in the browser: both reels play and swap, the wordmark overruns both edges, the CTA enters the hub. |
| 9 | NOT BUILT | Third walkable world (Tanjore or Pichwai). Left as a "coming soon" door, as the brief allows: a world built to a lower standard than the first two would weaken the pitch. |
| 10 | DONE | Credits for every image on the landing page; the "why this matters" line set into the hub floor around the compass rose; a synthesised ambient bed per scene with `M` to mute; hero type and transition timing settled in Phase 8. |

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

- The WebGL fallback was checked by forcing it with `/world?webgl=off`, not by turning off hardware acceleration in a real browser. Do that once before demo day.
- `/world?scene=starry-night` and `/world?scene=padmapani` open a world directly.

- Sound (`hooks/useAmbience.js`): each world plays an openly licensed recording (Satie's Gymnopédie No. 1 in Starry Night, a veena improvisation in Ajanta; see `credits.json`), and the hub has a bed synthesised with Web Audio. If a browser cannot play a file, that world falls back to a synthesised bed. Browsers only allow sound after a key press or click, so the untouched cinematic tour is silent. Nobody has listened to any of it yet: the recordings were chosen from their descriptions, and the levels are a first guess.
- After the first submission, three things were added: floating signs in the hub saying which worlds are open and which are coming soon (the visitor now lands facing both open doorways); a night sky of stars and a moon over the hub; and a fuller Starry Night village (brushwork on the buildings, dark outlines, glowing windows, bushes, more cypresses, a second line of hills, drifting points of light).
- The hero footage was recorded before those changes, so it shows the earlier, plainer village. Re-record it when convenient.
- Visual checks from here on use a headless Chromium (Playwright, kept outside the repo) at 1280x720, because the in-app preview pane does not always render.
- The hero footage is recorded from the running app: start `node scripts/capture_server.mjs`, then record the canvas from the browser console. Re-record it if either world's look changes.
- The claim in the brief about `starrynight.fablieai.com` and Google Arts & Culture has not been checked. The brief asks for that before it is said on stage.

## Deferred

- World textures are built by `node scripts/build_world_textures.mjs`:
  - Starry Night's sky, ground, hills and cypress are crops of the painting itself. The painted cypress is erased from the sky texture (by mirroring the brushwork either side) because the world has a 3D one.
  - Ajanta uses three CC0 photographs of Cave 1 wall paintings by Biswas Dibyendu (Wikimedia Commons: "Painting in Ajanta Cave 1-9", "1-25", "1-41"), listed in `scripts/texture-sources.json`. They need a line in the credits section.

