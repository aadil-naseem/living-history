// Fills the `palette` field of every artwork from its own image (03_DESIGN.md
// §4.3) and writes a swatch sheet to .source-images/palettes.jpg for review.
// Deterministic: the same image always gives the same palette.
// Run: node scripts/extract_palettes.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dataPath = join(root, 'src', 'assets', 'data', 'artworks.json')
const artworks = JSON.parse(readFileSync(dataPath, 'utf8'))
const sources = JSON.parse(readFileSync(join(root, 'scripts', 'sources.json'), 'utf8'))

const SAMPLE = 150
const CLUSTERS = 20
const COLORS = 5
const BACKDROP_DISTANCE = 13

function rgbToLab([r, g, b]) {
  const lin = (c) => {
    c /= 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047)
  const y = f(0.2126 * R + 0.7152 * G + 0.0722 * B)
  const z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

function labToHex([L, a, b]) {
  const fy = (L + 16) / 116
  const inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787)
  const X = inv(fy + a / 500) * 0.95047
  const Y = inv(fy)
  const Z = inv(fy - b / 200) * 1.08883
  const gamma = (c) => {
    c = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055
    return Math.round(Math.min(1, Math.max(0, c)) * 255)
  }
  const rgb = [
    gamma(3.2406 * X - 1.5372 * Y - 0.4986 * Z),
    gamma(-0.9689 * X + 1.8758 * Y + 0.0415 * Z),
    gamma(0.0557 * X - 0.204 * Y + 1.057 * Z),
  ]
  return '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()
}

const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])

function seededRandom(text) {
  let seed = 0
  for (const ch of text) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function kmeans(points, k, random) {
  const centers = [points[Math.floor(random() * points.length)]]
  while (centers.length < k) {
    const d2 = points.map((p) => Math.min(...centers.map((c) => dist(p, c))) ** 2)
    let pick = random() * d2.reduce((a, b) => a + b, 0)
    let index = 0
    while (pick > d2[index] && index < points.length - 1) pick -= d2[index++]
    centers.push(points[index])
  }
  let counts = []
  for (let iteration = 0; iteration < 24; iteration++) {
    const sums = centers.map(() => [0, 0, 0])
    counts = centers.map(() => 0)
    for (const p of points) {
      let best = 0
      for (let c = 1; c < k; c++) if (dist(p, centers[c]) < dist(p, centers[best])) best = c
      counts[best]++
      for (let i = 0; i < 3; i++) sums[best][i] += p[i]
    }
    for (let c = 0; c < k; c++) if (counts[c]) centers[c] = sums[c].map((s) => s / counts[c])
  }
  return centers.map((center, c) => ({ center, weight: counts[c] / points.length }))
}

// Objects photographed on a studio backdrop: drop pixels that match what the
// edges of the photo look like, so the palette is the object's.
function withoutBackdrop(points, width, height) {
  const edge = Math.max(2, Math.round(Math.min(width, height) * 0.04))
  const border = points.filter((_, i) => {
    const x = i % width
    const y = Math.floor(i / width)
    return y < edge || y >= height - edge || x < edge || x >= width - edge
  })
  const backdrop = kmeans(border, 6, seededRandom('backdrop')).map((c) => c.center)
  const kept = points.filter((p) => backdrop.every((b) => dist(p, b) > BACKDROP_DISTANCE))
  return kept.length > points.length * 0.08 ? kept : points
}

async function extract(art) {
  const source = sources.find((s) => s.id === art.id)
  let image = sharp(join(root, 'src', art.imagePath))
  if (source?.paletteRegion) {
    const { width, height } = await image.metadata()
    const [l, t, w, h] = source.paletteRegion
    image = image.extract({
      left: Math.round(l * width),
      top: Math.round(t * height),
      width: Math.round(w * width),
      height: Math.round(h * height),
    })
  }
  // Nearest-neighbour keeps real pixel colors; a smoothing kernel would blend
  // neighbouring brushstrokes into colors that are not in the painting.
  const { data, info } = await image
    .resize(SAMPLE, SAMPLE, { fit: 'inside', kernel: 'nearest' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  let points = []
  for (let i = 0; i < data.length; i += 3) points.push(rgbToLab([data[i], data[i + 1], data[i + 2]]))
  if (source?.backdrop) points = withoutBackdrop(points, info.width, info.height)

  const clusters = kmeans(points, CLUSTERS, seededRandom(art.id))
    .filter((c) => c.weight > 0.006)
    .sort((a, b) => b.weight - a.weight)
  const chosen = [clusters.shift()]
  // Prefer colors that are far from those already chosen, common, and vivid:
  // a small bright accent matters more to a painting than another mid-tone.
  const chroma = (c) => Math.hypot(c.center[1], c.center[2])
  while (chosen.length < COLORS && clusters.length) {
    const score = (c) =>
      Math.min(...chosen.map((s) => dist(c.center, s.center))) * c.weight ** 0.3 * (1 + chroma(c) / 50)
    clusters.sort((a, b) => score(b) - score(a))
    chosen.push(clusters.shift())
  }
  return chosen.sort((a, b) => b.weight - a.weight).map((c) => labToHex(c.center))
}

for (const art of artworks) {
  art.palette = await extract(art)
  console.log(art.id.padEnd(28), art.palette.join(' '))
}

const json = JSON.stringify(artworks, null, 2).replace(
  /"palette": \[\s+([^\]]+?)\s+\]/g,
  (_, body) => `"palette": [${body.replace(/\s+/g, ' ')}]`,
)
writeFileSync(dataPath, json + '\n')

const CELL = 300
const SWATCH = 44
const COLS = 5
const rows = Math.ceil(artworks.length / COLS)
const composites = []
for (const [i, art] of artworks.entries()) {
  const left = (i % COLS) * CELL
  const top = Math.floor(i / COLS) * (CELL + SWATCH + 12)
  const thumb = await sharp(join(root, 'src', art.imagePath))
    .resize(CELL - 12, CELL - 12, { fit: 'contain', background: '#0b0a08' })
    .png()
    .toBuffer()
  const width = Math.floor((CELL - 12) / art.palette.length)
  const swatches = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CELL - 12}" height="${SWATCH}">${art.palette
      .map((hex, n) => `<rect x="${n * width}" width="${width}" height="${SWATCH}" fill="${hex}"/>`)
      .join('')}</svg>`,
  )
  composites.push({ input: thumb, left: left + 6, top: top + 6 }, { input: swatches, left: left + 6, top: top + CELL })
}
const sheet = join(root, '.source-images', 'palettes.jpg')
mkdirSync(dirname(sheet), { recursive: true })
await sharp({ create: { width: COLS * CELL, height: rows * (CELL + SWATCH + 12), channels: 3, background: '#0b0a08' } })
  .composite(composites)
  .jpeg({ quality: 88 })
  .toFile(sheet)
console.log(sheet)
