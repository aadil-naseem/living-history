import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const artworks = read('../src/assets/data/artworks.json')
const sources = read('../scripts/sources.json')

const REQUIRED = ['id', 'title', 'artist', 'year', 'era', 'zone', 'oneLiner', 'imagePath', 'attribution', 'license', 'sourceUrl']
const ZONES = ['north', 'south', 'east', 'west']
const OPEN_LICENSES = ['Public domain', 'CC0 1.0', 'CC BY 2.0', 'CC BY 4.0', 'CC BY-SA 4.0']

test('every artwork has every required field', () => {
  for (const art of artworks) {
    for (const field of REQUIRED) {
      assert.equal(typeof art[field], 'string', `${art.id}.${field}`)
      assert.ok(art[field].trim().length > 0, `${art.id}.${field} is empty`)
    }
    assert.equal(typeof art.walkable, 'boolean', `${art.id}.walkable`)
    assert.ok(ZONES.includes(art.zone), `${art.id}.zone = ${art.zone}`)
  }
})

test('ids are unique and match the image file name', () => {
  assert.equal(new Set(artworks.map((a) => a.id)).size, artworks.length)
  for (const art of artworks) {
    assert.equal(art.imagePath, `assets/images/${art.zone}/${art.id}.jpg`)
  }
})

test('every imagePath resolves to a real, web-sized file', () => {
  for (const art of artworks) {
    const file = fileURLToPath(new URL(`../src/${art.imagePath}`, import.meta.url))
    assert.ok(existsSync(file), `${art.imagePath} is missing`)
    const kb = statSync(file).size / 1024
    assert.ok(kb > 50 && kb < 1200, `${art.imagePath} is ${kb.toFixed(0)} KB`)
  }
})

test('every artwork carries a palette of 4 to 6 hex colors', () => {
  for (const art of artworks) {
    assert.ok(Array.isArray(art.palette), `${art.id}.palette`)
    assert.ok(art.palette.length >= 4 && art.palette.length <= 6, `${art.id} has ${art.palette.length} colors`)
    for (const hex of art.palette) assert.match(hex, /^#[0-9A-F]{6}$/, `${art.id}: ${hex}`)
  }
})

test('every image is open-licensed, attributed, and traceable to its source', () => {
  for (const art of artworks) {
    assert.ok(OPEN_LICENSES.includes(art.license), `${art.id}: ${art.license}`)
    assert.match(art.sourceUrl, /^https:\/\/(commons\.wikimedia\.org|www\.metmuseum\.org)\//, art.id)
    assert.ok(sources.some((s) => s.id === art.id), `${art.id} has no entry in scripts/sources.json`)
    if (art.license.startsWith('CC BY')) {
      assert.match(art.attribution, /Photo: .+, CC BY/, `${art.id} must credit the photographer`)
    }
  }
})

test('zones hold the content the brief calls for', () => {
  for (const zone of ZONES) {
    const flat = artworks.filter((a) => a.zone === zone && !a.walkable)
    assert.ok(flat.length >= 3 && flat.length <= 5, `${zone} has ${flat.length} flat panels`)
  }
  const walkable = artworks.filter((a) => a.walkable).map((a) => `${a.zone}:${a.id}`)
  assert.deepEqual(walkable.sort(), ['south:padmapani', 'west:starry-night'])
})
