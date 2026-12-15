# Living History — Technical Blueprint

> **Read this first.** This file is the single source of truth for **how** to build Living History. The **what and why** live in `01_PROJECT_BRIEF.md` (the frozen brief). Hand an AI coding agent both files and it can build the whole project, phase by phase, with no further explanation.
>
> **Do not reopen idea selection.** The brief is frozen. This blueprint only decides *how* to build it.

---

## 0. Agent Operating Rules (apply to every phase)

| # | Rule |
|---|---|
| R1 | Read `01_PROJECT_BRIEF.md`, then this file, then `PROGRESS.md`. Resume at the first phase not marked DONE. |
| R2 | Work **one phase at a time, in order**. Do not start phase N+1 until every item in phase N's **Done when** passes. |
| R3 | **Zero cost.** No paid APIs, no billing-enabled keys. Every asset is either self-made, public-domain, or open-access with attribution. |
| R4 | **No live AI calls inside the demo.** All content (3D worlds, text, metadata) is pre-built and static. This keeps the experience deterministic and immune to model latency or judge-hardware variance — see Project Brief §8.4. |
| R5 | **No backend, no database.** Pure static frontend, deployable as a single build output. All "state" (quality setting, UI visibility) is local component state or `localStorage`, never anything that needs to persist across devices or viewers. |
| R6 | **Every external dependency (images, fonts) has a local fallback.** The build should run and demo fully offline once assets are downloaded in Phase 1. Never fetch an image from a remote URL at runtime. |
| R7 | **Honest labelling.** Any image sourced from a museum's open-access collection carries its attribution. Never present a stock asset as something built by the team. |
| R8 | **Protect the hero-feature phases.** Phase 4 (Starry Night world) and Phase 6 (Indian heritage world) get first claim on remaining time. If time is short, cut Phase 9 (third world) and the polish pass (Phase 10) first — never cut either hero world short, and never cut Phase 7 (demo safety) or Phase 8 (hero page). |
| R9 | **Commit once per phase.** Commit message format: `phase N: <title>`. Update `PROGRESS.md` at the end of every phase with what's done and what's deferred. |
| R10 | **Deterministic demo.** No randomization in the experience that would make two demo runs look different in an uncontrolled way (e.g., don't randomize camera paths or panel ordering). |

---

## 1. What We Are Building, and Where "AI" Actually Sits

**One paragraph.** Living History is a browser-based, walkable 3D experience: a compass-shaped hub holding four era/region zones, two of which contain a fully walkable first-person world built inside a real artwork (Starry Night, plus an Indian heritage pick). Pitch line: *"Step inside the art history the world already loves — and the art history it forgot."*

### 1.1 Where AI is used, stated plainly

| Capability | Method | Uses AI at demo time? |
|---|---|---|
| 3D scene code (shaders, geometry, React components) | Written with AI coding assistance (Claude Code) during the build | **No — this is build-time tooling, not a runtime feature.** |
| Artwork metadata / one-liners | Drafted with AI assistance, human-reviewed before use | No, pre-written |
| Walkable world content | Hand-authored 3D scenes, pre-built | No |

**The line to use on stage:** *"We used AI to help us build this fast. Nothing in the demo itself calls an AI model — it's all real-time 3D, running entirely in your browser."* This is an honest, strong answer if asked about AI — the project does not pretend to run live generation, and that is a feature (see R4), not an absence.

### 1.2 What makes Living History stand apart (use in pitch)

1. **The compass hub, not a single painting.** A near-identical single-artwork demo already exists publicly (see Brief §5, §9) — acknowledged openly. The hub structure is what doesn't exist elsewhere.
2. **India-forward, not India-as-afterthought.** The Indian heritage world is built to the same production standard as the Van Gogh world, not a lesser "also featured" panel.
3. **"Coming soon" as design, not as a gap.** The two unbuilt zones carry ghosted doorways labeled for future expansion — judges read ambition and restraint together, not an unfinished product.
4. **Works with zero input.** The cinematic auto-flythrough means the full experience lands even if a judge never touches the keyboard (Brief §8.4).

---

## 2. Hard Constraints

| Constraint | Decision |
|---|---|
| Budget | ₹0. Public-domain / open-access images only. |
| Team / time | Small team, short build window (plan for ~3 hours; see §9 build order). |
| Backend | None. Pure static frontend. |
| Hosting | Vercel or Netlify — either works; pick one in Phase 0 and do not revisit. |
| Demo data | Real artwork images and real historical/artistic information. Nothing fictional — unlike a simulated-data hackathon project, every artwork and fact shown must be accurate and sourced. |
| Devices | Desktop/laptop only. Mobile is explicitly out of scope — state this plainly in the UI rather than breaking silently (Brief §7.3). |

---

## 3. Architecture

### 3.1 System diagram

```
┌──────────────────────────── React (Vite, JS) ─────────────────────────────┐
│  /              Hero landing page (full-bleed visual, single CTA)          │
│  /world         Hub (compass layout, 4 zones, WASD movement)               │
│     └─ portal → walkable world: Starry Night                               │
│     └─ portal → walkable world: Indian heritage pick                       │
│                                                                             │
│  React Three Fiber <Canvas> renders all 3D; React/Tailwind renders all UI  │
│  overlay (toggles, labels, loading screen) via @react-three/drei <Html>    │
└─────────────────────────────────────────────────────────────────────────────┘
                                 │
                 static assets bundled at build time
                                 │
              /assets/images  (flat high-res art, by zone)
              /assets/textures (3D world textures)
              /assets/data    (artwork metadata JSON)
```

No backend layer, no API calls, no database. This is deliberately the simplest architecture that supports the brief — a frontend-only build is the correct choice here, not a shortcut.

### 3.2 Layer responsibilities

| Layer | Responsibility | Rule |
|---|---|---|
| `scenes/` | One file per walkable world (Starry Night, Indian heritage pick) | Self-contained: owns its own geometry, shaders, camera paths |
| `hub/` | Compass terrain, zone structures, panel placement, portals | Reads artwork metadata from `assets/data`, does not hardcode content inline |
| `components/` | UI overlay: toggles, loading screen, panel info cards, hero page | No 3D logic — pure React/Tailwind |
| `assets/data/` | JSON metadata per artwork (title, artist, year, era, one-liner, walkable flag, attribution) | Single source of truth for all displayed text — scenes and panels both read from here, nothing is duplicated inline |

### 3.3 The shared spine (how pieces connect)

```
Hero page ──CTA──► Hub (compass, 4 zones, flat panels from assets/data)
                       │
                       ├─ portal (West zone)  ──► Starry Night walkable world
                       │                             ├─ cinematic flythrough
                       │                             ├─ painting-view toggle
                       │                             └─ exit portal ──► back to Hub
                       │
                       └─ portal (South zone) ──► Indian heritage walkable world
                                                     (same feature set as above)
```

Every zone's flat panels and every walkable world's metadata (title, artist, one-liner) are pulled from the same `assets/data/artworks.json` — written once in Phase 1, never duplicated.

### 3.4 Degradation ladder (every dependency that could fail on demo day)

| Dependency | Normal | Fallback | Visible flag |
|---|---|---|---|
| WebGL / GPU performance | Full 3D at High quality | Quality toggle set to Low (fewer particles, reduced draw distance) | Quality setting shown in UI |
| WebGL unavailable entirely | — | Static page showing the flat high-res image + artwork info instead of the 3D canvas | A plain message: "3D view isn't available on this device — here's the artwork" |
| Judge doesn't use keyboard | Manual WASD exploration | Cinematic auto-flythrough plays automatically / on single keypress (`C`) | Flythrough control hint shown on entering a walkable world |
| Large texture load time | Instant load on fast connection | Loading screen with progress bar, never a blank white screen | Progress bar visible until scene is ready |
| Image licensing uncertainty | Confirmed public-domain source | Swap to a confirmed-safe alternative from the same open-access collection | Attribution text next to every image |

### 3.5 Controls reference (lock this early, keep consistent across both worlds)

| Key | Action |
|---|---|
| `W A S D` | Move |
| Mouse | Look (pointer lock) |
| `P` | Painting view toggle (flat image overlay/crossfade) |
| `C` | Start/stop cinematic flythrough |
| `H` | Hide all UI (for clean screenshots/recording) |
| `Esc` | Release mouse pointer lock |

---

## 4. Tech Stack

| Area | Choice | Why |
|---|---|---|
| Framework | **React + Vite** | Fast dev server, instant hot reload, simple static build output |
| 3D | **Three.js** via **@react-three/fiber**, **@react-three/drei** | Industry-standard, huge amount of AI-assistant training data for troubleshooting, `drei` gives pointer-lock controls, `<Html>` overlay, texture loaders for free |
| Styling | **Tailwind CSS** | Fast UI/overlay styling without custom CSS overhead |
| Animation | **GSAP** (optional, for cinematic camera paths) or hand-rolled `useFrame` easing | GSAP is simpler for scripted camera tours; hand-rolled is fine if avoiding an extra dependency |
| Hosting | **Vercel** or **Netlify** | Zero-config static deploy, instant live URL, pick one and do not revisit |
| Image sources | **Met Open Access**, **Wikimedia Commons**, public-domain scans | Free, legally safe, must carry attribution |

**Version note:** match React Three Fiber major version to the installed React major version (R3F v9 ↔ React 19; R3F v8 ↔ React 18) — check this in Phase 0 before installing anything else, a mismatch here is a common source of wasted build time.

---

## 5. Repository Structure (target)

```
living-history/
├── 01_PROJECT_BRIEF.md
├── 02_TECHNICAL_BLUEPRINT.md
├── PROGRESS.md                    # phase tracker, updated every phase
├── README.md
├── index.html
├── src/
│   ├── main.jsx
│   ├── App.jsx                    # routes: "/" hero, "/world" hub
│   ├── pages/
│   │   └── Hero.jsx
│   ├── hub/
│   │   ├── Hub.jsx                 # compass terrain + 4 zone structures
│   │   ├── Zone.jsx                # one reusable zone (structure + panels + portal)
│   │   └── Panel.jsx               # single flat artwork panel (image + info card)
│   ├── scenes/
│   │   ├── StarryNight.jsx
│   │   └── IndianHeritageWorld.jsx # name after final pick, e.g. AjantaFresco.jsx
│   ├── components/
│   │   ├── LoadingScreen.jsx
│   │   ├── QualityToggle.jsx
│   │   ├── UIOverlay.jsx           # hide-UI, control hints
│   │   └── PaintingViewToggle.jsx
│   ├── hooks/
│   │   ├── useQualitySetting.js
│   │   └── useCinematicFlythrough.js
│   └── assets/
│       ├── images/                 # flat high-res art, organized by zone
│       │   ├── north/  south/  east/  west/
│       ├── textures/               # 3D world textures (sky, ground, foliage)
│       └── data/
│           └── artworks.json        # single source of truth, see §6
├── public/
└── package.json
```

---

## 6. Data Model (`assets/data/artworks.json`)

Every artwork — walkable or flat-panel — is one entry. Scenes and hub panels both read from this file; nothing is hardcoded inline in components.

```json
{
  "id": "starry-night",
  "title": "The Starry Night",
  "artist": "Vincent van Gogh",
  "year": 1889,
  "era": "Post-Impressionism",
  "zone": "west",
  "walkable": true,
  "oneLiner": "Painted from memory at an asylum window, the sky became more alive than the village below.",
  "imagePath": "assets/images/west/starry-night.jpg",
  "attribution": "Public domain — Museum of Modern Art"
}
```

**Required fields for every entry:** `id`, `title`, `artist`, `year` (or era range if exact year unknown), `era`, `zone` (`north`|`south`|`east`|`west`), `walkable` (boolean), `oneLiner`, `imagePath`, `attribution`.

**Zone content targets (draft — confirm licensing in Phase 1):**

| Zone | Era/Region | Walkable entry | Flat-panel entries (3–5) |
|---|---|---|---|
| West | Renaissance/Modern | Starry Night | Mona Lisa, one additional Van Gogh, one Michelangelo |
| South | Indian Heritage | Ajanta fresco *or* Raja Ravi Varma (final pick in Phase 1) | Dancing Girl of Mohenjo-daro, Tanjore painting, Pichwai piece, the non-chosen Ajanta/Raja Ravi Varma option |
| North | Classical/Greco-Roman | — (flat only) | Parthenon frieze, a Greek vase, a Roman bust |
| East | Ancient/Egyptian | — (flat only) | Egyptian tomb painting, a sarcophagus, a hieroglyph panel |

---

## 7. Phase Plan

> Each phase ends in a working, demoable state. **If time runs out, stop at the end of whichever phase you're in and submit that.** See §9 for the priority summary.

### PHASE 0 — Project Setup
**Goal:** Empty but running 3D scene in the browser, deployed to a live URL.

- [ ] `npm create vite@latest living-history -- --template react`
- [ ] Install: `three @react-three/fiber @react-three/drei tailwindcss`, confirm React/R3F version match (§4 note)
- [ ] Set up Tailwind
- [ ] Create folder structure per §5
- [ ] Basic `<Canvas>` rendering a spinning cube, confirms pipeline works
- [ ] Deploy empty shell to Vercel/Netlify — confirm live URL works end to end
- [ ] Git repo initialized, committed

**Done when:** a live URL loads and shows a rotating cube in the browser.

---

### PHASE 1 — Content Collection
**Goal:** Every asset and fact needed is downloaded, organized, and sitting in `assets/` before any 3D building starts.

- [ ] Finalize the artwork list per §6 table, including the final Indian-heritage walkable pick
- [ ] Download highest-resolution legally usable images for every entry (Met Open Access / Wikimedia Commons / confirmed public domain)
- [ ] Write `assets/data/artworks.json` — every entry complete per the schema in §6
- [ ] Confirm licensing/attribution for every image is correct and demo-safe
- [ ] Commit all assets and the data file

**Done when:** `artworks.json` validates (every required field present for every entry) and every `imagePath` resolves to a real file in the repo.

---

### PHASE 2 — Hub Terrain & Compass Layout
**Goal:** A single 3D ground plane exists, with four zones visually distinguishable and a compass orientation.

- [ ] Ground plane (simple geometry, textured or colored by quadrant)
- [ ] Four placeholder zone structures (basic geometric shapes — a box with a triangle roof reads as "temple," a cylinder arrangement reads as "colosseum")
- [ ] Basic lighting (ambient + one directional light)
- [ ] First-person WASD camera movement around the hub (no portals yet)
- [ ] Zone labels floating above each structure (direction + era name, via `<Html>`)

**Done when:** a visitor can walk freely around the hub and identify all four zones by label and silhouette alone.

---

### PHASE 3 — Flat Panels in the Hub
**Goal:** Every zone displays real artwork, read from `artworks.json`.

- [ ] Textured planes mounted per zone, sourced from Phase 1 images
- [ ] Each panel shows title + artist + one-liner on hover/click (`<Html>` overlay)
- [ ] "Coming soon" ghosted doorway in each zone (semi-transparent plane + label) — applies to zones without a walkable world (North, East, and whichever of West/South doesn't get built first)
- [ ] All panel content pulled from `artworks.json`, nothing hardcoded

**Done when:** every zone shows its full set of flat panels with correct, readable info, and removing an entry from `artworks.json` removes its panel without a code change.

---

### PHASE 4 — First Walkable World: Starry Night
**Goal:** One complete, living, walk-inside painting. This is a hero feature — protect this phase's time above all else (R8).

- [ ] Separate scene component for the Starry Night world
- [ ] Skybox or dome with Van Gogh's palette and swirl pattern
- [ ] Animated shader or particle system for the swirling sky — this single effect is the primary "wow," do not cut it for time
- [ ] Simple foreground geometry: cypress tree silhouette, village rooftops, church spire — textured in Van Gogh's palette, not literally brush-stroke-sculpted
- [ ] WASD + mouse-look movement inside this world
- [ ] Painting-view toggle (`P`) — crossfade to the original flat painting for comparison

**Done when:** a visitor can walk inside a visibly animated, recognizable Starry Night world and toggle back to the flat painting.

---

### PHASE 5 — Portal Connection
**Goal:** Hub and walkable world are joined into one seamless journey.

- [ ] Glowing portal object placed in the West zone of the hub
- [ ] Walking into the portal transitions (fade or zoom) into the Starry Night scene
- [ ] A way back to the hub (exit portal or UI button)

**Done when:** a visitor can walk from the hero page, into the hub, into Starry Night, and back to the hub, with no manual navigation (URL typing, page reload) required.

---

### PHASE 6 — Second Walkable World: Indian Heritage Pick
**Goal:** Prove the differentiator — this is the actual point of the project, built to the same standard as Phase 4 (R8).

- [ ] Repeat Phase 4's approach for the chosen Indian heritage artwork (Ajanta fresco or Raja Ravi Varma scene)
- [ ] Same level of polish/effort as Starry Night — no shortcutting geometry, lighting or the signature animated effect for this world
- [ ] Portal placed in the South zone, connected per Phase 5's pattern

**Done when:** the Indian heritage world is, by inspection, not visibly less complete than the Starry Night world.

---

### PHASE 7 — Demo Safety Features
**Goal:** The experience survives any judge's laptop and any live-demo nerves.

- [ ] Quality toggle (Low/High) implemented across both walkable worlds
- [ ] Cinematic auto-flythrough camera path for each walkable world (`C` key)
- [ ] Hide-UI toggle (`H` key)
- [ ] Loading screen with progress bar
- [ ] WebGL-unavailable fallback (flat image + info) tested by disabling hardware acceleration

**Done when:** the experience has been tested once in Low quality, once with the flythrough only (no manual input), and once with WebGL force-disabled — all three produce a coherent result.

---

### PHASE 8 — The Hero Landing Page ⭐
**Goal:** The page a judge sees first, possibly with zero live pitch alongside it, has to convert alone.

- [ ] Full-bleed hero section: looping preview clip or still of the Starry Night world
- [ ] Headline + subhead per Brief §11
- [ ] Single clear CTA button → "Enter the World"
- [ ] Optional brief scroll-down section: 3–4 small preview cards (hub, Indian heritage world, Starry Night world)
- [ ] Desktop-only notice shown plainly if opened on a phone, rather than breaking silently

**⭐ This is the minimum phase for a complete, submittable product: hub + 2 walkable worlds + a hero page that sells it in 10 seconds. If only this phase is reached, submit here.**

**Done when:** a first-time visitor, shown only the hero page, can state in one sentence what they're about to do and wants to click the CTA.

---

### PHASE 9 — Third Walkable World (stretch)
**Goal:** Tanjore or Pichwai, if and only if Phases 0–8 are fully done with time remaining. Same pattern as Phase 4/6.

---

### PHASE 10 — Polish Pass (stretch)
**Goal:** Everything that makes it feel finished rather than functional, attempted only after Phase 9 or in place of it.

- [ ] Transition animation timing/easing refined
- [ ] Typography pass on all UI/overlay text
- [ ] Sound design pass (ambient loop per world)
- [ ] Visible attribution/credits section for all sourced images
- [ ] One-line "why this matters" text woven into the hub itself, not only the hero page

---

## 8. PROGRESS.md template

Create this file in Phase 0 and update it at the end of every phase:

```markdown
# Progress

| Phase | Status | Notes |
|---|---|---|
| 0 | DONE | Deployed empty shell at <url> |
| 1 | ... | ... |
```

---

## 9. Priority Summary If Time Runs Out

| Phases completed | What you can submit |
|---|---|
| 0–3 | A navigable, informative art hub, no walkable worlds — weak but real, and honest |
| 0–5 | Hub + one fully living Starry Night world — solid, demoable |
| **0–8** | **Hub + 2 walkable worlds + hero landing page — the full intended pitch, intact** |
| 0–10 | Fully polished, stretch-goal complete product |

**Target: reach Phase 8 no matter what.** Cut Phase 9 (third world) and Phase 10 (polish) first if time is tight. Never cut Phase 6 short to save time for Phase 9 — an unfinished Indian heritage world undermines the entire differentiator, while a missing third world is simply a stated "coming soon," which the hub design already accounts for.
