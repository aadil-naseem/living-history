import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { Vector3 } from 'three'

const WALK_SPEED = 7
const SPRINT_MULTIPLIER = 1.9
const TURN_SPEED = 1.6
const RESPONSIVENESS = 9
const UP = new Vector3(0, 1, 0)

const MOVE_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
])

// WASD walks and strafes, the mouse looks (pointer lock, handled by the scene).
// The arrow keys also walk and turn, so the world stays explorable on a machine
// where pointer lock is refused. `resolve(wanted, current)` returns the [x, z]
// the visitor is allowed to reach.
// `groundHeight(x, z)` is for worlds whose ground is not flat.
export function useFirstPersonMovement({ eyeHeight, resolve, groundHeight, enabled = true }) {
  const keys = useRef(new Set())
  const velocity = useRef(new Vector3())
  const forward = useRef(new Vector3())
  const right = useRef(new Vector3())
  const target = useRef(new Vector3())

  useEffect(() => {
    const held = keys.current
    const down = (event) => {
      if (!MOVE_KEYS.has(event.code) || event.ctrlKey || event.metaKey || event.altKey) return
      held.add(event.code)
      if (event.code.startsWith('Arrow')) event.preventDefault()
    }
    const up = (event) => held.delete(event.code)
    const clear = () => held.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
      held.clear()
    }
  }, [])

  useFrame(({ camera }, delta) => {
    // While disabled (a cinematic flythrough is driving) the camera is left alone.
    if (!enabled) {
      velocity.current.set(0, 0, 0)
      return
    }
    const dt = Math.min(delta, 0.05)
    const held = keys.current
    const pressed = (code) => (held.has(code) ? 1 : 0)

    const turn = pressed('ArrowLeft') - pressed('ArrowRight')
    if (turn) camera.rotateOnWorldAxis(UP, turn * TURN_SPEED * dt)

    camera.getWorldDirection(forward.current)
    forward.current.y = 0
    forward.current.normalize()
    right.current.crossVectors(forward.current, UP)

    const ahead = Math.max(pressed('KeyW'), pressed('ArrowUp')) - Math.max(pressed('KeyS'), pressed('ArrowDown'))
    const sideways = pressed('KeyD') - pressed('KeyA')
    const speed = WALK_SPEED * (pressed('ShiftLeft') || pressed('ShiftRight') ? SPRINT_MULTIPLIER : 1)

    target.current.set(0, 0, 0).addScaledVector(forward.current, ahead).addScaledVector(right.current, sideways)
    if (target.current.lengthSq() > 0) target.current.normalize().multiplyScalar(speed)

    // Ease toward the wanted velocity so starts and stops are never abrupt.
    velocity.current.lerp(target.current, 1 - Math.exp(-RESPONSIVENESS * dt))

    const current = [camera.position.x, camera.position.z]
    const [x, z] = resolve([current[0] + velocity.current.x * dt, current[1] + velocity.current.z * dt], current)
    camera.position.set(x, eyeHeight + (groundHeight ? groundHeight(x, z) : 0), z)
  })
}
