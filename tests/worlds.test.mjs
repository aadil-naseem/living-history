import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { PLAYER_RADIUS, PORTAL, isBlocked, resolvePosition } from '../src/lib/collision.js'
import * as ajanta from '../src/scenes/ajantaLayout.js'
import * as starry from '../src/scenes/starryNightLayout.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const artworks = JSON.parse(read('../src/assets/data/artworks.json'))

const WORLDS = { 'starry-night': starry, padmapani: ajanta }

test('every built world belongs to an artwork marked walkable', () => {
  const registered = [...read('../src/scenes/index.js').matchAll(/^\s+'?([a-z-]+)'?: [A-Z]\w+,$/gm)].map((m) => m[1])
  assert.deepEqual(registered.sort(), Object.keys(WORLDS).sort())
  for (const id of registered) {
    assert.equal(artworks.find((art) => art.id === id)?.walkable, true, `${id} is not a walkable artwork`)
  }
})

for (const [id, world] of Object.entries(WORLDS)) {
  const { SPAWN, EXIT, COLLIDERS, LIMIT } = world
  const blocked = (point) => isBlocked(point, COLLIDERS, LIMIT)

  test(`${id}: the visitor arrives in the open, clear of the way out`, () => {
    assert.equal(blocked(SPAWN.position), false)
    const toExit = Math.hypot(SPAWN.position[0] - EXIT.position[0], SPAWN.position[1] - EXIT.position[1])
    assert.ok(toExit > PORTAL.reach + 2, 'arriving would trigger the exit at once')
  })

  test(`${id}: the way back to the hub can be walked to in a straight line`, () => {
    const [sx, sz] = SPAWN.position
    const [ex, ez] = EXIT.position
    for (let t = 0; t <= 1; t += 0.01) {
      assert.equal(blocked([sx + (ex - sx) * t, sz + (ez - sz) * t]), false, `blocked ${Math.round(t * 100)}% of the way`)
    }
    assert.ok(Math.hypot(ex, ez) + PLAYER_RADIUS < LIMIT, 'the exit is beyond the edge of the world')
  })

  test(`${id}: nobody ends up inside a wall or beyond the edge`, () => {
    const step = 0.65
    for (const collider of COLLIDERS) {
      let position = SPAWN.position
      const heading = Math.atan2(collider.x - position[0], collider.z - position[1])
      for (let i = 0; i < 300; i++) {
        const wanted = [position[0] + Math.sin(heading) * step, position[1] + Math.cos(heading) * step]
        position = resolvePosition(wanted, COLLIDERS, position, LIMIT)
        assert.equal(blocked(position), false, `walked into a collider near ${position}`)
      }
    }
  })
}

for (const [id, world] of Object.entries(WORLDS)) {
  test(`${id}: the cinematic flight starts where the visitor arrives and stays inside the world`, () => {
    const { FLIGHT, SPAWN, LIMIT } = world
    assert.ok(FLIGHT.duration >= 30 && FLIGHT.duration <= 60, 'the flight should run between 30 and 60 seconds')
    assert.ok(FLIGHT.keys.length >= 6)
    const [first, last] = [FLIGHT.keys[0], FLIGHT.keys.at(-1)]
    for (const end of [first, last]) {
      assert.ok(Math.hypot(end.at[0] - SPAWN.position[0], end.at[2] - SPAWN.position[1]) < 20, 'an end is far from the arrival point')
    }
    for (const key of FLIGHT.keys) {
      assert.ok(Math.hypot(key.at[0], key.at[2]) < LIMIT, `flight leaves the world at ${key.at}`)
      const ground = world.groundHeight ? world.groundHeight(key.at[0], key.at[2]) : 0
      assert.ok(key.at[1] > ground + 1.5, `flight dips to the ground at ${key.at}`)
    }
  })
}

test('padmapani: the cinematic flight never passes through a wall, a pillar or the shrine figure', () => {
  const keys = ajanta.FLIGHT.keys
  for (let i = 1; i < keys.length; i++) {
    for (let t = 0; t <= 1; t += 0.02) {
      const x = keys[i - 1].at[0] + (keys[i].at[0] - keys[i - 1].at[0]) * t
      const z = keys[i - 1].at[2] + (keys[i].at[2] - keys[i - 1].at[2]) * t
      assert.equal(isBlocked([x, z], ajanta.COLLIDERS, ajanta.LIMIT), false, `leg ${i} is blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`)
    }
    assert.ok(keys[i].at[1] < ajanta.HALL.height - 0.8, 'the flight rises into the ceiling')
  }
})

test('padmapani: the hall leads straight from the entrance to the shrine, and every painting exists', () => {
  const blocked = (point) => isBlocked(point, ajanta.COLLIDERS, ajanta.LIMIT)
  for (let z = ajanta.SPAWN.position[1]; z > ajanta.HALL.back - 1; z -= 0.1) {
    assert.equal(blocked([0, z]), false, `the centre aisle is blocked at z=${z.toFixed(1)}`)
  }
  assert.equal(blocked(ajanta.SHRINE.statue), true, 'the shrine figure can be walked through')
  assert.equal(ajanta.MURALS[0].id, 'padmapani')
  for (const mural of ajanta.MURALS) {
    read(`../src/assets/textures/ajanta/${mural.id}.jpg`)
    assert.ok(0.55 + mural.height < ajanta.HALL.height, `${mural.id} is taller than the wall`)
  }
  for (const [x, z] of ajanta.LAMPS) assert.ok(Math.abs(x) > 1, `a lamp stands in the aisle at ${x}, ${z}`)
})

test('starry-night: the ground is gentle enough to walk and every building stands on it', () => {
  for (let x = -starry.LIMIT; x <= starry.LIMIT; x += 4) {
    for (let z = -starry.LIMIT; z <= starry.LIMIT; z += 4) {
      const slope = Math.abs(starry.groundHeight(x + 1, z) - starry.groundHeight(x, z))
      assert.ok(slope < 0.45, `steep ground at ${x}, ${z}`)
    }
  }
  for (const house of starry.HOUSES) {
    assert.ok(Math.hypot(house.x, house.z) < starry.LIMIT, 'a house stands outside the world')
  }
})
