import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { AdditiveBlending, CanvasTexture, SRGBColorSpace } from 'three'
import { imageUrl } from '../assets/images.js'
import { PANEL } from './layout.js'
import { pickAccent } from './palette.js'

const STELE_DEPTH = 0.2
const MARGIN = 0.18
const HOVER_SCALE = 1.03
const EASE = 7

// A soft-edged rectangle, shared by every panel, tinted per artwork.
let glowTexture
function getGlowTexture() {
  if (glowTexture) return glowTexture
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.filter = 'blur(22px)'
  ctx.fillStyle = '#fff'
  ctx.fillRect(48, 48, 160, 160)
  glowTexture = new CanvasTexture(canvas)
  return glowTexture
}

export default function Panel({ art, placement, active, onHover }) {
  const texture = useTexture(imageUrl(art.imagePath), (loaded) => {
    loaded.colorSpace = SRGBColorSpace
    loaded.anisotropy = 8
  })
  const { width, height } = useMemo(() => {
    const aspect = texture.image.width / texture.image.height
    const h = Math.min(PANEL.maxHeight, PANEL.maxWidth / aspect)
    return { width: h * aspect, height: h }
  }, [texture])
  const accent = useMemo(() => pickAccent(art.palette), [art.palette])
  const face = useRef()
  const glow = useRef()

  // Ease the lift and the glow in and out; a hover is never an instant snap.
  useFrame((_, delta) => {
    const k = 1 - Math.exp(-EASE * Math.min(delta, 0.05))
    const scale = face.current.scale.x + ((active ? HOVER_SCALE : 1) - face.current.scale.x) * k
    face.current.scale.setScalar(scale)
    glow.current.opacity += ((active ? 0.85 : 0) - glow.current.opacity) * k
  })

  const steleHeight = PANEL.base + height + MARGIN
  return (
    <group position={[placement.x, 0, placement.z]} rotation-y={placement.rotationY}>
      <mesh position-y={steleHeight / 2}>
        <boxGeometry args={[width + MARGIN * 2, steleHeight, STELE_DEPTH]} />
        <meshStandardMaterial color="#1d2b2e" roughness={0.85} />
      </mesh>
      <group ref={face} position={[0, PANEL.base + height / 2, STELE_DEPTH / 2]}>
        {/* The artwork's own palette lights its surround; the image is never tinted. */}
        <mesh position-z={0.004}>
          <planeGeometry args={[width + 1.5, height + 1.5]} />
          <meshBasicMaterial
            ref={glow}
            map={getGlowTexture()}
            color={accent}
            transparent
            opacity={0}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh
          position-z={0.012}
          onPointerOver={(event) => {
            event.stopPropagation()
            onHover(art.id)
          }}
          onPointerOut={() => onHover(null)}
        >
          <planeGeometry args={[width, height]} />
          {/* Unlit and not tone-mapped, so the colors are the artwork's real ones. */}
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
