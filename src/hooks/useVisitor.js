import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useRef } from 'react'
import { PORTAL, isBlocked, resolvePosition } from '../lib/collision.js'
import { useCinematicFlythrough } from './useCinematicFlythrough.js'
import { useFirstPersonMovement } from './useFirstPersonMovement.js'

// The visitor inside a walkable world: arrives at the world's spawn point,
// walks within its colliders, is carried along its flight path while
// `cinematic` is on, and leaves on reaching the exit.
// `world` is a layout module: SPAWN, EXIT, COLLIDERS, LIMIT, FLIGHT and,
// for uneven ground, groundHeight.
export function useVisitor({ world, eyeHeight, pitch = 0, cinematic, onCinematicEnd, onLeave }) {
  const camera = useThree((state) => state.camera)
  const { SPAWN, EXIT, COLLIDERS, LIMIT, FLIGHT, groundHeight } = world

  const toSpawn = useCallback(() => {
    const [x, z] = SPAWN.position
    camera.position.set(x, eyeHeight + (groundHeight ? groundHeight(x, z) : 0), z)
    camera.rotation.set(pitch, SPAWN.yaw, 0, 'YXZ')
  }, [camera, SPAWN, eyeHeight, groundHeight, pitch])
  useEffect(toSpawn, [toSpawn])

  // A flight can end, or be interrupted, somewhere a visitor cannot stand.
  const wasCinematic = useRef(false)
  useEffect(() => {
    if (wasCinematic.current && !cinematic && isBlocked([camera.position.x, camera.position.z], COLLIDERS, LIMIT)) {
      toSpawn()
    }
    wasCinematic.current = cinematic
  }, [cinematic, camera, COLLIDERS, LIMIT, toSpawn])

  const resolve = useCallback((wanted, current) => resolvePosition(wanted, COLLIDERS, current, LIMIT), [COLLIDERS, LIMIT])
  useFirstPersonMovement({ eyeHeight, resolve, groundHeight, enabled: !cinematic })
  useCinematicFlythrough({ path: FLIGHT, active: cinematic, onEnd: onCinematicEnd })

  useFrame(() => {
    const [x, z] = EXIT.position
    if (!cinematic && Math.hypot(camera.position.x - x, camera.position.z - z) < PORTAL.reach) onLeave()
  })
  return camera
}
