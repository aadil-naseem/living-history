// Cuts the textures for the walkable worlds out of the artworks themselves, so
// every surface in a world carries that painting's real brushwork and color.
// Run: node scripts/build_world_textures.mjs
import { mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { loadOriginal, original, root, srcDir } from './lib/source.mjs'

const outRoot = join(root, 'src', 'assets', 'textures')
const made = []

// Regions are [left, top, width, height] as fractions of the image.
async function region(image, [left, top, width, height]) {
  const meta = await image.metadata()
  return image.clone().extract({
    left: Math.round(left * meta.width),
    top: Math.round(top * meta.height),
    width: Math.round(width * meta.width),
    height: Math.round(height * meta.height),
  })
}

async function save(image, file, quality = 86) {
  mkdirSync(join(file, '..'), { recursive: true })
  const info = await image.jpeg({ quality, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(file)
  made.push(file)
  console.log(`${file.slice(outRoot.length + 1).padEnd(34)} ${info.width}x${info.height}  ${(statSync(file).size / 1024).toFixed(0)} KB`)
}

// Makes an image wrap around horizontally: the last `overlap` columns are
// cross-faded over the first ones, so column 0 follows on from the last column.
// `edit(data, width, height)` may change the pixels first.
async function tileable(image, outWidth, overlap, edit) {
  const fullWidth = Math.round(outWidth / (1 - overlap))
  const { data, info } = await image.resize(fullWidth).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  edit?.(data, info.width, info.height)
  const blend = fullWidth - outWidth
  const out = Buffer.alloc(outWidth * info.height * 3)
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < outWidth; x++) {
      const here = (y * fullWidth + x) * 3
      const target = (y * outWidth + x) * 3
      if (x >= blend) {
        data.copy(out, target, here, here + 3)
        continue
      }
      const tail = (y * fullWidth + outWidth + x) * 3
      const t = x / blend
      const mix = t * t * (3 - 2 * t)
      for (let c = 0; c < 3; c++) out[target + c] = Math.round(data[tail + c] * (1 - mix) + data[here + c] * mix)
    }
  }
  return sharp(out, { raw: { width: outWidth, height: info.height, channels: 3 } })
}

const SKY_REGION = [0.012, 0.008, 0.983, 0.59]

// The painted cypress stands in front of the sky. The world has its own 3D
// cypress, so the sky texture needs the sky that was behind the painted one:
// each row of the tree is filled by mirroring the real brushwork on either
// side of it and cross-fading the two.
// The outline is traced by hand as [y, left, right] on the 1600x1267 panel
// image. Around y=215 and y=600 it also takes in the two stars that touch the
// tree, which would otherwise be mirrored into doubles.
const CYPRESS_OUTLINE = [
  [40, 306, 326],
  [140, 294, 340],
  [155, 292, 448],
  [280, 280, 448],
  [295, 280, 356],
  [350, 276, 360],
  [385, 232, 364],
  [500, 226, 384],
  [545, 160, 394],
  [660, 160, 436],
  [700, 214, 452],
  [730, 210, 500],
  [760, 206, 580],
]

function eraseCypress(data, width, height) {
  const rows = CYPRESS_OUTLINE.map(([y, left, right]) => [
    ((y / 1267 - SKY_REGION[1]) / SKY_REGION[3]) * height,
    ((left / 1600 - SKY_REGION[0]) / SKY_REGION[2]) * width,
    ((right / 1600 - SKY_REGION[0]) / SKY_REGION[2]) * width,
  ])
  const source = Buffer.from(data)
  for (let y = Math.ceil(rows[0][0]); y < height; y++) {
    let i = rows.findIndex((row) => row[0] > y)
    if (i < 0) i = rows.length - 1
    const [y0, a0, b0] = rows[i - 1]
    const [y1, a1, b1] = rows[i]
    const k = Math.min(1, (y - y0) / (y1 - y0))
    const a = Math.round(a0 + (a1 - a0) * k)
    const b = Math.round(b0 + (b1 - b0) * k)
    for (let x = a; x <= b; x++) {
      const t = (x - a) / (b - a)
      const mix = t * t * (3 - 2 * t)
      const left = (y * width + Math.max(0, a - 1 - (x - a))) * 3
      const right = (y * width + Math.min(width - 1, b + 1 + (b - x))) * 3
      const target = (y * width + x) * 3
      for (let c = 0; c < 3; c++) data[target + c] = Math.round(source[left + c] * (1 - mix) + source[right + c] * mix)
    }
  }
}

// The Starry Night.
const starry = sharp(await (await loadOriginal('starry-night')).png().toBuffer(), { limitInputPixels: false })
const starryOut = join(outRoot, 'starry-night')
await save(await tileable(await region(starry, SKY_REGION), 4096, 0.08, eraseCypress), join(starryOut, 'sky.jpg'))
await save((await region(starry, [0.64, 0.695, 0.35, 0.105])).resize(1536), join(starryOut, 'ground.jpg'))
await save((await region(starry, [0.78, 0.615, 0.21, 0.07])).resize(1024), join(starryOut, 'hills.jpg'))
await save((await region(starry, [0.195, 0.52, 0.065, 0.32])).resize(256), join(starryOut, 'cypress.jpg'))
// The pale band of sky between the great spiral and the hills: even strokes for walls.
await save((await region(starry, [0.5, 0.525, 0.16, 0.07])).resize(768), join(starryOut, 'walls.jpg'))

// Ajanta, Cave 1: the fresco at full size, and CC0 photographs of the cave's
// other wall paintings (Biswas Dibyendu, Wikimedia Commons).
const AJANTA_WALLS = {
  'tex-ajanta-1-9': 'mural-palace',
  'tex-ajanta-1-41': 'mural-doorway',
  'tex-ajanta-1-25': 'mural-pavilions',
}
const ajantaOut = join(outRoot, 'ajanta')
await save((await loadOriginal('padmapani')).resize(1797, 2104, { fit: 'inside' }), join(ajantaOut, 'padmapani.jpg'), 88)
for (const [id, name] of Object.entries(AJANTA_WALLS)) {
  await save(sharp(original(id)).rotate().resize(1600, 1600, { fit: 'inside' }), join(ajantaOut, `${name}.jpg`), 84)
}

// A contact sheet of everything made, for a visual check.
const CELL = 420
const composites = []
for (const [i, file] of made.entries()) {
  const input = await sharp(file).resize(CELL - 10, CELL - 10, { fit: 'contain', background: '#0b0a08' }).png().toBuffer()
  composites.push({ input, left: (i % 4) * CELL + 5, top: Math.floor(i / 4) * CELL + 5 })
}
const sheet = join(srcDir, 'world-textures.jpg')
await sharp({
  create: { width: 4 * CELL, height: Math.ceil(made.length / 4) * CELL, channels: 3, background: '#0b0a08' },
})
  .composite(composites)
  .jpeg({ quality: 85 })
  .toFile(sheet)
console.log(sheet)
