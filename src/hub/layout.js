// Where everything in the hub sits. Pure data and math, no three.js, so the
// tests can check it. World axes: north is -Z, east is +X, south is +Z.

export const EYE_HEIGHT = 1.7
export const PLAYER_RADIUS = 0.6
export const HUB_RADIUS = 74
export const ZONE_DISTANCE = 46
export const SPAWN = [0, 7]

const DIRECTIONS = {
  north: [0, -1],
  east: [1, 0],
  south: [0, 1],
  west: [-1, 0],
}

const circle = (x, z, radius) => ({ x, z, radius })
const box = (x, z, halfX, halfZ) => ({ x, z, halfX, halfZ })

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

function pushOut(x, z, collider) {
  const dx = x - collider.x
  const dz = z - collider.z
  if (collider.radius !== undefined) {
    const min = collider.radius + PLAYER_RADIUS
    const distance = Math.hypot(dx, dz)
    if (distance >= min) return null
    if (distance < 1e-6) return [collider.x + min, z]
    return [collider.x + (dx * min) / distance, collider.z + (dz * min) / distance]
  }
  const overlapX = collider.halfX + PLAYER_RADIUS - Math.abs(dx)
  const overlapZ = collider.halfZ + PLAYER_RADIUS - Math.abs(dz)
  if (overlapX <= 0 || overlapZ <= 0) return null
  return overlapX < overlapZ ? [x + Math.sign(dx || 1) * overlapX, z] : [x, z + Math.sign(dz || 1) * overlapZ]
}

export function isBlocked([x, z], colliders) {
  return Math.hypot(x, z) > HUB_RADIUS + 1e-6 || colliders.some((collider) => pushOut(x, z, collider) !== null)
}

// Where a visitor standing at `current` ends up when they try to step to
// `wanted`: slid along whatever they walked into, never inside a collider or
// beyond the edge of the hub.
export function resolvePosition(wanted, colliders, current = wanted) {
  let [x, z] = wanted
  // A few passes, because being pushed out of one collider can push into its neighbour.
  for (let pass = 0; pass < 4; pass++) {
    for (const collider of colliders) {
      const moved = pushOut(x, z, collider)
      if (moved) [x, z] = moved
    }
  }
  const fromCentre = Math.hypot(x, z)
  if (fromCentre > HUB_RADIUS) {
    x *= HUB_RADIUS / fromCentre
    z *= HUB_RADIUS / fromCentre
  }
  // In a corner between two colliders the pushes can cancel out. Stay put then.
  return isBlocked([x, z], colliders) ? current : [x, z]
}
