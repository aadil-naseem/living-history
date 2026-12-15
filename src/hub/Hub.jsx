import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Vector3 } from 'three'
import artworks from '../assets/data/artworks.json'
import zones from '../assets/data/zones.json'
import { useCinematicFlythrough } from '../hooks/useCinematicFlythrough.js'
import { useFirstPersonMovement } from '../hooks/useFirstPersonMovement.js'
import { PORTAL } from '../lib/collision.js'
import Ground from './Ground.jsx'
import {
  EYE_HEIGHT,
  SPAWN,
  SPAWN_YAW,
  STRUCTURES,
  arrivalAt,
  doorAt,
  isBlocked,
  panelPlacements,
  resolvePosition,
  toWorld,
  zoneArtworks,
  zoneColliders,
} from './layout.js'
import Sky, { ZENITH } from './Sky.jsx'
import Wayfinding from './Wayfinding.jsx'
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

// The cinematic flight across the hub: from wherever the visitor stands, up and
// around in an arc, then down the walk and through the doorway of `portal`.
function flightTo(camera, portal) {
  const [doorX, doorZ] = portal.at
  const inward = Math.hypot(doorX, doorZ)
  const [ux, uz] = [doorX / inward, doorZ / inward]
  const approach = [doorX - ux * 11, doorZ - uz * 11]
  const start = camera.position
  const ahead = camera.getWorldDirection(new Vector3()).multiplyScalar(20).add(start)
  const door = (y, beyond = 0) => [doorX + ux * beyond, y, doorZ + uz * beyond]
  return {
    duration: 15,
    keys: [
      { at: [start.x, start.y, start.z], look: [ahead.x, ahead.y, ahead.z] },
      {
        at: [(start.x + approach[0]) / 2 - uz * 7, 7.5, (start.z + approach[1]) / 2 + ux * 7],
        look: door(4),
      },
      { at: [approach[0], 2.6, approach[1]], look: door(2.8) },
      { at: door(1.9, 0.4), look: door(2.4, 6) },
    ],
  }
}

function Visitor({ arrival, portals, cinematic, tourTarget, onGaze, onEnter }) {
  const camera = useThree((state) => state.camera)

  // Arrive at the centre, or in front of the doorway just stepped out of.
  useEffect(() => {
    const zone = zones.find((entry) => entry.id === artworks.find((art) => art.id === arrival)?.zone)
    const { position, yaw } = zone ? arrivalAt(zone) : { position: SPAWN, yaw: SPAWN_YAW }
    camera.position.set(position[0], EYE_HEIGHT, position[1])
    camera.rotation.set(0, yaw, 0, 'YXZ')
  }, [camera, arrival])

  const resolve = useCallback((wanted, current) => resolvePosition(wanted, COLLIDERS, current), [])
  useFirstPersonMovement({ eyeHeight: EYE_HEIGHT, resolve, enabled: !cinematic })

  // The flight starts from where the camera is at the moment the tour begins.
  const flight = useMemo(() => {
    const portal = portals.find((entry) => entry.id === tourTarget)
    return cinematic && portal ? flightTo(camera, portal) : null
  }, [cinematic, portals, tourTarget, camera])
  useCinematicFlythrough({ path: flight, active: cinematic })

  // A flight interrupted over a monument must not leave the visitor inside it.
  const wasCinematic = useRef(false)
  useEffect(() => {
    if (wasCinematic.current && !cinematic && isBlocked([camera.position.x, camera.position.z], COLLIDERS)) {
      camera.position.set(SPAWN[0], EYE_HEIGHT, SPAWN[1])
    }
    wasCinematic.current = cinematic
  }, [cinematic, camera])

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
// `cinematic` flies the camera to the doorway of the world `tourTarget`.
export default function Hub({ openWorlds, arrival, cinematic, tourTarget, onFocus, onEnter, labelLayer }) {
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
      {/* A little cool moonlight from where the moon hangs, to pick out edges. */}
      <directionalLight position={[-62, 50, 60]} color="#c9d3e6" intensity={0.45} />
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
      <Wayfinding
        entries={ZONES.map(({ zone, artworks: shown }) => ({
          zone,
          world: shown.find((art) => art.walkable && openWorlds.includes(art.id)),
        }))}
        labelLayer={labelLayer}
      />
      <Visitor
        arrival={arrival}
        portals={portals}
        cinematic={cinematic}
        tourTarget={tourTarget}
        onGaze={setGazedId}
        onEnter={onEnter}
      />
    </>
  )
}
