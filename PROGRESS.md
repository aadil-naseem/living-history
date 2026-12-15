# Progress

| Phase | Status | Notes |
|---|---|---|
| 0 | DONE (deploy deferred) | Vite + React 19.3 + R3F 9.8 + drei 10.7 + Tailwind 4. Spinning cube renders at `/world` on WebGL 2; `/` links to it. Tests, lint and build pass. |
| 1 | TODO | |
| 2 | TODO | |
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
- Design amendments A1-A5 are logged in `03_DESIGN.md` §10.

## Deferred

- Phase 0 live URL: neither the Vercel nor the Netlify CLI is installed, and deploying needs an account login. `vercel.json` is ready; `npm run build` output in `dist/` is what gets deployed.
