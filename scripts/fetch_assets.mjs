// Downloads the original image for every entry in a sources manifest into
// .source-images/ (gitignored) and records what each source says about its
// license in .source-images/meta.json. Run: node scripts/fetch_assets.mjs [manifest]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = resolve(process.argv[2] ?? join(root, 'scripts', 'sources.json'))
const outDir = join(root, '.source-images')
const metaPath = join(outDir, 'meta.json')
const headers = { 'User-Agent': 'LivingHistoryHackathon/1.0 (student project; open-access image download)' }
const COMMONS_MAX_WIDTH = 3840

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const strip = (html) => (html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()

async function get(url, as) {
  let lastError
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(120000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return as === 'json' ? await res.json() : Buffer.from(await res.arrayBuffer())
    } catch (error) {
      lastError = error
      await sleep(3000 * (attempt + 1))
    }
  }
  throw new Error(`${url}: ${lastError.message}`)
}

async function resolveMet(objectID) {
  const o = await get(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectID}`, 'json')
  if (!o.isPublicDomain || !o.primaryImage) throw new Error(`Met ${objectID} is not an open-access image`)
  return {
    url: o.primaryImage,
    meta: {
      source: 'The Metropolitan Museum of Art, Open Access',
      license: 'CC0 1.0',
      page: o.objectURL,
      title: o.title,
      artist: o.artistDisplayName,
      date: o.objectDate,
      culture: o.culture,
      medium: o.medium,
      creditLine: o.creditLine,
      accession: o.accessionNumber,
    },
  }
}

async function resolveCommons(file, width = COMMONS_MAX_WIDTH) {
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo' +
    `&iiprop=url|size|extmetadata&iiurlwidth=${width}&titles=${encodeURIComponent('File:' + file)}`
  const page = Object.values((await get(api, 'json')).query.pages)[0]
  if (!page.imageinfo) throw new Error(`Commons file not found: ${file}`)
  const info = page.imageinfo[0]
  const m = info.extmetadata ?? {}
  return {
    url: info.width > width ? info.thumburl : info.url,
    meta: {
      source: 'Wikimedia Commons',
      license: strip(m.LicenseShortName?.value),
      licenseUrl: m.LicenseUrl?.value,
      page: info.descriptionurl,
      title: strip(m.ObjectName?.value),
      artist: strip(m.Artist?.value),
      date: strip(m.DateTimeOriginal?.value),
      credit: strip(m.Credit?.value),
      description: strip(m.ImageDescription?.value).slice(0, 400),
      originalSize: `${info.width}x${info.height}`,
    },
  }
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
mkdirSync(outDir, { recursive: true })
const allMeta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : {}

for (const entry of manifest) {
  if (entry.stitch) continue
  const existing = allMeta[entry.id]
  if (existing && existsSync(join(outDir, existing.file))) {
    console.log(`skip  ${entry.id}`)
    continue
  }
  const { url, meta } = entry.met ? await resolveMet(entry.met) : await resolveCommons(entry.commons, entry.width)
  const ext = extname(new URL(url).pathname).toLowerCase() || '.jpg'
  const file = entry.id + ext
  const bytes = await get(url)
  writeFileSync(join(outDir, file), bytes)
  allMeta[entry.id] = { file, url, ...meta }
  writeFileSync(metaPath, JSON.stringify(allMeta, null, 2))
  console.log(`saved ${entry.id}  ${(bytes.length / 1e6).toFixed(1)} MB  ${meta.license}`)
  await sleep(2000)
}
