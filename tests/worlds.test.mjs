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
