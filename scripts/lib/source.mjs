// Shared access to the originals in .source-images/ for the asset scripts.
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const srcDir = join(root, '.source-images')
export const sources = JSON.parse(readFileSync(join(root, 'scripts', 'sources.json'), 'utf8'))
export const meta = JSON.parse(readFileSync(join(srcDir, 'meta.json'), 'utf8'))

export const original = (id) => join(srcDir, meta[id].file)

// Joins a grid of tile ids into one image and returns it as a PNG buffer.
export async function stitch(rows) {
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

// The full-resolution original of one artwork, as a sharp instance.
export async function loadOriginal(id) {
  const source = sources.find((s) => s.id === id)
  if (!source) throw new Error(`No source entry for ${id}`)
  return sharp(source.stitch ? await stitch(source.stitch) : original(id), { limitInputPixels: false }).rotate()
}
