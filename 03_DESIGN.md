# Living History — Design System

> Companion to `01_PROJECT_BRIEF.md` and `02_TECHNICAL_BLUEPRINT.md`. This file is the single source of truth for **how everything looks and moves**. Read it before writing any UI component, hero section, or 3D-world lighting pass. If a visual decision isn't covered here, default to the rule in §1, not personal taste.

---

## 1. The one rule that governs every decision

**UI is ours. Artwork is not.**

- The site's own chrome — hero type, buttons, panel cards, labels, loading screens, the hub's ambient UI — uses **our palette** (§3).
- Every 3D walkable world and every flat panel **uses that artwork's own real, original color palette** — extracted from the actual painting, never substituted, never "improved," never shifted to match our brand colors.
- When the two sit side by side (e.g. a UI label over a walkable-world screenshot), the UI element should look like an intentional overlay on top of the art — not like the art was recolored to match the UI.

This single rule resolves almost every ambiguous styling question in this document. When in doubt, ask: *"Is this UI, or is this the art?"* and apply the matching rule.

---

## 2. Reference analysis (what we pulled from the moodboard, and why)

| Reference | What it shows | What we take from it |
|---|---|---|
| "Taste the Notes" (classical statues, golden hour, harp) | Statues flanking a glowing central object, warm god-ray lighting, elegant serif display type, small-caps info line below | **Hub composition idea**: symmetrical statue/structure flanking, a glowing focal object in the center draws the eye exactly like our portal should |
| "Caravaggio 1571–1610" cover | Huge bold serif wordmark overlapping the painting itself, tight condensed letterforms, single accent diamond glyph | **Hero typography treatment**: oversized display type sitting *on top of* the artwork, not beside it in a safe box |
| "EVOLUTION" / Talica poster | Dark background, gold script + bold gold display type, painting treated with sci-fi data overlay (bounding boxes, confidence scores) | **Optional UI motif**: subtle "data" accents (small coordinate labels, thin corner brackets) can read as a wink at the tech, used sparingly — never on the artwork itself, only in UI chrome |
| "GOSSIP" cover | Painting subject + a second ghostly/skeletal figure blended in, bold serif wordmark with a sharp diamond accent | **Diamond/star accent glyph** as a recurring small UI mark (see §6) |
| "CONCLUSION" / Death of Socrates | Enormous bold condensed sans-serif wordmark cutting straight across the painting, small caption labels top-left/top-right | **Primary hero layout pattern**: one giant word, cropped tight, painting visible both above and below the type |
| Pre-Raphaelite painting + palette swatches | Color-palette-from-painting extraction, shown as circular swatches with hex codes | **This is literally our content-authoring method** — every artwork entry in `artworks.json` should carry its own extracted palette this same way (see §4) |
| 4-color swatch grid (Hunyadi yellow, Auburn, Dark slate gray, Vanilla) | A named, branded palette grid | **Format inspiration only** — confirms our own UI palette should be small (4–6 colors), named, and documented the same clean way |
| Museum gallery interior (vaulted ceiling, blue walls, skylight) | Real depth, real scale, soft daylight, parquet floor reflections | **Hub "default" zone lighting reference** — if any zone uses a more literal gallery-style setting rather than compass-monument styling, this is the lighting/mood target |
| "When the Art Is Watching You" (statues with CCTV-camera heads) | Surreal collage blending classical sculpture with modern surveillance tech | **Tonal reference for restraint, not for direct use** — clever concept art, but too literal/gimmicky for our UI; take only the idea that classical + modern can coexist in one frame without looking like a meme |
| Ajanta cave exterior, interior hall, fresco details (3 images) | Real color and material reference for the Indian heritage walkable world: ochre sandstone, carved pillars, painted ceiling medallions, a seated Buddha shrine lit by warm firelight-colored lamps, faded fresco pigments (terracotta, mustard yellow, deep brown, sage green) | **This is the literal ground-truth palette and material reference for Phase 6 of the build** — see §4.2 |

---

## 3. UI Palette (ours — used only for site chrome, never for the art itself)

Derived in spirit from the moodboard's warm/dark aesthetic, but it is our own fixed set — small, named, documented exactly like the reference swatch grid.

