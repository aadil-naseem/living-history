# Living History — Final Project Brief (Ideation Frozen)

> **Instruction for any Claude session reading this:** This is the final, locked ideation for a solo/duo hackathon build. Do **not** reopen idea selection or propose alternative projects. Your job is to help plan and build *this* project. Section 13 lists what is open for planning. Everything else is decided.

---

## 1. Context

| Item | Detail |
|---|---|
| Problem statement | **Delight** — "Make the room go wait, what? Surprisingly beautiful or fun things you couldn't have made this good, this fast, before." |
| Judged on | Smiles, gasps, "can I try?" |
| Track | Creative/technical crossover — a design-led problem statement inside a technical hackathon |
| Team | Builder + one teammate (optional), time-boxed build (treat as ~3 hours unless the event states otherwise) |
| Build rule | Assume live build only; no main-project code written in advance. Research, asset collection and planning beforehand are fine — see Phase 1 |

**Preparation allowed before the event:** research, artwork/content selection, licensing checks, architecture, writing metadata, drafting hero copy. **Not allowed:** writing the main 3D scene code in advance. Treat asset downloading and organizing as prep, not build.

---

## 2. One-paragraph summary

**Living History** is a browser-based, walkable 3D experience that lets people step *inside* real artworks instead of viewing them flat on a screen — and, critically, gives equal weight to Indian heritage works that the standard art-history narrative almost always leaves out. A single compass-shaped hub holds four eras/regions as zones; two or three of those eras get a fully walkable, first-person 3D world built inside one specific artwork (Van Gogh's *Starry Night* plus an Indian heritage pick); everything else is presented as high-resolution flat panels with real information, clearly marked "full world coming soon." The pitch: *"Step inside the art history the world already loves — and the art history it forgot."*

---

## 3. The problem (why this fits "Delight")

Judges in a Delight-track round are reacting in seconds, not reading a deck. The gap this project exploits:

- **3D "walk into a painting" demos exist** (see §6 competitor note) but are single-artwork novelties with no larger structure or stakes.
- **Art-history education content exists** (books, museum sites, Google Arts & Culture) but is flat, text-heavy, and almost never lets you *move* through the work.
- **Indian heritage art is structurally underrepresented** in any of the above — it appears as a photo in a textbook, never as an experience with the same production value as a Western anchor piece.

Nobody has combined "walk inside it" with "and here's the civilization's worth of art history you've never seen," in one navigable space. That gap is small enough to build toward in a short window, and visual enough to land a gasp in the first ten seconds.

---

## 4. Target reaction (who we're building for, in this context)

- **Primary:** the judge standing in front of a laptop for 30–90 seconds, deciding whether to lean in or move to the next table.
- Their first action is either (a) touching the keyboard themselves, or (b) watching a flythrough play automatically. The product must win on both paths — see §8.4.

---

## 5. Positioning and USP

**Positioning:** not an educational tool, not a museum simulator — a *delight* product that happens to carry real art history.

**USP:** the compass hub + India-forward content + walk-inside-the-artwork mechanic, combined. Each piece alone has prior art; the combination does not.

**Honesty note on competition (unverified in this project, verify briefly before pitching):**
- `starrynight.fablieai.com` — a public single-painting "walk inside Starry Night" demo. Closely matches Tier-1 (walkable worlds) mechanic for that one artwork. **We do not claim this mechanic is novel.** Our differentiator is explicit and stated up front: the compass hub structure, the equal-weight Indian heritage worlds, and the "coming soon" world-map framing that makes the product feel larger than its build time.
- Google Arts & Culture — zoom/pan on high-res art, no walk-inside 3D.
- This claim should be verified (a 10-minute look at both sites) before stating it on stage, not asserted from memory alone.

---

## 6. How the idea was chosen (decision log, do not reopen)

**Prior directions considered and set aside** (from the same ideation session, before Delight-specific framing):

| Idea | Why it was dropped |
|---|---|
| Sandook — archive of little-known ancient masterpieces | Right idea, wrong moment: belongs to the multi-semester "Project Art Rebirth" effort, not a 3-hour build. On hold. |
| "Talk to the Dancing Girl" (live vision+LLM+TTS reactive kiosk) | Technically the most "AI now, couldn't exist before" angle, but higher live-demo risk (model latency, camera dependency) for a format judged on instant reaction |
| "Museum that reacts to your face" (expression-driven lighting/content) | Safer build, lower visual ceiling than a fully walkable 3D world |
| "Guess the age" live game | Easiest to build, weakest gasp — good fallback only, not the lead idea |

**Why Living History (walkable compass hub) won:** highest visual ceiling for the "gasp" criterion, a believable scope path via phasing (hub alone is still submittable), and a genuine content differentiator (India-forward art history) that a generic "walk into a painting" demo does not have.

**Refinement during scoping, locked:**
- Started as "full 3D museum, every artwork" → **cut to 2–3 fully walkable worlds**, everything else as flat high-res panels in a hub, because full 3D environments per artwork do not fit a short build window.
- Hub reframed as a **compass with four directional zones** (not a generic hallway) specifically so the unbuilt zones read as "world map, more coming" rather than "incomplete."

---

## 7. Final scope

### 7.1 BUILD (core — the real submission)

1. **S1.** World Map Hub — compass-oriented 3D ground plane, four zone structures (placeholder geometry is acceptable), basic lighting, first-person WASD movement
2. **S2.** Flat high-res artwork panels in all four hub zones, each with title/artist/era/one-liner
3. **S3.** One fully walkable 3D world: **Starry Night** (Van Gogh) — the international anchor
4. **S4.** Portal connecting the hub to the Starry Night world (walk in → scene transition → walk back out)
5. **S5.** A second fully walkable 3D world: **one Indian heritage pick** (Ajanta fresco or a Raja Ravi Varma scene), built to the same standard as S3 — this is the differentiator, never the one cut for time
6. **S6.** Demo-safety features: cinematic auto-flythrough per walkable world, quality toggle (Low/High), hide-UI toggle, loading screen with progress
7. **S7.** Hero landing page — does 100% of the persuasion work since judges may see this on-screen with no live pitch alongside it

### 7.2 MOCKED (thin, acceptable to simplify)

- "Painting view" toggle (flat-image overlay inside a walkable world) can be a simple crossfade rather than a precise pixel-aligned overlay
- Sound design can be a single ambient loop per world rather than custom audio
- Zone structures in the hub (temple, colosseum, villa, pyramid silhouettes) can be simple primitive geometry, not detailed models

### 7.3 NOT BUILT (if-time-allows list only)

- A third walkable world (Tanjore/Pichwai) — stretch only
- Any live AI generation at demo time (no vision model, no live LLM calls) — everything in the walkable worlds is pre-built; this keeps the demo deterministic and judge-hardware-proof
- Full detailed 3D modeling of any zone structure beyond the two walkable worlds
- Backend, accounts, saved state, multiplayer — none of this is needed; the product is static, hostable as pure frontend
- Mobile/touch controls — desktop-only is an acceptable, stated constraint

---

## 8. Experience specification

### 8.1 The World Map Hub
Single open 3D landscape, compass-oriented. Four zones:

| Direction | Era/Region | Structure | Content |
|---|---|---|---|
| North | Classical/Greco-Roman | Colosseum-style silhouette | Greek/Roman sculpture & architecture, flat panels |
| South | Indian Heritage | Temple-style silhouette | Ajanta frescoes, Tanjore art, Pichwai, Raja Ravi Varma, Dancing Girl of Mohenjo-daro |
| East | Ancient/Egyptian | Pyramid/tomb silhouette | Egyptian tomb art, sarcophagus, hieroglyph panels |
| West | Renaissance/Modern | Italian villa silhouette | Da Vinci, the Mona Lisa, additional Van Gogh pieces |

Every flat panel shows title, artist, era, and one line on why it matters — presented with real information, never decoration alone. Each zone also carries one **locked/ghosted doorway** labeled "Full world coming soon" — this turns the scope limit into a stated design choice, not an unfinished corner.

### 8.2 The Walkable Worlds (the hero feature)

Two required (S3, S5), one optional stretch (§7.3):

1. **Starry Night (Van Gogh).** Animated swirling-sky effect (shader or particle system) is the single highest-value visual in the whole build — protect the time for this above all else. Simple foreground geometry (cypress tree silhouette, village rooftops, church spire) textured in Van Gogh's palette; does not need literal brush-stroke sculpting.
2. **Indian heritage pick.** Built with equal depth and polish to #1 — this is the actual point of the project and must never read as the lesser build.

Both live as **glowing portals** inside the hub (S4). Walking into a portal transitions the visitor into that world; an exit path (second portal or UI button) returns them to the hub.

### 8.3 Demo-safety interaction set (S6)
- **Cinematic auto-flythrough:** scripted camera path per walkable world, no input required — this is what saves the demo if a judge doesn't pick up the keyboard
- **Quality toggle (Low/High):** Low disables particle effects / reduces draw distance, protects against unknown judge hardware
- **Hide-UI toggle:** clean view for screenshots or recording
- **Loading screen with progress bar:** textures are large; a blank white screen during a timed judge pass is a lost demo
- **Graceful WebGL fallback:** if 3D fails to initialize, show the flat high-res image + info text instead of a broken scene

### 8.4 Two viewing paths, both must land the gasp
A judge will either (a) grab the keyboard and drive, or (b) just watch. The cinematic flythrough (§8.3) exists specifically so path (b) still delivers the full visual payoff with zero input. Do not treat the flythrough as optional polish — it is a primary path, not a backup.

---

## 9. Why this, why now

- Browser 3D (Three.js/React Three Fiber) plus AI-assisted coding tools have only recently made a build like this achievable by a small team in a short window — genuinely could not have been built this well, this fast, even a year or two ago
- A near-identical single-painting experience already exists publicly (`starrynight.fablieai.com`) — stated openly rather than discovered by a judge later; the differentiator is named explicitly (compass hub, India-forward content, walk-between-eras structure)
- Art/culture as a subject is rare inside technical hackathons generally — this stands out by contrast of subject matter alone, while still being judged fairly on technical execution

---

## 10. Tone & identity

- Wonder-first, history-second. This is a delight product, not an educational tool that happens to look nice.
- Indian heritage content gets **equal production value**, never framed as the bonus or secondary world.
- All copy — hero section, UI labels, panel text — reads as an invitation into something alive, not museum wall text.

---

## 11. The hero landing page (critical — may be the only impression a judge gets)

Since an initial round may be judged on-screen with no live pitch, the hero section carries 100% of the persuasion load on its own.

**Requirements:**
- One bold, scroll-stopping line stating the vision
- Immediate clarity on what the visitor is about to do (walk inside real artworks)
- The Indian-heritage angle signaled immediately — this is the differentiator and cannot be buried below the fold
- A single, obvious call to enter

**Hero copy direction (refine in build, not final):**

> **Headline:** Step inside art history.
> **Subhead:** From Van Gogh's sky to the frescoes of Ajanta — walk through the artworks the world forgot, and the ones it never stopped loving.
> **CTA button:** Enter the World →
> **Secondary line:** Built to prove that bringing forgotten art back to life is finally possible — and fast.

The hero should not resemble a SaaS landing page: full-bleed visual (looping preview clip or still of the Starry Night world), minimal chrome, one clear action.

---

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Time runs out mid-build | Strict phase order in `02_TECHNICAL_BLUEPRINT.md`; every phase ends in a demoable state; Phase 8 (hero + hub + 2 worlds) is the real target |
| Judge's laptop can't handle full quality | Quality toggle (Low/High), always test Low mode before demo day |
| Judge doesn't touch the keyboard | Cinematic auto-flythrough plays the full experience with zero input |
| Looks derivative of the existing Starry Night demo | Lead with the differentiator in the pitch and on the hero page: compass hub + India-forward content, stated openly, not discovered |
| Indian heritage world looks rushed next to Starry Night | Build order explicitly protects equal time for both (see blueprint Phase 4 and Phase 6) |
| Image licensing questions from judges | Use only public-domain / open-access sources (Met Open Access, Wikimedia Commons); credit sources in a visible attribution section |
| WebGL/3D fails on stage | Graceful fallback to flat image + info; tested before demo |

---

## 13. Open items for planning (the only things still undecided)

- Final confirmed artwork list for all four hub zones (draft list exists in the blueprint, needs licensing check)
- Exact Indian heritage pick for the second walkable world (Ajanta vs. Raja Ravi Varma) — decide early, this gates Phase 6 asset collection
- Whether a third walkable world (stretch) is attempted at all, based on time remaining after Phase 8
- Final hero copy wording
- Hosting target (Vercel vs. Netlify — either works, pick one and move on)
- Exact time budget available (treat 3 hours as the planning assumption unless the event states otherwise)

---

## 14. Glossary

- **Hub:** the compass-shaped 3D landing world containing all four era/region zones.
- **Zone:** one of the four compass directions (North/South/East/West), each representing an era or region.
- **Walkable world:** a fully realized, first-person 3D environment built inside one specific artwork (Starry Night, the Indian heritage pick).
- **Portal:** the in-hub object that transitions a visitor from the hub into a walkable world.
- **Flat panel:** a textured plane displaying a high-resolution image of an artwork that did not get a full walkable world, shown with title/artist/era/one-liner.
- **Cinematic flythrough:** a scripted, input-free camera path through a walkable world, used both as a demo-safety feature and as the default path for a judge who doesn't pick up the keyboard.
