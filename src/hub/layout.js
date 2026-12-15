// Where everything in the hub sits. Pure data and math, no three.js, so the
// tests can check it. World axes: north is -Z, east is +X, south is +Z.
import { box, circle, isBlocked as blocked, resolvePosition as resolve, yawToward } from '../lib/collision.js'

export { PLAYER_RADIUS } from '../lib/collision.js'

export const EYE_HEIGHT = 1.7
export const HUB_RADIUS = 74
export const ZONE_DISTANCE = 46
// A visitor lands just north-east of the centre, facing south-west, so the
// two open doorways (west and south) are both in view from the first moment.
export const SPAWN = [9, -9]
export const SPAWN_YAW = yawToward(-1, 1)

const DIRECTIONS = {
  north: [0, -1],
  east: [1, 0],
  south: [0, 1],
  west: [-1, 0],
}

// Each structure is modelled around its own origin with its front on local +Z.
// `doorZ` is where its doorway stands, `height` is its tallest point.
export const STRUCTURES = {
  colosseum: {
    height: 14,
    doorZ: 12.2,
    colliders: [circle(0, 0, 11.8)],
  },
  temple: {
    height: 22,
    doorZ: 9.5,
    colliders: [box(0, -0.75, 8.5, 9.75)],
  },
  pyramid: {
    height: 16,
    doorZ: 10,
    colliders: [
      box(0, -1, 9.2, 9.2),
      box(-4.1, 9.6, 1.6, 1.3),
      box(4.1, 9.6, 1.6, 1.3),
      box(-14.5, -4, 3.6, 3.6),
      circle(-10.5, 14, 0.7),
      circle(10.5, 14, 0.7),
    ],
  },
  villa: {
    height: 13.5,
    doorZ: 3.7,
    colliders: [
      box(0, -1, 9, 4.5),
      box(-12, -1, 1.8, 1.8),
      ...[-8, -5, -2, 2, 5, 8].map((x) => circle(x, 5.8, 0.45)),
      circle(-13.5, 9, 1),
      circle(13.5, 9, 1),
    ],
  },
}

export function zonePlacement(zoneId) {
  const [dx, dz] = DIRECTIONS[zoneId]
  const x = dx * ZONE_DISTANCE
  const z = dz * ZONE_DISTANCE
  // Turn the zone so its local +Z (its front) faces the hub centre.
  return { position: [x, 0, z], rotationY: Math.atan2(-x, -z) }
}

export function toWorld(zoneId, [localX, localZ]) {
  const { position, rotationY } = zonePlacement(zoneId)
  const cos = Math.cos(rotationY)
  const sin = Math.sin(rotationY)
  return [position[0] + localX * cos + localZ * sin, position[2] - localX * sin + localZ * cos]
}

// Zones are turned in quarter turns, so a local box is still axis-aligned in the world.
export function colliderToWorld(zoneId, collider) {
  const [x, z] = toWorld(zoneId, [collider.x, collider.z])
  if (collider.radius !== undefined) return { x, z, radius: collider.radius }
  const { rotationY } = zonePlacement(zoneId)
  const cos = Math.abs(Math.cos(rotationY))
  const sin = Math.abs(Math.sin(rotationY))
  return {
    x,
    z,
    halfX: collider.halfX * cos + collider.halfZ * sin,
    halfZ: collider.halfX * sin + collider.halfZ * cos,
  }
}

export const PANEL = { maxWidth: 4.2, maxHeight: 3.2, base: 0.7, colliderRadius: 1.9 }

// The artworks a zone shows, in a fixed order: the walkable one first, so it
// stands nearest the doorway, then the rest as listed in artworks.json.
export function zoneArtworks(zoneId, artworks) {
  const inZone = artworks.filter((art) => art.zone === zoneId)
  return [...inZone.filter((art) => art.walkable), ...inZone.filter((art) => !art.walkable)]
}

// Panels stand in two rows either side of the walk, turned toward a visitor
// coming up it. Positions are local to the zone.
export function panelPlacements(count, doorZ) {
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1
    const row = Math.floor(i / 2)
    return { x: side * (5.6 + row * 1.1), z: doorZ + 7.5 + row * 6.5, rotationY: -side * 0.62 }
  })
}

export function zoneColliders(zone, panelCount = 0) {
  const { colliders, doorZ } = STRUCTURES[zone.structure]
  const panels = panelPlacements(panelCount, doorZ).map(({ x, z }) => circle(x, z, PANEL.colliderRadius))
  return [...colliders, ...panels].map((collider) => colliderToWorld(zone.id, collider))
}

export function isBlocked(point, colliders) {
  return blocked(point, colliders, HUB_RADIUS)
}

// Where a visitor standing at `current` ends up when they try to step to
// `wanted`. See lib/collision.js.
export function resolvePosition(wanted, colliders, current = wanted) {
  return resolve(wanted, colliders, current, HUB_RADIUS)
}

// The spot a visitor stands on, and the way they face, after stepping back
// out of a zone's doorway: a few paces in front of it, looking at the hub.
export function arrivalAt(zone) {
  const [x, z] = toWorld(zone.id, [0, STRUCTURES[zone.structure].doorZ + 6])
  return { position: [x, z], yaw: yawToward(-x, -z) }
}

// Where a zone's doorway stands in the world.
export function doorAt(zone) {
  return toWorld(zone.id, [0, STRUCTURES[zone.structure].doorZ])
}
