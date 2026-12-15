import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Vector3 } from 'three'
import artworks from '../assets/data/artworks.json'
import zones from '../assets/data/zones.json'
import { useFirstPersonMovement } from '../hooks/useFirstPersonMovement.js'
import { PORTAL } from '../lib/collision.js'
import Ground from './Ground.jsx'
import {
  EYE_HEIGHT,
  SPAWN,
  STRUCTURES,
  arrivalAt,
  doorAt,
  panelPlacements,
  resolvePosition,
  toWorld,
  zoneArtworks,
  zoneColliders,
} from './layout.js'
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

function Visitor({ arrival, portals, onGaze, onEnter }) {
  const camera = useThree((state) => state.camera)

  // Arrive at the centre, or in front of the doorway just stepped out of.
  useEffect(() => {
    const zone = zones.find((entry) => entry.id === artworks.find((art) => art.id === arrival)?.zone)
    const { position, yaw } = zone ? arrivalAt(zone) : { position: SPAWN, yaw: 0 }
    camera.position.set(position[0], EYE_HEIGHT, position[1])
    camera.rotation.set(0, yaw, 0, 'YXZ')
  }, [camera, arrival])

  const resolve = useCallback((wanted, current) => resolvePosition(wanted, COLLIDERS, current), [])
  useFirstPersonMovement({ eyeHeight: EYE_HEIGHT, resolve })

  // The panel a visitor is standing near and facing counts as hovered: under
  // pointer lock there is no cursor to hover with.
  const forward = useRef(new Vector3())
  const gazed = useRef(null)
  useFrame(() => {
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
    for (const portal of portals) {
      if (Math.hypot(portal.at[0] - camera.position.x, portal.at[1] - camera.position.z) < PORTAL.reach) {
        onEnter(portal.id)
      }
    }
  })
  return null
}

// The compass hub. `openWorlds` lists the artwork ids whose worlds can be
// entered; `arrival` is the one the visitor has just come back from, if any.
// `onFocus(id)` reports the artwork being faced, `onEnter(id)` a doorway walked into.
export default function Hub({ openWorlds, arrival, onFocus, onEnter, labelLayer }) {
  const [gazedId, setGazedId] = useState(null)
  const [hoveredId, setHoveredId] = useState(null)
  const activeId = hoveredId ?? gazedId
  useEffect(() => {
    onFocus(activeId)
  }, [activeId, onFocus])
  useEffect(() => () => onFocus(null), [onFocus])

  const portals = useMemo(
    () =>
      ZONES.flatMap(({ zone, artworks: shown }) =>
        shown.filter((art) => art.walkable && openWorlds.includes(art.id)).map((art) => ({ id: art.id, at: doorAt(zone) })),
      ),
    [openWorlds],
  )

  return (
    <>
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
          world={shown.find((art) => art.walkable && openWorlds.includes(art.id))}
          activeId={activeId}
          onHover={setHoveredId}
          labelLayer={labelLayer}
        />
      ))}
      <Visitor arrival={arrival} portals={portals} onGaze={setGazedId} onEnter={onEnter} />
    </>
  )
}
