import { useEffect, useMemo } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import zones from '../assets/data/zones.json'
import { HUB_RADIUS, ZONE_DISTANCE } from './layout.js'

const GROUND_SIZE = (HUB_RADIUS + 26) * 2
const ROSE_RADIUS = 9
const BASE = '#14120e'
const PARCHMENT = '243, 239, 227'
const INSCRIPTION = 'THE ART HISTORY THE WORLD LOVES  ✦  AND THE ART HISTORY IT FORGOT  ✦  '

// On both canvases north is up and east is right, the same as a map.
const ANGLE = { north: -Math.PI / 2, east: 0, south: Math.PI / 2, west: Math.PI }

function drawGround(canvas) {
  const size = canvas.width
  const ctx = canvas.getContext('2d')
  const centre = size / 2
  const scale = size / GROUND_SIZE
  ctx.fillStyle = BASE
  ctx.fillRect(0, 0, size, size)

  // Each quadrant warms toward the stone of its own zone.
  for (const zone of zones) {
    const tint = ctx.createRadialGradient(centre, centre, 12 * scale, centre, centre, (ZONE_DISTANCE + 22) * scale)
    tint.addColorStop(0, zone.ground + '00')
    tint.addColorStop(1, zone.ground + '59')
    ctx.fillStyle = tint
    ctx.beginPath()
    ctx.moveTo(centre, centre)
    ctx.arc(centre, centre, size, ANGLE[zone.id] - Math.PI / 4, ANGLE[zone.id] + Math.PI / 4)
    ctx.closePath()
    ctx.fill()
  }

  ctx.strokeStyle = `rgba(${PARCHMENT}, 0.05)`
  ctx.lineWidth = 0.22 * scale
  for (let radius = 16; radius < HUB_RADIUS + 20; radius += 8) {
    ctx.beginPath()
    ctx.arc(centre, centre, radius * scale, 0, Math.PI * 2)
    ctx.stroke()
  }

  // A paved walk from the centre to each zone.
  for (const zone of zones) {
    ctx.save()
    ctx.translate(centre, centre)
    ctx.rotate(ANGLE[zone.id])
    const walk = ctx.createLinearGradient(ROSE_RADIUS * scale, 0, (ZONE_DISTANCE - 8) * scale, 0)
    walk.addColorStop(0, `rgba(${PARCHMENT}, 0.02)`)
    walk.addColorStop(0.5, `rgba(${PARCHMENT}, 0.1)`)
    walk.addColorStop(1, `rgba(${PARCHMENT}, 0.02)`)
    ctx.fillStyle = walk
    ctx.fillRect(ROSE_RADIUS * scale, -1.7 * scale, (ZONE_DISTANCE - 8 - ROSE_RADIUS) * scale, 3.4 * scale)
    ctx.restore()
  }

  // Fade to the fog colour at the rim so the edge of the ground is never seen.
  const rim = ctx.createRadialGradient(centre, centre, HUB_RADIUS * scale, centre, centre, size / 2)
  rim.addColorStop(0, '#0b0a0800')
  rim.addColorStop(1, '#0b0a08ff')
  ctx.fillStyle = rim
  ctx.fillRect(0, 0, size, size)
}

function drawRose(canvas) {
  const size = canvas.width
  const ctx = canvas.getContext('2d')
  const centre = size / 2
  const unit = size / 2 / ROSE_RADIUS
  ctx.clearRect(0, 0, size, size)
  ctx.translate(centre, centre)

  const disc = ctx.createRadialGradient(0, 0, 0, 0, 0, ROSE_RADIUS * unit)
  disc.addColorStop(0, '#221d16')
  disc.addColorStop(0.82, '#191510')
  disc.addColorStop(1, '#19151000')
  ctx.fillStyle = disc
  ctx.beginPath()
  ctx.arc(0, 0, ROSE_RADIUS * unit, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = `rgba(${PARCHMENT}, 0.34)`
  ctx.lineWidth = 0.05 * unit
  for (const radius of [6.2, 6.5, 8.3]) {
    ctx.beginPath()
    ctx.arc(0, 0, radius * unit, 0, Math.PI * 2)
    ctx.stroke()
  }
  for (let tick = 0; tick < 72; tick++) {
    const long = tick % 9 === 0
    ctx.save()
    ctx.rotate((tick / 72) * Math.PI * 2)
    ctx.beginPath()
    ctx.moveTo(0, -6.5 * unit)
    ctx.lineTo(0, -(long ? 7.1 : 6.75) * unit)
    ctx.stroke()
    ctx.restore()
  }

  // Sixteen-point star: long cardinal points, shorter ones between.
  const point = (angle, length, width, light) => {
    ctx.save()
    ctx.rotate(angle)
    for (const side of [-1, 1]) {
      ctx.fillStyle = `rgba(${PARCHMENT}, ${side * light > 0 ? 0.3 : 0.09})`
      ctx.beginPath()
      ctx.moveTo(0, -length * unit)
      ctx.lineTo(side * width * unit, -width * unit)
      ctx.lineTo(0, 0)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
  for (let i = 0; i < 8; i++) point(((i + 0.5) / 8) * Math.PI * 2, 3.1, 0.42, 1)
  for (let i = 0; i < 4; i++) point(((i + 0.5) / 4) * Math.PI * 2, 4.4, 0.62, -1)
  for (let i = 0; i < 4; i++) point((i / 4) * Math.PI * 2, 5.9, 0.82, 1)

  // Why this place exists, set into the floor around the rose. Each letter is
  // given the same share of the circle, which spaces them like engraved capitals.
  const inscription = INSCRIPTION.repeat(3)
  ctx.fillStyle = `rgba(${PARCHMENT}, 0.5)`
  ctx.font = `500 ${0.33 * unit}px "Inter Variable", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < inscription.length; i++) {
    ctx.save()
    ctx.rotate((i / inscription.length) * Math.PI * 2)
    ctx.fillText(inscription[i], 0, -8.68 * unit)
    ctx.restore()
  }

  ctx.fillStyle = `rgba(${PARCHMENT}, 0.78)`
  ctx.font = `900 ${1.25 * unit}px "Playfair Display", serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const zone of zones) {
    ctx.save()
    ctx.rotate(ANGLE[zone.id] + Math.PI / 2)
    ctx.fillText(zone.direction, 0, -7.4 * unit)
    ctx.restore()
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

function useCanvasTexture(size, draw) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    draw(canvas)
    const made = new CanvasTexture(canvas)
    made.colorSpace = SRGBColorSpace
    made.anisotropy = 8
    return made
  }, [size, draw])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

export default function Ground() {
  const ground = useCanvasTexture(2048, drawGround)
  const rose = useCanvasTexture(2048, drawRose)

  // The rose is lettered in the site's own faces, so redraw once they have loaded.
  useEffect(() => {
    let cancelled = false
    Promise.all([
      document.fonts.load('900 64px "Playfair Display"'),
      document.fonts.load('500 24px "Inter Variable"'),
    ]).then(() => {
      if (cancelled) return
      drawRose(rose.image)
      rose.needsUpdate = true
    })
    return () => {
      cancelled = true
    }
  }, [rose])

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[GROUND_SIZE, GROUND_SIZE]} />
        <meshStandardMaterial map={ground} roughness={1} metalness={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
        <circleGeometry args={[ROSE_RADIUS, 64]} />
        <meshStandardMaterial map={rose} transparent roughness={1} metalness={0} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  )
}
