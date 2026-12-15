// Builds labelled contact sheets of everything in .source-images/ for a visual
// check. Run: node scripts/contact_sheet.mjs <outDir>
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, '.source-images')
const outDir = resolve(process.argv[2] ?? join(srcDir, 'sheets'))
const meta = JSON.parse(readFileSync(join(srcDir, 'meta.json'), 'utf8'))
const CELL = 440
const LABEL = 44
const COLS = 3
const PER_SHEET = 6

mkdirSync(outDir, { recursive: true })
const ids = Object.keys(meta)

for (let s = 0; s * PER_SHEET < ids.length; s++) {
  const batch = ids.slice(s * PER_SHEET, (s + 1) * PER_SHEET)
  const rows = Math.ceil(batch.length / COLS)
  const composites = []
  for (const [i, id] of batch.entries()) {
    const left = (i % COLS) * CELL
    const top = Math.floor(i / COLS) * (CELL + LABEL)
    const info = await sharp(join(srcDir, meta[id].file)).metadata()
    const thumb = await sharp(join(srcDir, meta[id].file), { limitInputPixels: false })
      .rotate()
      .resize(CELL - 8, CELL - 8, { fit: 'contain', background: '#0b0a08' })
      .png()
      .toBuffer()
    const label = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL}" height="${LABEL}"><text x="6" y="18" font-family="Arial" font-size="15" fill="#f3efe3">${id}</text><text x="6" y="36" font-family="Arial" font-size="13" fill="#9a948a">${info.width}x${info.height} · ${meta[id].license}</text></svg>`,
    )
    composites.push({ input: thumb, left: left + 4, top: top + 4 }, { input: label, left, top: top + CELL })
  }
  const out = join(outDir, `sheet-${s + 1}.jpg`)
  await sharp({ create: { width: COLS * CELL, height: rows * (CELL + LABEL), channels: 3, background: '#0b0a08' } })
    .composite(composites)
    .jpeg({ quality: 85 })
    .toFile(out)
  console.log(out)
}
