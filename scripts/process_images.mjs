// Turns the originals in .source-images/ into the web-sized images the app
// bundles. Output paths come from artworks.json. Run: node scripts/process_images.mjs
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, '.source-images')
const sources = JSON.parse(readFileSync(join(root, 'scripts', 'sources.json'), 'utf8'))
const meta = JSON.parse(readFileSync(join(srcDir, 'meta.json'), 'utf8'))
const artworks = JSON.parse(readFileSync(join(root, 'src', 'assets', 'data', 'artworks.json'), 'utf8'))
const LONG_EDGE = 1600

const original = (id) => join(srcDir, meta[id].file)

async function stitch(rows) {
  const size = async (id) => sharp(original(id)).metadata()
  const top = await Promise.all(rows[0].map(size))
  const columnWidths = top.map((m) => Math.round((m.width * top[0].height) / m.height))
  const composites = []
  let y = 0
  for (const row of rows) {
    const lead = await size(row[0])
    const height = Math.round((lead.height * columnWidths[0]) / lead.width)
    let x = 0
    for (const [c, id] of row.entries()) {
      const input = await sharp(original(id)).resize(columnWidths[c], height, { fit: 'fill' }).toBuffer()
      composites.push({ input, left: x, top: y })
      x += columnWidths[c]
    }
    y += height
  }
  const width = columnWidths.reduce((a, b) => a + b, 0)
  return sharp({ create: { width, height: y, channels: 3, background: '#000' } })
    .composite(composites)
    .png()
    .toBuffer()
}

for (const art of artworks) {
  const source = sources.find((s) => s.id === art.id)
  if (!source) throw new Error(`No source entry for ${art.id}`)
  let image = sharp(source.stitch ? await stitch(source.stitch) : original(art.id), { limitInputPixels: false }).rotate()
  if (source.trim) image = sharp(await image.trim({ threshold: 35 }).toBuffer())
  if (source.crop) {
    const { width, height } = await sharp(await image.toBuffer()).metadata()
    const [l, t, w, h] = source.crop
    image = sharp(await image.toBuffer()).extract({
      left: Math.round(l * width),
      top: Math.round(t * height),
      width: Math.round(w * width),
      height: Math.round(h * height),
    })
  }
  const out = join(root, 'src', art.imagePath)
  mkdirSync(dirname(out), { recursive: true })
  const info = await image
    .resize(LONG_EDGE, LONG_EDGE, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 84, chromaSubsampling: '4:4:4', mozjpeg: true })
    .toFile(out)
  console.log(`${art.id.padEnd(28)} ${info.width}x${info.height}  ${(statSync(out).size / 1024).toFixed(0)} KB`)
}