| Name | Hex | Use |
|---|---|---|
| **Void** | `#0B0A08` | Primary background — near-black, warm not cool, so art glows against it |
| **Parchment** | `#F3EFE3` | Primary text on dark backgrounds, hero headline color |
| **Gilt Gold** | `#C79F5F` | Primary accent — CTAs, active states, the portal glow color, accent glyphs |
| **Ember** | `#9E2A2B` | Secondary accent — used sparingly, locked/"not yet" states only (e.g. "coming soon" ghost doors, warnings). Never a hover color. |
| **Deep Slate** | `#1D2B2E` | UI panel backgrounds, card surfaces, info-overlay backing |
| **Ash** | `#7A756C` | Muted text on `Void` at larger sizes, decorative rules and dividers |
| **Ash Light** | `#9A948A` | Small muted text (captions, attribution, control hints), and any muted text on `Deep Slate` — 4.85:1 on `Deep Slate`, 6.57:1 on `Void` |

**Rules:**
- `Void` is the default background everywhere in the UI shell (hero, hub overlay chrome, loading screens).
- `Gilt Gold` is the **only** color used for interactive affordances (buttons, the portal glow, active toggle states) — this keeps "what can I click" visually unambiguous across the whole site.
- `Ember` never appears on a button a user is meant to click confidently — reserve it for things that carry a little tension (locked doors, warnings, "not yet" states).
- Never recolor an artwork's own panel, frame, or walkable-world lighting using this palette. This palette stops at the edge of the UI chrome.

---

## 4. Artwork Palettes (theirs — extracted per piece, never substituted)

### 4.1 Method

For every entry in `artworks.json` (see Technical Blueprint §6), add a `palette` field: an array of 4–6 hex codes extracted directly from the real painting/artifact, in the same style as the Pre-Raphaelite reference swatch card. This is not decorative — it is the actual source of truth for:

- The walkable world's lighting color temperature and fog/ambient color
- The flat panel's hover-state border or glow color
- Any gradient used behind that artwork's info card

```json
{
  "id": "starry-night",
  "...": "...",
  "palette": ["#0E2A4A", "#1C4F82", "#F2C94C", "#2E2A1F", "#E8E4D5"]
}
```

**Never** apply `Gilt Gold` / `Ember` / the UI palette to a walkable world's sky, ground, or lighting. If a world's own palette happens to be close to ours, that's a coincidence, not a rule being followed.

### 4.2 Confirmed reference palettes from the moodboard

**Starry Night (Van Gogh)** — standard reference, confirm exact extraction in Phase 1:
Deep blues (`#0E2A4A`, `#1C4F82`), warm yellow halos (`#F2C94C`), dark umber silhouettes (`#2E2A1F`), pale cream stars (`#E8E4D5`).

**Ajanta Caves (Indian heritage pick)** — extracted directly from the reference photos supplied:
| Hex | Source in reference images |
|---|---|
| `#6B4226` | Carved sandstone pillars / cave rock |
| `#B8893F` | Weathered ochre exterior stone, torchlight on pillars |
| `#3D2817` | Deep shadow interiors, aged wood tones |
| `#8C6A3F` | Faded fresco figure skin tones / gold leaf remnants |
| `#4A5D3A` | Sage-green pigment remnants in fresco details |
| `#C9A05C` | Warm lamp/firelight glow on the seated shrine figure |

This palette governs the Ajanta walkable world's fog color, ambient light temperature, and shrine glow — **not** the UI chrome around it.

### 4.3 Rule for every future artwork added

1. Source the highest-resolution image available (Phase 1 of the blueprint).
2. Extract 4–6 dominant/representative hex values — by eye or with a simple color-extraction script, doesn't need to be scientific.
3. Store them in that entry's `palette` array.
4. Use only those values for anything rendered as part of that artwork's world or panel treatment.

---

## 5. Typography

| Role | Treatment | Reference |
|---|---|---|
| **Hero wordmark** | Oversized, bold, condensed serif or slab-serif, cropped so it slightly bleeds off the edges of the viewport, sits directly on top of the artwork image (not beside it in a text box) | "CONCLUSION" / "Caravaggio" covers |
| **Section/zone headings** | Smaller bold serif, generous letter-spacing, small-caps optional | "Taste the Notes" header style |
| **Body/caption text** | Clean sans-serif, small size, muted color (`Ash`), used for attribution, one-liners, control hints | "Taste the Notes" info line, "CONCLUSION" corner captions |
| **Accent script** (optional, sparing use) | A single flourished script word, used at most once per page as a visual accent near the main heading, never for body text | "EVOLUTION" gold script treatment |

