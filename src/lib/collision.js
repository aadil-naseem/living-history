// Walking collisions shared by the hub and the walkable worlds. Pure math, no
// three.js. A collider is a circle { x, z, radius } or an axis-aligned box
// { x, z, halfX, halfZ }; `limit` is how far from the origin a visitor may go.

export const PLAYER_RADIUS = 0.6

// A doorway between scenes: its opening, and how close a visitor must come to
// its centre to pass through.
export const PORTAL = { width: 3.2, height: 4.6, reach: 1.6 }

export const circle = (x, z, radius) => ({ x, z, radius })
export const box = (x, z, halfX, halfZ) => ({ x, z, halfX, halfZ })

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

export function isBlocked([x, z], colliders, limit) {
  return Math.hypot(x, z) > limit + 1e-6 || colliders.some((collider) => pushOut(x, z, collider) !== null)
}

// Where a visitor standing at `current` ends up when they try to step to
// `wanted`: slid along whatever they walked into, never inside a collider or
// beyond the limit.
export function resolvePosition(wanted, colliders, current, limit) {
  let [x, z] = wanted
  // A few passes, because being pushed out of one collider can push into its neighbour.
  for (let pass = 0; pass < 4; pass++) {
    for (const collider of colliders) {
      const moved = pushOut(x, z, collider)
      if (moved) [x, z] = moved
    }
  }
  const fromCentre = Math.hypot(x, z)
  if (fromCentre > limit) {
    x *= limit / fromCentre
    z *= limit / fromCentre
  }
  // In a corner between two colliders the pushes can cancel out. Stay put then.
  return isBlocked([x, z], colliders, limit) ? current : [x, z]
}

// The camera yaw that looks along the ground direction (x, z).
export const yawToward = (x, z) => Math.atan2(-x, -z)
