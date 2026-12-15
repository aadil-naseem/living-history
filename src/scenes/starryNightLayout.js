// Where everything in the Starry Night world sits. Pure data and math, no
// three.js, so the tests can check it. The visitor arrives looking along -Z,
// with the cypress to the left and the village ahead, as in the painting.
import { box, circle } from '../lib/collision.js'

export const SPAWN = { position: [0, 26], yaw: 0 }
// The way back to the hub stands behind the arrival point, facing the village.
export const EXIT = { position: [0, 36], rotationY: Math.PI }
export const LIMIT = 56

export const CYPRESS = { position: [-9, 9], radius: 3.6 }

// Rolling ground with a low mound under the cypress.
export function groundHeight(x, z) {
  const mound = 2.4 * Math.exp(-((x - CYPRESS.position[0]) ** 2 + (z - CYPRESS.position[1]) ** 2) / 170)
  return 1.5 * Math.sin(x * 0.045) * Math.cos(z * 0.05) + 0.8 * Math.sin(x * 0.11 + z * 0.07) + mound
}

// [x, z, width, depth, wall height, ridge runs along x]
export const HOUSES = [
  [-12, -14, 5, 4, 3.2, true],
  [-5, -10, 4.5, 4, 3, false],
  [2, -12, 5, 4.5, 3.4, true],
  [14, -10, 6, 4.5, 3.2, true],
  [22, -13, 5, 5, 3.6, false],
  [30, -9, 5.5, 4, 3, true],
  [39, -14, 4.5, 4, 3, true],
  [-9, -24, 5, 4.5, 3.4, false],
  [-1, -22, 4.5, 4, 3, true],
  [16, -22, 5.5, 4.5, 3.6, true],
  [24, -24, 5, 4, 3.2, false],
  [33, -21, 5, 4.5, 3.4, true],
  [-4, -34, 5.5, 4.5, 3.2, true],
  [5, -37, 5, 4, 3.4, false],
  [14, -34, 5, 4.5, 3, true],
  [23, -36, 5.5, 4, 3.4, true],
  [32, -33, 5, 4.5, 3.2, false],
].map(([x, z, width, depth, height, ridgeAlongX]) => ({ x, z, width, depth, height, ridgeAlongX }))

// The church: a nave with a tower and tall spire at its front (+Z) end.
export const CHURCH = { x: 7, z: -26, width: 5, depth: 9, height: 5, tower: 3, towerHeight: 8, spire: 13 }

export const TEXTURES = ['sky', 'ground', 'hills', 'cypress'].map((name) => `starry-night/${name}.jpg`)

// The cinematic flight: up the cypress into the great spiral, over the village
// to the church spire, out toward the moon, and back down to where it began.
export const FLIGHT = {
  duration: 44,
  keys: [
    { at: [0, 3.2, 26], look: [3, 16, -30] },
    { at: [-2, 7, 17], look: [-9, 24, 9] },
    { at: [1, 17, 6], look: [8, 60, -70] },
    { at: [8, 14, -10], look: [7, 16, -21] },
    { at: [19, 10, -24], look: [80, 62, -6] },
    { at: [12, 7, -40], look: [7, 12, -21] },
    { at: [-7, 6, -22], look: [-9, 16, 9] },
    { at: [-1, 5.6, 13], look: [0, 40, -80] },
  ],
}

export const COLLIDERS = [
  circle(...CYPRESS.position, CYPRESS.radius),
  ...HOUSES.map((house) => box(house.x, house.z, house.width / 2, house.depth / 2)),
  box(CHURCH.x, CHURCH.z, CHURCH.width / 2, CHURCH.depth / 2),
  box(CHURCH.x, CHURCH.z + CHURCH.depth / 2 + CHURCH.tower / 2, CHURCH.tower / 2, CHURCH.tower / 2),
]
