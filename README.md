# Living History

**Step inside art history.** A walkable 3D experience in the browser. A compass-shaped hub holds four eras of art, and two of them open into full first-person worlds built inside a real artwork: Van Gogh's *The Starry Night* and the frescoes of Ajanta Cave 1.

**Live demo: https://living-history-pink.vercel.app/** (desktop or laptop, with a keyboard)

![The Starry Night world](src/assets/hero/starry-night.jpg)

## What it is

Most art online is flat: you zoom and pan. The few "walk into a painting" demos are one painting with nothing around it. And Indian heritage art almost never gets either treatment.

Living History puts fifteen real artworks in one place you can walk through, and gives an Indian masterpiece the same production value as a Western one.

| The hub | The Starry Night | Ajanta, Cave 1 |
|---|---|---|
| ![The compass hub](src/assets/hero/hub.jpg) | ![Inside The Starry Night](src/assets/hero/starry-night.jpg) | ![Inside Ajanta Cave 1](src/assets/hero/ajanta.jpg) |
| Four eras at the four points of a compass | The sky is the painting's own paint, and it moves | You carry a lamp, and the frescoes come out of the dark |

## What is inside

### The hub

| Direction | Era | Monument | Artworks | Doorway |
|---|---|---|---|---|
| North | Classical: Greece and Rome | Colosseum | Parthenon frieze, Exekias amphora, portrait of Caracalla | Coming soon |
| East | Ancient: Egypt | Pyramid | Tomb of Nakht banquet scene, sarcophagus of Harkhebit, stela of Mentuwoser | Coming soon |
| South | Indian Heritage | Temple | Bodhisattva Padmapani, Dancing Girl of Mohenjo-daro, Shakuntala, a Pichhavai temple cloth, Maharaja Serfoji II | **Ajanta, Cave 1** |
| West | Renaissance and Modern | Villa | The Starry Night, Mona Lisa, Wheat Field with Cypresses, The Creation of Adam | **The Starry Night** |

Every artwork stands as a panel in its zone. Face one and it lifts, glows in a color taken from its own palette, and opens a card with its title, artist, date, one line on why it matters, and its credit.

### The two worlds

- **The Starry Night.** The painting's own sky is wrapped around you and pushed along a flow field built from its swirls, so the real brushstrokes drift and curl. The cypress, village, church and hills are 3D, textured with crops of the painting.
- **Ajanta, Cave 1.** A rock-cut hall with a colonnade, a painted ceiling and a lit shrine. The walls are in shadow until your lamp reaches them. Bodhisattva Padmapani stands beside the shrine, with three more of the cave's wall paintings around the hall.

Inside either world, press `P` to fade to the flat painting and back.

Each world plays music of its own time and place: Satie's *Gymnopédie No. 1*, written in Paris the year before the painting, under Van Gogh's sky, and a solo veena in the cave at Ajanta. The hub, under a night sky of stars, has a quiet bed of its own.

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
- **No AI at runtime.** We used AI coding tools to build it quickly. Nothing in the experience calls an AI model: it is real-time 3D running in the browser.

```
src/
  pages/        Hero.jsx (landing page), World.jsx (canvas, scene changes, keys, tour)
  hub/          the compass hub: ground, monuments, panels, doorways, layout math
  scenes/       one walkable world each, with its layout in a separate file
  components/   interface drawn over the 3D: overlay, cards, loading, fallback
  hooks/        movement, the cinematic flight, quality, sound
  lib/          collisions and small shared helpers
  assets/       data (JSON), artwork images, world textures, hero footage
scripts/        the asset pipeline (see scripts/README.md)
tests/          unit tests, run with npm test
```

All text shown for an artwork comes from `src/assets/data/artworks.json`. Remove an entry there and its panel disappears, with no code change.

## Design

The interface uses a small fixed palette. The artworks do not: every world and every panel glow uses colors measured from that artwork's own image, and no artwork is ever tinted to match the site. The rules are in `03_DESIGN.md`.

## Images and credits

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
