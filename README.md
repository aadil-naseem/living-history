# Living History

**Step inside art history.** A walkable 3D experience in the browser. A compass-shaped hub holds four eras of art, and two of them open into full first-person worlds built inside a real artwork: Van Gogh's *The Starry Night* and the frescoes of Ajanta Cave 1.

**Live demo: https://living-history-pink.vercel.app/** (desktop or laptop, with a keyboard)

![Inside The Starry Night: the village under the painting's own moving sky](docs/screenshots/starry-night.jpg)

## At a glance

| | |
|---|---|
| **Problem track** | **Delight** |
| **What it is** | A 3D museum you walk through, with two paintings you can step inside |
| **Live demo** | https://living-history-pink.vercel.app/ |
| **Content** | 4 eras, 15 real artworks, 2 walkable worlds, all openly licensed and credited |
| **Built with** | React, Vite, Three.js (React Three Fiber), Tailwind CSS. Static frontend, no backend. |
| **How AI was used** | Claude Fable 5.2 as a coding agent for the whole build. Nothing in the running experience calls an AI model. |

## The track: Delight

> "Make the room go *wait, what?* Surprisingly beautiful or fun things you couldn't have made this good, this fast, before."
> Judged on smiles, gasps, and "can I try?"

This is how Living History answers each part of that statement.

| The track asks for | What Living History does | Where to see it |
|---|---|---|
| **"Wait, what?"** | You walk up to a framed painting in a doorway, keep walking, and you are inside it. The sky over your head is the painting's own paint, and it is moving. | West doorway of the hub, or `/world?scene=starry-night` |
| **Surprisingly beautiful** | Every surface in the Starry Night world is cut from the painting itself, so the sky, hills, ground and walls carry Van Gogh's real brushstrokes. In the cave, 1,500-year-old frescoes come out of the dark as your lamp reaches them. | Screenshots below; `src/scenes/` |
| **Fun** | It is a place, not a slideshow: you choose where to walk, face any artwork to learn about it, and press `P` inside a world to fade back to the flat painting and see what you are standing in. | The hub and both worlds |
| **"Can I try?"** | One button on the landing page, then `W A S D`. Floating signs in the hub say which worlds are open. | Landing page and hub |
| **A gasp even with no hands on the keyboard** | Left alone for ten seconds, it flies you through the hub and both worlds by itself. | Wait on `/world`, or press `C` |
| **Couldn't have been made this good, this fast, before** | A very small team built all of it, from licence checks to shaders to tests, by working with Claude Fable 5.2 as a coding agent. See [How Fable 5.2 was used](#how-fable-52-was-used). | The commit history, one commit per phase |

### Try it in 60 seconds

1. Open the [live demo](https://living-history-pink.vercel.app/) and press **Enter the World**.
2. You land facing two glowing gold doorways. Walk into the one on the right: you are now inside *The Starry Night*. Look up.
3. Press `P` to see the flat painting, and `P` again to step back in.
4. Press **Return to the hub**, then walk into the other doorway: Ajanta, Cave 1. Walk toward the lit shrine and look at the painting to its left.
5. Or touch nothing at all for ten seconds and watch the tour.

### What a reviewer who cannot run it should know

The experience is real-time 3D and needs a browser with WebGL. These screenshots were taken from the build at 1280 by 720 and are not mock-ups.

| The hub, as a visitor lands | The Starry Night | Ajanta, Cave 1 |
|---|---|---|
| ![The hub at night, with floating signs over two open doorways](docs/screenshots/hub.jpg) | ![Arriving in the Starry Night world beside the cypress](docs/screenshots/starry-night-arrival.jpg) | ![The Ajanta hall: Padmapani on the wall, the lit shrine beside it](docs/screenshots/ajanta.jpg) |
| Stars, a moon, and signs saying which worlds are open | The cypress, the village and the hills under the moving sky | Padmapani beside the shrine, under the painted ceiling |

Each claim in this file can be checked in the code:

| Claim | Where it is implemented |
|---|---|
| The sky is the real painting, animated along its own swirls | The sky shader in `src/scenes/StarryNight.jsx`; the texture is cut from the painting by `scripts/build_world_textures.mjs` |
| Frescoes are lit only by lamps, including the one the visitor carries | `Mural` and `Visitor` in `src/scenes/AjantaCave.jsx` |
| All artwork text comes from one data file | `src/assets/data/artworks.json`, read by `src/hub/Hub.jsx` |
| Artworks keep their own colors | Each entry's `palette` is measured from its image by `scripts/extract_palettes.mjs`; panels are drawn unlit in `src/hub/Panel.jsx` |
| The hands-off tour | `src/hooks/useCinematicFlythrough.js`, and the tour logic in `src/pages/World.jsx` |
| Every image is openly licensed | `license` and `sourceUrl` on every entry, checked by `tests/artworks.test.mjs` |
| No AI at runtime | There is no network call to any model anywhere in `src/` |

## Why art

People were making art tens of thousands of years before anyone wrote a word. The oldest work in this project, the *Dancing Girl of Mohenjo-daro*, was cast in bronze about four thousand years ago, and she still stands with her hand on her hip. At Ajanta, painters worked by lamplight on the walls of a cave that daylight barely reaches. Art has never been a luxury added to human life after the necessities were met. It is how people have always said *this is what we loved, and this is who we were*.

Most of that inheritance now reaches us flat and small: a thumbnail, a plate in a textbook. And much of it, especially outside the Western canon, barely reaches us at all. An Indian masterpiece is far more likely to appear as a caption than as an experience.

Living History is built on a simple belief: a person who walks *into* a painting feels it in a way that reading about it cannot give them. So the Indian world here is not a bonus level. It was built to the same standard as Van Gogh's, on purpose. The line set into the floor of the hub says what the project is for: **the art history the world loves, and the art history it forgot.**

## How Fable 5.2 was used

We wrote the idea, the project brief, the phase-by-phase plan and the design system. Then we worked with **Claude Fable 5.2 as a coding agent** for the entire build, directing it, reviewing what it made and asking for changes. Its work went well beyond writing code.

- **It sourced the art.** It searched The Metropolitan Museum of Art's Open Access collection and Wikimedia Commons, read the licence on each source record, and then looked at every image. That caught three problems metadata alone would have missed: a file labelled "Starry Night" that was a different Van Gogh painting, a museum record that turned out to be a storage photo of folded cloth, and a high-resolution fresco photo with a purple lighting cast that would have falsified its colors.
- **It built the worlds from the paintings.** It cut the Starry Night sky, hills, ground and walls out of the painting, erased the painted cypress from the sky so a 3D one could stand in its place, and wrote the shader that moves the real brushstrokes along a flow field built from the painting's swirls.
- **It measured, where it could have guessed.** Each artwork's palette is extracted from its own image by a script. Text contrast is checked against a readability threshold in the tests. When the landing-page heading looked too wide, it measured the heading on the deployed site before changing it.
- **It tested as it went.** It worked one phase at a time and checked each in a real browser before starting the next. It wrote 31 automated tests covering the artwork data, the licences, the layout and collisions of every scene, and the camera paths.
- **It made the demo hard to break.** The self-playing tour, the Low and High quality settings, the loading screen and the no-WebGL fallback were all built and exercised before the landing page was written.
- **It was honest about what it had not checked.** It cannot hear, so it said the music levels were a first guess and asked for a human to listen. Open notes like that are kept in `PROGRESS.md`.

What Fable 5.2 did **not** do: it did not choose the idea, write the brief, or decide what the project is for. And it is not part of the product. Nothing in the running experience calls an AI model. It is all real-time 3D in the browser, which is why it behaves the same way every time.

That division is the point of the track's last clause. A project with this much research, 3D, shader work, testing and polish would normally take a larger team far longer. Here it took a very small team working with one model.

## What is inside

### The hub

| Direction | Era | Monument | Artworks | Doorway |
|---|---|---|---|---|
| North | Classical: Greece and Rome | Colosseum | Parthenon frieze, Exekias amphora, portrait of Caracalla | Coming soon |
| East | Ancient: Egypt | Pyramid | Tomb of Nakht banquet scene, sarcophagus of Harkhebit, stela of Mentuwoser | Coming soon |
| South | Indian Heritage | Temple | Bodhisattva Padmapani, Dancing Girl of Mohenjo-daro, Shakuntala, a Pichhavai temple cloth, Maharaja Serfoji II | **Ajanta, Cave 1** |
| West | Renaissance and Modern | Villa | The Starry Night, Mona Lisa, Wheat Field with Cypresses, The Creation of Adam | **The Starry Night** |

A visitor lands near the centre under a night sky of stars, facing the two open doorways. Floating text overhead says that two worlds are open, and a sign toward each zone says whether its world can be entered or is coming soon.

Every artwork stands as a panel in its zone. Face one and it lifts, glows in a color taken from its own palette, and opens a card with its title, artist, date, one line on why it matters, and its credit.

### The two worlds

- **The Starry Night.** The painting's own sky is wrapped around you and pushed along a flow field built from its swirls, so the real brushstrokes drift and curl. The cypresses sway. The village, church, bushes and two lines of hills are 3D, textured with crops of the painting and outlined in its darkest tone, the way Van Gogh outlines every form. Windows glow and flicker, and points of light drift through the air.
- **Ajanta, Cave 1.** A rock-cut hall with a colonnade, a painted ceiling and a lit shrine. The walls are in shadow until your lamp reaches them. Bodhisattva Padmapani stands beside the shrine, with three more of the cave's wall paintings around the hall. Oil lamps flicker and dust hangs in their light.

Inside either world, press `P` to fade to the flat painting and back.

Each world plays music of its own time and place: Satie's *Gymnopédie No. 1*, written in Paris the year before the painting, under Van Gogh's sky, and a solo veena in the cave at Ajanta. The hub has a quiet bed of its own.

## Controls

| Key | Action |
|---|---|
| `W A S D` | Move (`Shift` to run) |
| Mouse | Look, after one click |
| Arrow keys | Walk and turn, if the browser refuses mouse capture |
| `P` | See the flat painting, inside a world |
| `C` | Start or stop the cinematic tour |
| `H` | Hide the interface |
| `M` | Mute or unmute |
| `Esc` | Release the mouse |

## Built to survive a demo

- **It plays itself.** Left untouched for ten seconds, it starts a cinematic tour: hub, Starry Night, hub, Ajanta, and round again. Any movement key hands control back.
- **Low and High quality.** The choice is remembered, and the app drops to Low by itself on a laptop that cannot keep up.
- **Loading screen** with a progress bar between scenes.
- **No WebGL? No broken page.** Every artwork is shown flat with its information instead.
- **Phones** get a plain "desktop only" notice.

## What is not done

Stated plainly, so nothing here reads as more than it is.

- **Two of the four zones have no world yet.** North and East show their artworks as panels and a "coming soon" door. That is a stated scope choice, and the hub is designed around it.
- **A third world** (Tanjore or Pichwai) was planned as a stretch goal and was not built.
- **The hub's monuments are simple shapes**, not detailed models. The effort went into the two worlds.
- **The video on the landing page** was recorded before the Starry Night village was reworked, so it shows an earlier, plainer village.
- **Sound starts after the first key press or click**, because browsers block it until then. The hands-off tour is silent.
- **Desktop only.** There are no touch controls.

## Run it locally

Needs Node.js 20.19 or later, or 22.12 or later.

```
npm install
npm run dev
```

Then open the address Vite prints.

| Address | Shows |
|---|---|
| `/` | The landing page |
| `/world` | The hub |
| `/world?scene=starry-night` | The Starry Night world, directly |
| `/world?scene=padmapani` | The Ajanta world, directly |
| `/world?webgl=off` | The no-WebGL fallback |

## Check it

```
npm test
npm run lint
npm run build
```

The tests cover the artwork data (fields, files, palettes, licences), the interface colors and their contrast, the hub layout and collisions, and both worlds' layouts and flight paths.

## How it is built

- **React 19 and Vite**, as a static frontend. There is no backend, no database and no account.
- **Three.js through React Three Fiber and drei** for all 3D.
- **Tailwind CSS 4** for the interface.

```
src/
  pages/        Hero.jsx (landing page), World.jsx (canvas, scene changes, keys, tour)
  hub/          the compass hub: ground, sky, monuments, panels, doorways, signs, layout math
  scenes/       one walkable world each, with its layout in a separate file
  components/   interface drawn over the 3D: overlay, cards, loading, fallback
  hooks/        movement, the cinematic flight, quality, sound
  lib/          collisions and small shared helpers
  assets/       data (JSON), artwork images, world textures, music, hero footage
scripts/        the asset pipeline (see scripts/README.md)
tests/          unit tests, run with npm test
docs/           screenshots used in this file
```

All text shown for an artwork comes from `src/assets/data/artworks.json`. Remove an entry there and its panel disappears, with no code change.

## Design

The interface uses a small fixed palette. The artworks do not: every world and every panel glow uses colors measured from that artwork's own image, and no artwork is ever tinted to match the site. The rules are in `03_DESIGN.md`.

## Images, music and credits

Every image and recording is public domain or openly licensed, and each one is credited on the landing page. Sources and licences are listed in [`src/assets/README.md`](src/assets/README.md).

## Project documents

| File | What it holds |
|---|---|
| `01_PROJECT_BRIEF.md` | What we set out to build, and why |
| `02_TECHNICAL_BLUEPRINT.md` | The phase-by-phase plan |
| `03_DESIGN.md` | Colors, type, layout and motion, with a log of changes |
| `04_PITCH_DECK.md` | Slide content and layout for the pitch |
| `PROGRESS.md` | What was built in each phase, decisions, and open notes |

## What is next

- A third walkable world from the Indian Heritage zone (Tanjore or Pichwai).
- Worlds behind the North and East doorways.

Built by [@aadil-naseem](https://github.com/aadil-naseem).
