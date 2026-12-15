import { PointerLockControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Vector3 } from 'three'
import artworks from '../assets/data/artworks.json'
import zones from '../assets/data/zones.json'
import PanelCard from '../components/PanelCard.jsx'
import UIOverlay from '../components/UIOverlay.jsx'
import { useFirstPersonMovement } from '../hooks/useFirstPersonMovement.js'
import Ground from './Ground.jsx'
import {
  EYE_HEIGHT,
  SPAWN,
  STRUCTURES,
  panelPlacements,
  resolvePosition,
  toWorld,
  zoneArtworks,
  zoneColliders,
} from './layout.js'
import { pickAccent } from './palette.js'
import Sky, { ZENITH } from './Sky.jsx'
import Zone from './Zone.jsx'

const GAZE_RANGE = 10
const GAZE_CONE = 0.8

// Everything the hub shows is derived from the two data files, once.
const ZONES = zones.map((zone) => {
  const shown = zoneArtworks(zone.id, artworks)
  const placements = panelPlacements(shown.length, STRUCTURES[zone.structure].doorZ)
  return {
    zone,
    artworks: shown,
    colliders: zoneColliders(zone, shown.length),
    panels: shown.map((art, i) => ({ id: art.id, at: toWorld(zone.id, [placements[i].x, placements[i].z]) })),
  }
})
const COLLIDERS = ZONES.flatMap((entry) => entry.colliders)
const PANELS = ZONES.flatMap((entry) => entry.panels)

function Visitor({ onGaze }) {
  const resolve = useCallback((wanted, current) => resolvePosition(wanted, COLLIDERS, current), [])
  useFirstPersonMovement({ eyeHeight: EYE_HEIGHT, resolve })

  // The panel a visitor is standing near and facing counts as hovered: under
  // pointer lock there is no cursor to hover with.
  const forward = useRef(new Vector3())
  const gazed = useRef(null)
  useFrame(({ camera }) => {
    camera.getWorldDirection(forward.current)
    let best = null
    let bestFacing = GAZE_CONE
    for (const panel of PANELS) {
      const dx = panel.at[0] - camera.position.x
      const dz = panel.at[1] - camera.position.z
      const distance = Math.hypot(dx, dz)
      if (distance > GAZE_RANGE || distance < 1e-3) continue
      const facing = (dx * forward.current.x + dz * forward.current.z) / distance
      if (facing > bestFacing) {
        best = panel.id
        bestFacing = facing
      }
    }
    if (best !== gazed.current) {
      gazed.current = best
      onGaze(best)
    }
  })

  // Lets the browser checks read where the visitor is. Development only.
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.__livingHistory = { camera }
    return () => delete window.__livingHistory
  }, [camera])
  return null
}

export default function Hub() {
  const [looking, setLooking] = useState(false)
  const [lookRefused, setLookRefused] = useState(false)
  const [gazedId, setGazedId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const labelLayer = useRef(null)

  useEffect(() => {
    const refused = () => setLookRefused(true)
    document.addEventListener('pointerlockerror', refused)
    return () => document.removeEventListener('pointerlockerror', refused)
  }, [])

  const activeId = hoveredId ?? gazedId
  const active = useMemo(() => {
    const art = artworks.find((entry) => entry.id === activeId)
    if (!art) return null
    return { art, zone: zones.find((zone) => zone.id === art.zone), accent: pickAccent(art.palette) }
  }, [activeId])

  return (
    <div className="relative h-full w-full overflow-hidden bg-void">
      <div ref={labelLayer} className="pointer-events-none absolute inset-0 z-10 overflow-hidden" />
      <Canvas
        camera={{ position: [SPAWN[0], EYE_HEIGHT, SPAWN[1]], fov: 65, near: 0.1, far: 400 }}
        dpr={[1, 1.75]}
      >
        <color attach="background" args={[ZENITH]} />
        <fog attach="fog" args={['#17120d', 45, 150]} />
        <hemisphereLight args={['#4a5560', '#231a11', 1.5]} />
        {/* Nearly overhead, so all four facades, which face inward, are lit alike. */}
        <directionalLight position={[-6, 60, 8]} color="#ffe2bd" intensity={1.4} />
        <Sky />
        <Ground />
        {ZONES.map(({ zone, artworks: shown }) => (
          <Zone
            key={zone.id}
            zone={zone}
            artworks={shown}
            activeId={activeId}
            onHover={setHoveredId}
            labelLayer={labelLayer}
          />
        ))}
        <Visitor onGaze={setGazedId} />
        <PointerLockControls onLock={() => setLooking(true)} onUnlock={() => setLooking(false)} />
      </Canvas>
      <UIOverlay looking={looking} lookRefused={lookRefused}>
        <PanelCard active={active} />
      </UIOverlay>
    </div>
  )
}
