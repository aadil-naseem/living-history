import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  HUB_RADIUS,
  PANEL,
  PLAYER_RADIUS,
  SPAWN,
  STRUCTURES,
  ZONE_DISTANCE,
  isBlocked,
  panelPlacements,
  resolvePosition,
  toWorld,
  zoneArtworks,
  zoneColliders,
  zonePlacement,
} from '../src/hub/layout.js'
import { lightness, pickAccent } from '../src/hub/palette.js'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const zones = read('../src/assets/data/zones.json')
const artworks = read('../src/assets/data/artworks.json')
const colliders = zones.flatMap((zone) => zoneColliders(zone, zoneArtworks(zone.id, artworks).length))
const near = (a, b) => Math.abs(a - b) < 1e-9

test('the four zones sit on the compass axes', () => {
  const expected = {
    north: [0, -ZONE_DISTANCE],
    east: [ZONE_DISTANCE, 0],
    south: [0, ZONE_DISTANCE],
    west: [-ZONE_DISTANCE, 0],
  }
  assert.deepEqual(zones.map((z) => z.id).sort(), ['east', 'north', 'south', 'west'])
  for (const zone of zones) {
    const [x, , z] = zonePlacement(zone.id).position
    assert.ok(near(x, expected[zone.id][0]) && near(z, expected[zone.id][1]), zone.id)
    assert.equal(zone.direction, zone.id[0].toUpperCase())
    assert.ok(STRUCTURES[zone.structure], `${zone.id} uses unknown structure ${zone.structure}`)
  }
})

test('every zone faces the hub centre', () => {
  for (const zone of zones) {
    const [originX, originZ] = toWorld(zone.id, [0, 0])
    const [frontX, frontZ] = toWorld(zone.id, [0, 10])
    assert.ok(near(Math.hypot(originX, originZ), ZONE_DISTANCE), zone.id)
    assert.ok(near(Math.hypot(frontX, frontZ), ZONE_DISTANCE - 10), `${zone.id} front does not point inward`)
  }
})

test('the spawn point is clear', () => {
  assert.equal(isBlocked(SPAWN, colliders), false)
  assert.deepEqual(resolvePosition(SPAWN, colliders), SPAWN)
})

test('a visitor can walk in a straight line from the centre to every doorway', () => {
  for (const zone of zones) {
    const { doorZ } = STRUCTURES[zone.structure]
    const [doorX, doorWorldZ] = toWorld(zone.id, [0, doorZ + PLAYER_RADIUS + 0.2])
    for (let t = 0; t <= 1; t += 0.005) {
      assert.equal(
        isBlocked([doorX * t, doorWorldZ * t], colliders),
        false,
        `${zone.id} path blocked ${(t * 100).toFixed(0)}% of the way`,
      )
    }
  }
})

test('every doorway stands against its structure, not in open air', () => {
  for (const zone of zones) {
    const { doorZ } = STRUCTURES[zone.structure]
    const behind = toWorld(zone.id, [0, doorZ - PLAYER_RADIUS - 0.8])
    assert.equal(isBlocked(behind, colliders), true, `${zone.id} door can be walked behind`)
  }
})

test('nobody ends up inside a structure or off the edge of the hub', () => {
  // Walk at a sprint from many start points straight at every collider and far
  // beyond it, the way a visitor holding W would.
  const step = 0.65
  const starts = [SPAWN, [30, 30], [-30, 30], [30, -30], [-30, -30], [0, -15], [15, 0], [0, 15], [-15, 0]]
  for (const collider of colliders) {
    for (const start of starts) {
      let position = start
      assert.equal(isBlocked(position, colliders), false, `start ${start} is blocked`)
      const heading = Math.atan2(collider.x - start[0], collider.z - start[1])
      for (let i = 0; i < 400; i++) {
        const wanted = [position[0] + Math.sin(heading) * step, position[1] + Math.cos(heading) * step]
        position = resolvePosition(wanted, colliders, position)
        assert.equal(isBlocked(position, colliders), false, `walked into a collider near ${position}`)
      }
    }
  }
  const [x, z] = resolvePosition([500, -500], [])
  assert.ok(near(Math.hypot(x, z), HUB_RADIUS))
})

test('each zone shows exactly its own artworks, the walkable one nearest the door', () => {
  let total = 0
  for (const zone of zones) {
    const shown = zoneArtworks(zone.id, artworks)
    total += shown.length
    assert.ok(shown.every((art) => art.zone === zone.id))
    assert.ok(shown.slice(1).every((art) => !art.walkable), `${zone.id}: walkable artwork is not first`)
  }
  assert.equal(total, artworks.length)
})

test('removing an artwork from the data removes its panel', () => {
  const without = artworks.filter((art) => art.id !== 'mona-lisa')
  assert.equal(zoneArtworks('west', without).length, zoneArtworks('west', artworks).length - 1)
  assert.ok(!zoneArtworks('west', without).some((art) => art.id === 'mona-lisa'))
  assert.equal(zoneColliders(zones.find((z) => z.id === 'west'), 3).length + 1, zoneColliders(zones.find((z) => z.id === 'west'), 4).length)
})

test('panels flank the walk without crowding each other or the monument', () => {
  for (const zone of zones) {
    const { doorZ, colliders: structure } = STRUCTURES[zone.structure]
    const placements = panelPlacements(zoneArtworks(zone.id, artworks).length, doorZ)
    for (const [i, a] of placements.entries()) {
      assert.ok(Math.abs(a.x) - PANEL.colliderRadius - PLAYER_RADIUS > 1.5, `${zone.id} panel ${i} narrows the walk`)
      assert.ok(Math.sign(a.rotationY) === -Math.sign(a.x), `${zone.id} panel ${i} faces away from the walk`)
      assert.ok(Math.hypot(...toWorld(zone.id, [a.x, a.z])) > 12, `${zone.id} panel ${i} stands on the compass rose`)
      for (const b of placements.slice(i + 1)) {
        assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > PANEL.maxWidth + 1, `${zone.id} panels overlap`)
      }
      for (const c of structure) {
        const reach = c.radius ?? Math.hypot(c.halfX, c.halfZ)
        assert.ok(Math.hypot(a.x - c.x, a.z - c.z) > reach + 1.2, `${zone.id} panel ${i} is too close to the monument`)
      }
    }
  }
})

test('the glow color comes from the artwork, and is its most vivid tone', () => {
  for (const art of artworks) {
    const accent = pickAccent(art.palette)
    assert.ok(art.palette.includes(accent), art.id)
    assert.ok(lightness(accent) >= 0.25, `${art.id}: ${accent} is too dark to glow`)
  }
  const byId = Object.fromEntries(artworks.map((art) => [art.id, pickAccent(art.palette)]))
  assert.equal(byId['starry-night'], '#B09D30')
  assert.equal(byId['exekias-amphora'], '#DA7817')
  assert.equal(byId['padmapani'], '#8B3E29')
})