**Font pairing direction (confirm exact families in build):** one strong display serif (something in the spirit of a modern slab-serif/didone hybrid — e.g., a free alternative similar to "Canela" or "PP Editorial") for the hero wordmark, paired with a clean grotesk sans (e.g., Inter, Space Grotesk) for all UI/body text. Avoid anything that reads as a generic startup font (no default system sans as the hero face).

---

## 6. Recurring Motifs

- **The diamond/four-point star glyph** (seen in "Caravaggio," "GOSSIP," "CONCLUSION," "EVOLUTION" references) — use as a small recurring accent mark: next to section headers, as a loading-screen spinner shape, as a bullet marker in info panels. One glyph, used consistently, becomes a visual signature across the whole site at near-zero design cost.
- **Thin corner brackets / coordinate-style micro-labels** (from the "EVOLUTION" bounding-box treatment) — use **sparingly** as a subtle nod to the "tech meets art" premise: e.g., a small `[ N ]` / `[ S ]` / `[ E ]` / `[ W ]` bracket label on each hub zone sign, styled minimally, never a literal AI-vision-style overlay on the art itself (that would misrepresent what the product actually does — see Technical Blueprint §1.1, no live AI runs in the demo).
- **God-ray / volumetric light** through a central vertical axis (from "Taste the Notes") — use this as the lighting language for the hub's central portal glow and for the shrine-light moment inside the Ajanta world.

---

## 7. Layout Hierarchy

### 7.1 Hero Page (`/`)
1. Full-bleed background: the Starry Night walkable-world render, treated as a **motion poster, not a static image** (see §8).
2. Oversized wordmark overlapping the image per §5, positioned per the "CONCLUSION" reference (cutting across the upper-middle third, cropped at both edges).
3. Subhead line directly below the wordmark, smaller, `Parchment` on a subtle dark gradient scrim for legibility.
4. Single CTA button (`Gilt Gold` fill, `Void` text) — "Enter the World →" — centered or lower-third, must remain the only strongly-colored interactive element on the page.
5. Optional: small corner caption text (top-left or top-right, `Ash` color, small-caps) stating the premise in a few words — echoing the "Taste the Notes" info-line placement.
6. Optional scroll-down preview row (3–4 small cards previewing hub/worlds) sits **below the fold**, never competing with the hero composition itself.

### 7.2 Hub (`/world`)
1. Compass layout per Technical Blueprint §3.1/§8.1 — North/South/East/West zones, each zone's flat panels styled with `Deep Slate` card backgrounds and that artwork's own palette as the accent/glow (never the UI gold/ember).
2. Zone labels use the small bracket-label motif (§6).
3. Portal glow color: `Gilt Gold` for the UI "this is enterable" signal, **but** the world visible *through* the portal already shows that world's real palette — the gold is a threshold marker, not a recolor of what's beyond it.
4. "Coming soon" ghost doors: `Ember`-tinted, semi-transparent, with the bracket-label motif reading something like `[ coming soon ]`.

### 7.3 Walkable Worlds
1. Zero UI chrome bleeds into the 3D render itself except the minimal control-hint overlay (bottom corner, `Ash` text, low opacity, same treatment across both worlds for consistency).
2. All lighting, fog, sky, and ground colors sourced from that artwork's `palette` field (§4).
3. Painting-view toggle (`P`) crossfades to the flat source image — this is the one moment UI and art-palette logic touch directly, and it should feel like lifting a veil, not a hard cut.

---

## 8. Motion & Animation

**Core principle: nothing on this site should ever sit perfectly still.** Per your instruction, the hero must read as alive even before any user interaction.

### 8.1 Hero section — "motion poster," not a static image
Choose **one** of these, in order of preference if time allows:

1. **Best (if time allows):** a slow, looping camera drift through the actual Starry Night 3D world, rendered as a muted/desaturated short loop (8–15 seconds, seamless loop, no jump cut) — the swirling sky's animated shader is already built for Phase 4, so this costs little extra once that scene exists.
2. **Good fallback:** a static high-resolution image of the Starry Night artwork with a **slow, subtle parallax/Ken Burns effect** — gentle scale (e.g. 100% → 106% over 20–30 seconds) plus a very slight drift, using CSS `transform` animation. Cheap, reliable, no WebGL dependency on the hero page itself.
3. **Minimum viable:** the same static image with **CSS-only ambient motion** — a few embedded particles (snow-like drifting dots, or faint sparkle glyphs from §6) animated with simple looping CSS keyframes over the top of a still background. Even this alone stops the page from reading as "frozen."

