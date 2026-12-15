import { Html, useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import { AdditiveBlending, DoubleSide, SRGBColorSpace } from 'three'
import { PORTAL } from '../lib/collision.js'
import { getGlowTexture } from '../lib/glowTexture.js'

const GILT = '#c79f5f'
const FRAME = 0.14

// The far side of the doorway: the artwork itself, cropped to the opening and
// drifting slowly across it. Its colors are its own; only the frame is gilt.
function Glimpse({ url }) {
  const source = useTexture(url)
  const { texture, travel, axis } = useMemo(() => {
    const view = source.clone()
    view.colorSpace = SRGBColorSpace
    view.needsUpdate = true
    const image = source.image.width / source.image.height
    const opening = PORTAL.width / PORTAL.height
    if (image > opening) {
      view.repeat.set(opening / image, 1)
      return { texture: view, travel: 1 - opening / image, axis: 'x' }
    }
    view.repeat.set(1, image / opening)
    return { texture: view, travel: 1 - image / opening, axis: 'y' }
  }, [source])
  const material = useRef()
  useFrame(({ clock }) => {
    material.current.map.offset[axis] = travel * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 0.12))
  })
  return (
    <mesh position-y={PORTAL.height / 2}>
      <planeGeometry args={[PORTAL.width, PORTAL.height]} />
      <meshBasicMaterial ref={material} map={texture} toneMapped={false} side={DoubleSide} />
    </mesh>
  )
}

// With no artwork to show (the way back to the hub), a slow gilt shimmer.
function Shimmer() {
  const veil = useRef()
  useFrame(({ clock }) => {
    veil.current.opacity = 0.34 + 0.1 * Math.sin(clock.elapsedTime * 1.1)
  })
  return (
    <mesh position-y={PORTAL.height / 2}>
      <planeGeometry args={[PORTAL.width, PORTAL.height]} />
      <meshBasicMaterial
        ref={veil}
        map={getGlowTexture()}
        color={GILT}
        transparent
        opacity={0.34}
        blending={AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
        side={DoubleSide}
      />
    </mesh>
  )
}

// A doorway a visitor can walk through. Gilt Gold marks it as enterable
// (03_DESIGN.md §3). `lit` adds the glow, beam and light used in the hub; the
// walkable worlds leave it off so the gold never tints the artwork's world.
export default function Portal({ position, rotationY = 0, imageUrl, kicker, title, labelLayer, lit = false }) {
  const halo = useRef()
  useFrame(({ clock }) => {
    if (halo.current) halo.current.opacity = 0.5 + 0.14 * Math.sin(clock.elapsedTime * 0.8)
  })
  const bars = [
    [0, PORTAL.height + FRAME / 2, PORTAL.width + FRAME * 2, FRAME],
    [-(PORTAL.width + FRAME) / 2, PORTAL.height / 2, FRAME, PORTAL.height],
    [(PORTAL.width + FRAME) / 2, PORTAL.height / 2, FRAME, PORTAL.height],
  ]
  return (
    <group position={position} rotation-y={rotationY}>
      {imageUrl ? (
        <Suspense fallback={null}>
          <Glimpse url={imageUrl} />
        </Suspense>
      ) : (
        <Shimmer />
      )}
      {bars.map(([x, y, w, h]) => (
        <mesh key={`${x}:${y}`} position={[x, y, 0]}>
          <boxGeometry args={[w, h, 0.16]} />
          <meshBasicMaterial color={GILT} toneMapped={false} />
        </mesh>
      ))}
      {lit && (
        <>
          <mesh position={[0, PORTAL.height / 2, -0.05]}>
            <planeGeometry args={[PORTAL.width + 3.4, PORTAL.height + 3.4]} />
            <meshBasicMaterial
              ref={halo}
              map={getGlowTexture()}
              color={GILT}
              transparent
              opacity={0.5}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          {/* A shaft of light rising from the doorway (§6, god-ray motif). */}
          <mesh position={[0, PORTAL.height + 7, 0.02]} scale={[1, 4.2, 1]}>
            <planeGeometry args={[PORTAL.width * 1.5, 4]} />
            <meshBasicMaterial
              map={getGlowTexture()}
              color={GILT}
              transparent
              opacity={0.16}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
              side={DoubleSide}
            />
          </mesh>
          <pointLight position={[0, 2.6, 2.4]} color={GILT} intensity={36} distance={16} decay={2} />
        </>
      )}
      <Html
        portal={labelLayer}
        position={[0, PORTAL.height + 0.9, 0]}
        center
        distanceFactor={17}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="flex w-max flex-col items-center gap-1 rounded-sm bg-void/80 px-5 py-2.5 text-center select-none">
          <span className="font-sans text-[13px] tracking-[0.35em] text-gilt">[ {kicker} ]</span>
          <span className="font-display text-[19px] font-bold tracking-[0.06em] text-parchment">{title}</span>
        </div>
      </Html>
    </group>
  )
}
