// Turns the originals in .source-images/ into the web-sized images the app
// bundles. Output paths come from artworks.json. Run: node scripts/process_images.mjs
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { loadOriginal, root, sources } from './lib/source.mjs'

const artworks = JSON.parse(readFileSync(join(root, 'src', 'assets', 'data', 'artworks.json'), 'utf8'))
const LONG_EDGE = 1600

for (const art of artworks) {
  const source = sources.find((s) => s.id === art.id)
  if (!source) throw new Error(`No source entry for ${art.id}`)
  let image = await loadOriginal(art.id)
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
