# Assets: sources and licences

Everything here is bundled into the build. Nothing is fetched from another site while the app runs.

## What is in this folder

| Folder | Holds |
|---|---|
| `data/artworks.json` | One entry per artwork: title, artist, date, era, zone, one-liner, image path, palette, licence, source link and credit line. This is the source of truth for every credit. |
| `data/zones.json` | The four hub zones |
| `data/credits.json` | Credits for images that are not artworks in the list (the extra Ajanta wall paintings) |
| `images/<zone>/` | The fifteen artwork images, 1600 pixels on the long edge |
| `textures/starry-night/` | Sky, ground, hills and cypress, all cut from the painting itself |
| `textures/ajanta/` | The Padmapani fresco at full size and three more Cave 1 wall paintings |
| `hero/` | Stills and two short clips recorded from the running app, for the landing page |
| `audio/` | The music for the two walkable worlds, named after the world each piece plays in |

## Licences

| Licence | Count | Which |
|---|---|---|
| Public domain | 5 | The Starry Night, Mona Lisa, The Creation of Adam, Bodhisattva Padmapani, Shakuntala |
| CC0 | 9 | The eight works from The Metropolitan Museum of Art's Open Access collection, and the photograph of the Dancing Girl of Mohenjo-daro |
| CC BY-SA 4.0 | 1 | The photograph of the Parthenon frieze |

- **The Parthenon frieze photograph** is by Sanjay ach, from Wikimedia Commons, under CC BY-SA 4.0. It has been cropped and resized. That licence requires the credit, and requires any changed version to be shared under the same licence.
- **The Ajanta wall paintings** in `textures/ajanta/` named `mural-*.jpg` are CC0 photographs by Biswas Dibyendu, from Wikimedia Commons.
- **The Tomb of Nakht image** is a facsimile painted in 1908–1914 by Norman de Garis Davies, not a photograph of the tomb wall. Its entry says so.
- **The hero footage** was recorded from this project and contains only the images above.
- **The music in the Starry Night world** is Erik Satie's *Gymnopédie No. 1* (1888), arranged and performed by Kevin MacLeod (incompetech.com), under CC BY 3.0. That licence requires the credit.
- **The music in the Ajanta world** is a veena improvisation in the raga Kiravani by L. Ramakrishnan, recorded in 2004 and released under CC0.
- **The hub's sound** is synthesised in the browser and uses no recording.

The exact source page for every image is in the `sourceUrl` field of its entry.

## Changing an image

Images are not edited by hand. They are rebuilt from the originals by the scripts in [`scripts/`](../../scripts/README.md), which also fill in each artwork's `palette`. `npm test` checks that every entry has a file, a palette, a licence from the allowed list and a source link.
