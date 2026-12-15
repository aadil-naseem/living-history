import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, CanvasTexture, Color, DoubleSide, RepeatWrapping, SRGBColorSpace } from 'three'
import { textureUrl } from '../assets/images.js'
import Portal from '../hub/Portal.jsx'
import { useVisitor } from '../hooks/useVisitor.js'
import { PORTAL } from '../lib/collision.js'
import * as world from './ajantaLayout.js'

const { EXIT, HALL, LAMPS, MURALS, PILLARS, PILLAR_HALF, SHRINE } = world

const EYE_HEIGHT = 1.7

// The cave's own colors, taken from photographs of Ajanta (03_DESIGN.md §4.2).
const ROCK = '#6B4226'
const OCHRE = '#B8893F'
const SHADOW = '#3D2817'
const FRESCO = '#8C6A3F'
const SAGE = '#4A5D3A'
const LAMP = '#C9A05C'
const DARK = '#' + new Color(SHADOW).multiplyScalar(0.28).getHexString()

// A fixed sequence of numbers in [0, 1), so textures look the same every run.
function sequence(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function useCanvasTexture(size, draw, repeat) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    draw(canvas.getContext('2d'), size)
    const made = new CanvasTexture(canvas)
    made.colorSpace = SRGBColorSpace
    made.wrapS = made.wrapT = RepeatWrapping
    made.repeat.set(...repeat)
    made.anisotropy = 8
    return made
  }, [size, draw, repeat])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

