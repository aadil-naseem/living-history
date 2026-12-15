// Downloads the music for the walkable worlds from Wikimedia Commons into
// src/assets/audio/, named after the world each piece plays in, and prints
// what Commons says about its licence. Run: node scripts/fetch_audio.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'src', 'assets', 'audio')
const headers = { 'User-Agent': 'LivingHistoryHackathon/1.0 (student project; open-licensed audio download)' }
const strip = (html) => (html ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(url, as) {
  let lastError
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(180000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return as === 'json' ? await res.json() : Buffer.from(await res.arrayBuffer())
    } catch (error) {
      lastError = error
      await sleep(4000 * (attempt + 1))
    }
  }
  throw new Error(`${url}: ${lastError.message}`)
}

mkdirSync(outDir, { recursive: true })
for (const entry of JSON.parse(readFileSync(join(root, 'scripts', 'audio-sources.json'), 'utf8'))) {
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata' +
    `&titles=${encodeURIComponent('File:' + entry.commons)}`
  const info = Object.values((await get(api, 'json')).query.pages)[0].imageinfo?.[0]
  if (!info) throw new Error(`Commons file not found: ${entry.commons}`)
  const m = info.extmetadata ?? {}
  console.log(`\n${entry.id}: ${entry.commons}`)
  console.log(`  licence: ${strip(m.LicenseShortName?.value)}  ${m.LicenseUrl?.value ?? ''}`)
  console.log(`  artist:  ${strip(m.Artist?.value)}`)
  console.log(`  credit:  ${strip(m.Credit?.value).slice(0, 200)}`)
  console.log(`  about:   ${strip(m.ImageDescription?.value).slice(0, 500)}`)
  console.log(`  page:    ${info.descriptionurl}`)
  console.log(`  length:  ${Math.round(info.duration ?? 0)} s, ${(info.size / 1e6).toFixed(1)} MB`)
  const file = join(outDir, entry.id + extname(new URL(info.url).pathname).toLowerCase())
  if (existsSync(file)) continue
  writeFileSync(file, await get(info.url))
  console.log(`  saved:   ${file}`)
  await sleep(2500)
}
