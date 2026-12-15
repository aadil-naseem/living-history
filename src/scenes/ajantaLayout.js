// Where everything in the Ajanta Cave 1 world sits. Pure data and math, no
// three.js, so the tests can check it. The hall runs along Z: the entrance is
// at +Z behind the arriving visitor, the shrine at -Z ahead of them.
import { box, circle } from '../lib/collision.js'

export const HALL = { halfWidth: 10, front: 13, back: -13, height: 5.4 }
export const SHRINE = { halfWidth: 2, back: -18.5, statue: [0, -16.6] }

export const SPAWN = { position: [0, 8.4], yaw: 0 }
// The way back to the hub stands in the entrance doorway, facing into the hall.
export const EXIT = { position: [0, 12.3], rotationY: Math.PI }
export const LIMIT = 30

// A colonnade around the central floor, with a gap in the front and back rows
// that lines up the entrance, the visitor and the shrine.
const SIDE_ROWS = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]
export const PILLARS = [
  ...SIDE_ROWS.flatMap((z) => [
    [-5.4, z],
    [5.4, z],
  ]),
  [-1.9, -7.5],
  [1.9, -7.5],
  [-1.9, 7.5],
  [1.9, 7.5],
]
export const PILLAR_HALF = 0.5

// Oil lamps on stands: four along the side aisles, two flanking the shrine.
export const LAMPS = [
  [-8.2, -6.5],
  [8.2, -6.5],
  [-8.2, 3.5],
  [8.2, 3.5],
  [-1.45, -14.2],
  [1.45, -14.2],
]

// The wall paintings: [texture, centre x, centre z, width, height, facing].
// `facing` is the rotation that turns the painting toward the hall.
export const MURALS = [
  { id: 'padmapani', x: -6, z: HALL.back + 0.04, width: 3.76, height: 4.4, rotationY: 0 },
  { id: 'mural-pavilions', x: 6, z: HALL.back + 0.04, width: 5.3, height: 4.02, rotationY: 0 },
  { id: 'mural-palace', x: -HALL.halfWidth + 0.04, z: -1.5, width: 6.9, height: 4.6, rotationY: Math.PI / 2 },
  { id: 'mural-doorway', x: HALL.halfWidth - 0.04, z: -1.5, width: 5.9, height: 4.58, rotationY: -Math.PI / 2 },
]

const wall = 0.5
export const COLLIDERS = [
  box(-HALL.halfWidth - wall, 0, wall, 14),
  box(HALL.halfWidth + wall, 0, wall, 14),
  box(0, HALL.front + wall, HALL.halfWidth + 1, wall),
  box(-6, HALL.back - wall, 4, wall),
  box(6, HALL.back - wall, 4, wall),
  box(-SHRINE.halfWidth - wall, -16, wall, 3),
  box(SHRINE.halfWidth + wall, -16, wall, 3),
  box(0, SHRINE.back - wall, SHRINE.halfWidth + 1, wall),
  circle(...SHRINE.statue, 1.5),
  ...PILLARS.map(([x, z]) => box(x, z, PILLAR_HALF, PILLAR_HALF)),
  ...LAMPS.map(([x, z]) => circle(x, z, 0.25)),
]