// Chiselled rock: pale, so each surface tints it with its own color.
function drawRock(ctx, size) {
  const random = sequence(7)
  ctx.fillStyle = '#d9d2c8'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 1400; i++) {
    const shade = 150 + Math.floor(random() * 105)
    ctx.fillStyle = `rgba(${shade}, ${shade - 6}, ${shade - 14}, ${0.1 + random() * 0.2})`
    const w = 4 + random() * 34
    ctx.fillRect(random() * size, random() * size, w, 2 + random() * 9)
  }
  ctx.strokeStyle = 'rgba(70, 50, 36, 0.22)'
  for (let i = 0; i < 46; i++) {
    ctx.lineWidth = 0.6 + random() * 1.4
    ctx.beginPath()
    let x = random() * size
    let y = random() * size
    ctx.moveTo(x, y)
    for (let step = 0; step < 6; step++) {
      x += (random() - 0.5) * 70
      y += (random() - 0.2) * 44
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

// The painted ceiling: a grid of coffers, each holding a lotus medallion.
function drawCeiling(ctx, size) {
  const random = sequence(21)
  const cells = 4
  const cell = size / cells
  ctx.fillStyle = SHADOW
  ctx.fillRect(0, 0, size, size)
  for (let row = 0; row < cells; row++) {
    for (let column = 0; column < cells; column++) {
      const x = column * cell
      const y = row * cell
      const grounds = [FRESCO, ROCK, SAGE, OCHRE]
      ctx.fillStyle = grounds[(row * 3 + column * 5) % 4]
      ctx.fillRect(x + cell * 0.07, y + cell * 0.07, cell * 0.86, cell * 0.86)
      ctx.save()
      ctx.translate(x + cell / 2, y + cell / 2)
      ctx.rotate(random() * Math.PI)
      const petals = 8 + 4 * ((row + column) % 2)
      for (const [radius, color] of [
        [0.36, SHADOW],
        [0.33, LAMP],
        [0.22, ROCK],
        [0.2, '#d8c79f'],
      ]) {
        ctx.fillStyle = color
        ctx.beginPath()
        for (let p = 0; p <= petals * 2; p++) {
          const angle = (p / (petals * 2)) * Math.PI * 2
          const r = cell * radius * (p % 2 ? 0.78 : 1)
          ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
        }
        ctx.fill()
      }
      ctx.fillStyle = SHADOW
      ctx.beginPath()
      ctx.arc(0, 0, cell * 0.07, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }
  // Fifteen centuries of soot and flaking.
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(30, 18, 10, ${random() * 0.26})`
    ctx.fillRect(random() * size, random() * size, 3 + random() * 26, 3 + random() * 18)
  }
}

function drawFlame(ctx, size) {
  const glow = ctx.createRadialGradient(size / 2, size * 0.62, 0, size / 2, size * 0.62, size * 0.48)
  glow.addColorStop(0, 'rgba(255, 255, 255, 1)')
  glow.addColorStop(0.25, 'rgba(255, 255, 255, 0.75)')
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = glow
  ctx.save()
  ctx.translate(size / 2, 0)
  ctx.scale(0.55, 1)
  ctx.translate(-size / 2, 0)
  ctx.fillRect(0, 0, size, size)
  ctx.restore()
}

const ROCK_REPEAT = [3, 2]
const FLOOR_REPEAT = [5, 7]
const CEILING_REPEAT = [5, 7]
const FLAME_REPEAT = [1, 1]

// A flicker that never repeats visibly: three slow sines out of step.
const flicker = (t, phase) =>
  0.86 + 0.08 * Math.sin(t * 9.1 + phase) + 0.04 * Math.sin(t * 15.7 + phase * 2.3) + 0.03 * Math.sin(t * 3.3 + phase)

function Hall({ rock }) {
  const floor = useCanvasTexture(512, drawRock, FLOOR_REPEAT)
  const ceiling = useCanvasTexture(1024, drawCeiling, CEILING_REPEAT)
  const length = HALL.front - HALL.back
  const width = HALL.halfWidth * 2
  const shrineDepth = HALL.back - SHRINE.back
  const sideWidth = HALL.halfWidth - SHRINE.halfWidth
  const walls = [
    // [x, z, size along x, size along z]
    [-HALL.halfWidth - 0.25, 0, 0.5, length + 1],
    [HALL.halfWidth + 0.25, 0, 0.5, length + 1],
    [-(SHRINE.halfWidth + sideWidth / 2), HALL.back - 0.25, sideWidth, 0.5],
    [SHRINE.halfWidth + sideWidth / 2, HALL.back - 0.25, sideWidth, 0.5],
    [-SHRINE.halfWidth - 0.25, HALL.back - shrineDepth / 2, 0.5, shrineDepth],
    [SHRINE.halfWidth + 0.25, HALL.back - shrineDepth / 2, 0.5, shrineDepth],
    [0, SHRINE.back - 0.25, SHRINE.halfWidth * 2 + 1, 0.5],
    [-(PORTAL.width / 2 + (HALL.halfWidth - PORTAL.width / 2) / 2) - 0.1, HALL.front + 0.25, HALL.halfWidth - PORTAL.width / 2, 0.5],
    [PORTAL.width / 2 + (HALL.halfWidth - PORTAL.width / 2) / 2 + 0.1, HALL.front + 0.25, HALL.halfWidth - PORTAL.width / 2, 0.5],
  ]
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, (HALL.front + SHRINE.back) / 2]}>
        <planeGeometry args={[width + 1, HALL.front - SHRINE.back + 1]} />
        <meshStandardMaterial map={floor} color={ROCK} roughness={0.95} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, HALL.height, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial map={ceiling} roughness={1} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, HALL.height - 0.6, HALL.back - shrineDepth / 2]}>
        <planeGeometry args={[SHRINE.halfWidth * 2, shrineDepth]} />
        <meshStandardMaterial map={rock} color={ROCK} roughness={1} />
      </mesh>
      {walls.map(([x, z, sizeX, sizeZ]) => (
        <mesh key={`${x}:${z}`} position={[x, HALL.height / 2, z]}>
          <boxGeometry args={[sizeX, HALL.height, sizeZ]} />
          <meshStandardMaterial map={rock} color={ROCK} roughness={1} />
        </mesh>
      ))}
      {/* Lintels over the shrine opening and the entrance. */}
      <mesh position={[0, HALL.height - 0.3, HALL.back - 0.25]}>
        <boxGeometry args={[SHRINE.halfWidth * 2, 0.6, 0.5]} />
        <meshStandardMaterial map={rock} color={ROCK} roughness={1} />
      </mesh>
      <mesh position={[0, (HALL.height + PORTAL.height) / 2 + 0.1, HALL.front + 0.25]}>
        <boxGeometry args={[PORTAL.width + 0.2, HALL.height - PORTAL.height - 0.2, 0.5]} />
        <meshStandardMaterial map={rock} color={ROCK} roughness={1} />
      </mesh>
      {/* Daylight beyond the entrance, the color of the sunlit cliff outside. */}
      <mesh position={[0, PORTAL.height / 2, HALL.front + 0.6]} rotation-y={Math.PI}>
        <planeGeometry args={[PORTAL.width + 0.4, PORTAL.height + 0.4]} />
        <meshBasicMaterial color={OCHRE} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Pillars({ rock }) {
  const shaft = HALL.height - 1.5
  return PILLARS.map(([x, z]) => (
    <group key={`${x}:${z}`} position={[x, 0, z]}>
      <mesh position-y={0.4}>
        <boxGeometry args={[PILLAR_HALF * 2, 0.8, PILLAR_HALF * 2]} />
        <meshStandardMaterial map={rock} color={FRESCO} roughness={1} />
      </mesh>
      <mesh position-y={0.8 + shaft / 2}>
        <cylinderGeometry args={[0.36, 0.42, shaft, 8]} />
        <meshStandardMaterial map={rock} color={FRESCO} roughness={1} flatShading />
      </mesh>
      {[1.5, shaft + 0.35].map((y) => (
        <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.46, 0.46, 0.22, 8]} />
          <meshStandardMaterial color={OCHRE} roughness={0.9} flatShading />
        </mesh>
      ))}
      <mesh position-y={HALL.height - 0.52}>
        <boxGeometry args={[1.5, 0.3, 0.9]} />
        <meshStandardMaterial map={rock} color={FRESCO} roughness={1} />
      </mesh>
      <mesh position-y={HALL.height - 0.19}>
        <boxGeometry args={[1.9, 0.38, 1.1]} />
        <meshStandardMaterial map={rock} color={FRESCO} roughness={1} />
      </mesh>
    </group>
  ))
}

// The wall paintings. They are lit only by the lamps, so they stay in shadow
// until a light reaches them, the way they were made to be seen.
function Mural({ mural }) {
  const map = useTexture(textureUrl(`ajanta/${mural.id}.jpg`), (texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = 8
  })
  return (
    <group position={[mural.x, 0.55 + mural.height / 2, mural.z]} rotation-y={mural.rotationY}>
      <mesh position-z={-0.015}>
        <planeGeometry args={[mural.width + 0.3, mural.height + 0.3]} />
        <meshStandardMaterial color={SHADOW} roughness={1} />
      </mesh>
      <mesh>
        <planeGeometry args={[mural.width, mural.height]} />
        <meshStandardMaterial map={map} roughness={1} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.035} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Buddha({ rock }) {
  const [x, z] = SHRINE.statue
  const stone = <meshStandardMaterial map={rock} color={OCHRE} roughness={0.85} />
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 2.1, -0.85]}>
        <boxGeometry args={[2.9, 4.2, 0.3]} />
        {stone}
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[3, 0.8, 2]} />
        {stone}
      </mesh>
      <mesh position={[0, 1.15, 0.1]} scale={[1.45, 0.42, 0.95]}>
        <sphereGeometry args={[1, 24, 16]} />
        {stone}
      </mesh>
      <mesh position={[0, 2.15, -0.1]}>
        <cylinderGeometry args={[0.46, 0.7, 1.6, 16]} />
        {stone}
      </mesh>
      <mesh position={[0, 2.85, -0.1]} scale={[1.05, 0.36, 0.52]}>
        <sphereGeometry args={[1, 24, 12]} />
        {stone}
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.78, 2.05, 0.18]} rotation-z={side * 0.42} rotation-x={-0.5}>
          <cylinderGeometry args={[0.17, 0.2, 1.5, 10]} />
          {stone}
        </mesh>
      ))}
      <mesh position={[0, 1.5, 0.62]}>
        <sphereGeometry args={[0.3, 16, 12]} />
        {stone}
      </mesh>
      <mesh position={[0, 3.42, -0.05]} scale={[0.92, 1.06, 0.95]}>
        <sphereGeometry args={[0.44, 24, 18]} />
        {stone}
      </mesh>
      <mesh position={[0, 3.9, -0.08]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        {stone}
      </mesh>
      <mesh position={[0, 3.45, -0.62]}>
        <torusGeometry args={[1.02, 0.07, 10, 48]} />
        <meshStandardMaterial color={LAMP} roughness={0.6} />
      </mesh>
    </group>
  )
}

// Oil lamps, each a flame and the light it throws. One loop flickers them all.
// The last `lit` lamps in the list throw light; the shrine pair comes last.
const SHRINE_LAMPS = 2

function Lamps({ flame, lit }) {
  const lights = useRef([])
  const flames = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    LAMPS.forEach((_, i) => {
      const f = flicker(t, i * 1.9)
      if (lights.current[i]) lights.current[i].intensity = 46 * f
      if (flames.current[i]) flames.current[i].scale.set(0.3, 0.52 * (0.7 + 0.45 * f), 1)
    })
  })
  return LAMPS.map(([x, z], i) => (
    <group key={i} position={[x, 0, z]}>
      <mesh position-y={0.5}>
        <cylinderGeometry args={[0.07, 0.16, 1, 8]} />
        <meshStandardMaterial color={SHADOW} roughness={0.8} />
      </mesh>
      <mesh position-y={1.03}>
        <cylinderGeometry args={[0.2, 0.09, 0.1, 12]} />
        <meshStandardMaterial color={FRESCO} roughness={0.6} />
      </mesh>
      <sprite ref={(node) => (flames.current[i] = node)} position-y={1.3} scale={[0.3, 0.52, 1]}>
        <spriteMaterial map={flame} color={LAMP} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
      </sprite>
      {i >= LAMPS.length - lit && (
        <pointLight ref={(node) => (lights.current[i] = node)} position-y={1.45} color={LAMP} intensity={46} distance={15} decay={2} />
      )}
    </group>
  ))
}

// Dust hanging in the lamplight, drifting slowly.
function Dust({ flame }) {
  const cloud = useRef()
  const positions = useMemo(() => {
    const random = sequence(99)
    const points = new Float32Array(420 * 3)
    for (let i = 0; i < 420; i++) {
      points[i * 3] = (random() - 0.5) * (HALL.halfWidth * 2 - 1)
      points[i * 3 + 1] = 0.3 + random() * (HALL.height - 0.6)
      points[i * 3 + 2] = SHRINE.back + 1 + random() * (HALL.front - SHRINE.back - 2)
    }
    return points
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    cloud.current.position.set(Math.sin(t * 0.05) * 0.5, Math.sin(t * 0.11) * 0.2, Math.cos(t * 0.04) * 0.5)
  })
  return (
    <points ref={cloud}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={flame} color={LAMP} size={0.07} transparent opacity={0.5} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </points>
  )
}

// The shaft of light over the shrine figure (03_DESIGN.md §6).
function ShrineLight() {
  const shaft = useRef()
  const glow = useRef()
  useFrame(({ clock }) => {
    const f = flicker(clock.elapsedTime * 0.4, 4)
    shaft.current.opacity = 0.11 * f
    glow.current.intensity = 80 * f
  })
  const [x, z] = SHRINE.statue
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={2.6}>
        <cylinderGeometry args={[0.35, 1.9, 4.6, 24, 1, true]} />
        <meshBasicMaterial ref={shaft} color={LAMP} transparent opacity={0.11} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} toneMapped={false} />
      </mesh>
      <pointLight ref={glow} position={[0, 4, 1.2]} color={LAMP} intensity={80} distance={14} decay={2} />
    </group>
  )
}

function Visitor(props) {
  const camera = useVisitor({ world, eyeHeight: EYE_HEIGHT, ...props })
  const lamp = useRef()
  useFrame(({ clock }) => {
    // The lamp the visitor carries: whatever they walk up to comes out of the dark.
    lamp.current.position.set(camera.position.x, camera.position.y - 0.25, camera.position.z)
    lamp.current.intensity = 58 * flicker(clock.elapsedTime, 0.7)
  })
  return <pointLight ref={lamp} color={LAMP} intensity={58} distance={16} decay={2} />
}

// `quality` is "low" or "high"; `cinematic` hands the camera to the scripted flight.
export default function AjantaCave({ quality, cinematic, onCinematicEnd, onLeave, labelLayer }) {
  const rock = useCanvasTexture(512, drawRock, ROCK_REPEAT)
  const flame = useCanvasTexture(128, drawFlame, FLAME_REPEAT)
  const low = quality === 'low'
  return (
    <>
      <color attach="background" args={[DARK]} />
      <fog attach="fog" args={[DARK, 7, 38]} />
      {/* On Low the aisle lamps keep their flames but throw no light, so the fill is raised a little. */}
      <ambientLight color={OCHRE} intensity={low ? 0.75 : 0.42} />
      {/* Daylight falling a little way in from the entrance. */}
      <pointLight position={[0, 3.2, HALL.front - 1.5]} color={OCHRE} intensity={95} distance={18} decay={2} />
      <Hall rock={rock} />
      <Pillars rock={rock} />
      {MURALS.map((mural) => (
        <Mural key={mural.id} mural={mural} />
      ))}
      <Buddha rock={rock} />
      <ShrineLight />
      <Lamps flame={flame} lit={low ? SHRINE_LAMPS : LAMPS.length} />
      {!low && <Dust flame={flame} />}
      <Portal
        position={[EXIT.position[0], 0, EXIT.position[1]]}
        rotationY={EXIT.rotationY}
        kicker="exit"
        title="Back to the hub"
        labelLayer={labelLayer}
      />
      <Visitor cinematic={cinematic} onCinematicEnd={onCinematicEnd} onLeave={onLeave} />
    </>
  )
}
