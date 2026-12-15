import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  HUB_RADIUS,
  PLAYER_RADIUS,
  SPAWN,
  STRUCTURES,
  ZONE_DISTANCE,
  isBlocked,
  resolvePosition,
  toWorld,
  zoneColliders,
  zonePlacement,
} from '../src/hub/layout.js'

const zones = JSON.parse(readFileSync(new URL('../src/assets/data/zones.json', import.meta.url), 'utf8'))
const colliders = zones.flatMap(zoneColliders)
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
  const starts = [SPAWN, [30, 30], [-30, 30], [30, -30], [-30, -30], [0, -20], [20, 0], [0, 20], [-20, 0]]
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
