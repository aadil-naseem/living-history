import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { DoubleSide } from 'three'

const EMBER = '#9e2a2b'
const WIDTH = 3.2
const HEIGHT = 4.6
const FRAME = 0.12

// A locked doorway to a world that is not built yet (Brief §8.1). Ember is the
// "not yet" color; nothing a visitor can enter is ever drawn in it.
export default function GhostDoor({ z, labelLayer }) {
  const veil = useRef()
  useFrame(({ clock }) => {
    veil.current.opacity = 0.2 + 0.08 * Math.sin(clock.elapsedTime * 0.9)
  })
  const bars = [
    [0, HEIGHT, WIDTH + FRAME, FRAME],
    [-WIDTH / 2, HEIGHT / 2, FRAME, HEIGHT],
    [WIDTH / 2, HEIGHT / 2, FRAME, HEIGHT],
  ]
  return (
    <group position={[0, 0, z + 0.06]}>
      <mesh position-y={HEIGHT / 2}>
        <planeGeometry args={[WIDTH, HEIGHT]} />
        <meshBasicMaterial ref={veil} color={EMBER} transparent opacity={0.2} side={DoubleSide} depthWrite={false} />
      </mesh>
      {bars.map(([x, y, w, h]) => (
        <mesh key={`${x}:${y}`} position={[x, y, 0.02]}>
          <boxGeometry args={[w, h, 0.06]} />
          <meshBasicMaterial color={EMBER} transparent opacity={0.75} />
        </mesh>
      ))}
      <Html
        portal={labelLayer}
        position={[0, HEIGHT + 0.7, 0]}
        center
        distanceFactor={24}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex w-max flex-col items-center gap-1 text-center select-none">
          <span className="font-sans text-[13px] tracking-[0.35em] text-parchment/85">[ coming soon ]</span>
          <span className="font-sans text-[11px] tracking-[0.25em] text-ash-light uppercase">Full world coming soon</span>
        </div>
      </Html>
    </group>
  )
}
