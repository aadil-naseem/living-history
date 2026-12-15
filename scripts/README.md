# Scripts: the asset pipeline

These scripts build everything in `src/assets/` from the original images. They are development tools and are not part of the deployed site. All of them run with Node from the project root.

The originals are downloaded into `.source-images/`, which is not committed. Keep that folder and you can rebuild at any time without downloading again.

## The usual order

```
npm run assets:fetch
npm run assets:process
npm run assets:palettes
node scripts/build_world_textures.mjs
```

| Step | Script | Reads | Writes |
|---|---|---|---|
| 1 | `fetch_assets.mjs` | `sources.json` | The original of every artwork, into `.source-images/`, with what each source says about its licence in `.source-images/meta.json` |
| 2 | `process_images.mjs` | The originals and `artworks.json` | The 1600-pixel images in `src/assets/images/` |
| 3 | `extract_palettes.mjs` | The images from step 2 | The `palette` of every entry in `artworks.json`, and a swatch sheet at `.source-images/palettes.jpg` to check by eye |
| 4 | `build_world_textures.mjs` | The originals | The textures in `src/assets/textures/`, and a contact sheet at `.source-images/world-textures.jpg` |

To fetch the extra Ajanta wall paintings used in step 4, run step 1 with their list:

```
node scripts/fetch_assets.mjs scripts/texture-sources.json
```

The music is fetched separately, from the list in `audio-sources.json`, into `src/assets/audio/`:

```
node scripts/fetch_audio.mjs
```

## Notes on each script

- **`fetch_assets.mjs`** downloads from The Metropolitan Museum of Art's Open Access API and from Wikimedia Commons. It skips anything already downloaded, waits between requests, and refuses a Met object that is not marked public domain.
- **`sources.json`** lists where each artwork comes from, plus per-image options: `trim` (cut away a plain border), `crop`, `stitch` (join tiles into one image; The Starry Night is four), and `backdrop` or `paletteRegion` (keep a studio background out of the palette).
- **`extract_palettes.mjs`** always gives the same palette for the same image.
- **`build_world_textures.mjs`** cuts the Starry Night sky, ground, hills and cypress out of the painting. It also erases the painted cypress from the sky texture, because the world has a 3D one; the outline it uses is traced by hand in the script.
- **`contact_sheet.mjs`** makes labelled sheets of everything in `.source-images/`, for looking over a batch of downloads.
- **`lib/source.mjs`** is shared code for reading the originals.

## Recording the landing page footage

`capture_server.mjs` saves stills and clips that the running app records of itself, into `src/assets/hero/`.

1. Start the app with `npm run dev -- --port 5183`, and the server with `node scripts/capture_server.mjs`. The server only accepts requests from `http://localhost:5183`.
2. Open a world, for example `http://localhost:5183/world?scene=starry-night`.
3. In the browser console, size the canvas, record, and post the result:

```js
const h = window.__livingHistory
const canvas = h.gl.domElement
canvas.closest('div.relative').style.cssText = 'width:1280px;height:720px'
await new Promise((r) => setTimeout(r, 900))
h.gl.setPixelRatio(1)
h.gl.setSize(1280, 720, false)

const recorder = new MediaRecorder(canvas.captureStream(30), {
  mimeType: 'video/webm;codecs=vp9',
  videoBitsPerSecond: 2600000,
})
const chunks = []
recorder.ondataavailable = (event) => chunks.push(event.data)
recorder.onstop = () =>
  fetch('http://localhost:5184/?name=starry-night.webm', { method: 'POST', body: new Blob(chunks) })
recorder.start()
window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyC' })) // start the cinematic flight
setTimeout(() => recorder.stop(), 12000)
```

`window.__livingHistory` exists only in development. File names must be lower-case letters, digits and hyphens, ending in `.jpg` or `.webm`. Stop the server when you are done.