**Never ship the hero as a completely static, non-moving image.** If every option above is somehow unavailable, at minimum animate the wordmark's entrance (fade + slight rise on load) so the page has *some* sense of life on arrival.

### 8.2 General motion rules
- All transitions (portal entry/exit, panel hover, toggle states) use **easing, never linear timing** — prefer `ease-out` for things entering/appearing, `ease-in-out` for things that loop.
- Hover states on flat panels: a gentle scale-up (1.0 → 1.03) plus a soft glow in that artwork's own palette, never an instant snap.
- Page/scene transitions: cross-fade or short zoom-through, 400–700ms — long enough to feel deliberate, short enough not to stall the demo.
- Loading screen: the diamond/star glyph (§6) as a simple pulsing or rotating loader, not a generic spinner.

---

## 9. What NOT to do (guardrails)

- Do not apply the UI gold/ember palette to any 3D world's sky, ground, fog, or lighting.
- Do not recolor or "brand" an artwork's flat panel image itself — palette application is for the *frame/glow/UI around* the image, never the image.
- Do not use the bracket/coordinate motif directly on top of an artwork's rendered surface — it misrepresents the product as running live AI vision, which it does not (Technical Blueprint §1.1).
- Do not let the hero page ship as a frozen static image with zero motion — see §8.1, pick at minimum the CSS-only option.
- Do not introduce a second accent glyph system — one recurring mark (§6) is the signature; adding more dilutes it.
- Do not use more than one flourished script accent per page (§5) — it's a seasoning, not a base ingredient.

---

## 10. Amendments (made at build start, 2026-12-15)

| # | Change | Why |
|---|---|---|
| A1 | `Ember` is no longer a hover color (§3). Hover on a flat panel is that artwork's own palette (§8.2); hover on a control is `Gilt Gold`. | §3 listed Ember for hover, which contradicted §8.2 and the "Gilt Gold is the only interactive color" rule. |
| A2 | Added `Ash Light` `#9A948A` (§3) for small muted text. | `Ash` measures 3.19:1 on `Deep Slate` and 4.32:1 on `Void` (checked by `tests/ui-palette.test.mjs`), both under the 4.5:1 target for small text on an unknown judge laptop or projector. |
| A3 | Hero background (§7.1) slowly crossfades between the Starry Night world and the Ajanta world rather than showing Starry Night alone. Built in Phase 8. | Brief §11 says the Indian-heritage angle cannot be buried; a Starry-Night-only hero shows it in the subhead only. |
| A4 | Fonts (§5): `Inter` for all UI/body text, `Playfair Display` (700/900) for headings, `Bodoni Moda` 900 for the hero wordmark only, with `Playfair Display` italic as the one script accent ("art history."). All are bundled locally via `@fontsource` (Blueprint R6). | §5 left exact families open. Bodoni Moda's thick-and-thin strokes hold up at the size where the word runs off both edges. |
| A8 | The hero backdrop is footage recorded from the running build (`scripts/capture_server.mjs`): 12 seconds of each world's cinematic flight, shown for 9 seconds each with a 2.2 second cross-fade, over a slow Ken Burns drift. A caption names the world on screen. | §8.1's best option, without needing WebGL on the landing page. Each reel restarts as it fades in, so no loop point is ever visible. |
| A6 | Starry Night's extracted palette is `#4E6B99 #1A1E1D #2D3E86 #A0AD99 #B09D30`, and this replaces the §4.2 reference values. The yellow is a mustard `#B09D30`, not the bright `#F2C94C` of the reference. | Measured from the Google Arts & Culture scan of the real canvas: its yellows sit around `#B8A828`. §1 says the artwork's real palette is never "improved", so the world uses the measured color. |
| A7 | The Ajanta palette in §4.2 (from the cave reference photos) governs the cave environment of the walkable world: rock, pillars, lamp glow. The `palette` on the `padmapani` entry is extracted from the fresco itself and governs that panel's glow. | The two describe different things, the cave and the painting, and both are real. |
| A9 | The hero wordmark fits inside the page, about 85% of its width, and no longer bleeds off the edges as §5 and §7.1 describe. | On the deployed site the cropped first and last letters read as a layout fault, not a choice. |
| A5 | Every `palette` array in `artworks.json` is produced by `scripts/extract_palettes.mjs` from the downloaded image, then reviewed by eye. | §4.3 allows either; a script keeps 15 entries consistent and confirms the Starry Night values §4.2 marked "confirm in Phase 1". |
