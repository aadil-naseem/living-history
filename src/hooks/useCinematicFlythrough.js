import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { CatmullRomCurve3, Vector3 } from 'three'

// Flies the camera along a scripted path with no input (Brief §8.4).
// `path` is { duration, keys: [{ at: [x, y, z], look: [x, y, z] }, ...] }: the
// camera passes through each `at` in turn while turning toward each `look`.
// The same path always plays the same way. `onEnd` fires once when it finishes.
export function useCinematicFlythrough({ path, active, onEnd }) {
  const curves = useMemo(() => {
    if (!path) return null
    const through = (pick) => new CatmullRomCurve3(path.keys.map((key) => new Vector3(...pick(key))), false, 'centripetal')
    return { position: through((key) => key.at), look: through((key) => key.look), duration: path.duration }
  }, [path])
  const elapsed = useRef(0)
  const finished = useRef(false)
  const target = useRef(new Vector3())

  useEffect(() => {
    elapsed.current = 0
    finished.current = false
  }, [active, curves])

  useFrame(({ camera }, delta) => {
    if (!active || !curves || finished.current) return
    elapsed.current += Math.min(delta, 0.1)
    const raw = Math.min(1, elapsed.current / curves.duration)
    // Ease in and out over the whole flight, so it never starts or stops abruptly.
    const t = raw * raw * (3 - 2 * raw)
    curves.position.getPoint(t, camera.position)
    camera.lookAt(curves.look.getPoint(t, target.current))
    if (raw >= 1) {
      finished.current = true
      onEnd?.()
    }
  })
}
