import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useRef } from 'react'
import { imageUrl } from '../assets/images.js'
import Star from '../components/Star.jsx'
import Portal from './Portal.jsx'
import GhostDoor from './GhostDoor.jsx'
import { STRUCTURES, panelPlacements, zonePlacement } from './layout.js'
import Panel from './Panel.jsx'
import { Structure } from './structures.jsx'

const LABEL_FADE_DISTANCE = 30
// Kept low enough that no title reaches the top of the screen from the centre of the hub.
const LABEL_MAX_HEIGHT = 20

function ZoneLabel({ zone, height, world, labelLayer }) {
  // The title is for finding a zone from across the hub. Up close it would
  // fill the screen, so it fades once the visitor has arrived.
  const label = useRef()
  const [x, , z] = zonePlacement(zone.id).position
  useFrame(({ camera }) => {
    if (!label.current) return
    const near = Math.hypot(camera.position.x - x, camera.position.z - z) < LABEL_FADE_DISTANCE
    label.current.style.opacity = near ? 0 : 1
  })
  return (
    <Html
      portal={labelLayer}
      position={[0, Math.min(height + 4.5, LABEL_MAX_HEIGHT), 0]}
      center
      distanceFactor={48}
      zIndexRange={[10, 0]}
      style={{ pointerEvents: 'none' }}
    >
      <div
        ref={label}
        className="flex w-max flex-col items-center gap-2 text-center transition-opacity duration-700 ease-out select-none"
      >
        <span className="font-sans text-[15px] tracking-[0.35em] text-ash-light">[ {zone.direction} ]</span>
        <span className="font-display text-[44px] leading-none font-bold tracking-[0.08em] text-parchment uppercase">
          {zone.name}
        </span>
        <span className="flex items-center gap-3 font-sans text-[15px] tracking-[0.3em] text-ash-light uppercase">
          <Star className="h-3 w-3" />
          {zone.region}
          <Star className="h-3 w-3" />
        </span>
        {world ? (
          <span className="mt-1 font-sans text-[15px] tracking-[0.3em] text-gilt uppercase">
            World open: {world.title}
          </span>
        ) : (
          <span className="mt-1 flex items-center gap-2 font-sans text-[15px] tracking-[0.3em] text-parchment/65 uppercase">
            <Star className="h-2.5 w-2.5 text-ember" />
            World coming soon
          </span>
        )}
      </div>
    </Html>
  )
}

// `artworks` is this zone's share of artworks.json, already ordered.
// `labelLayer` is a ref to the DOM element the labels mount into. Without a
// fixed target, drei's <Html> switches targets once the canvas connects its
// events, and the label it had already rendered is lost.
// `world` is the zone's artwork whose walkable world is built, if there is
// one: its doorway is then a portal, not a "coming soon" door.
export default function Zone({ zone, artworks, world, activeId, onHover, labelLayer }) {
  const { position, rotationY } = zonePlacement(zone.id)
  const { height, doorZ } = STRUCTURES[zone.structure]
  const placements = panelPlacements(artworks.length, doorZ)
  return (
    <group position={position} rotation-y={rotationY}>
      <Structure type={zone.structure} />
      <ZoneLabel zone={zone} height={height} world={world} labelLayer={labelLayer} />
      {world ? (
        <Portal
          position={[0, 0, doorZ + 0.08]}
          imageUrl={imageUrl(world.imagePath)}
          kicker="enter"
          title={world.title}
          labelLayer={labelLayer}
          lit
        />
      ) : (
        <GhostDoor z={doorZ} labelLayer={labelLayer} />
      )}
      <Suspense fallback={null}>
        {artworks.map((art, i) => (
          <Panel key={art.id} art={art} placement={placements[i]} active={art.id === activeId} onHover={onHover} />
        ))}
      </Suspense>
      {/* Warms the facade and the forecourt where the panels stand. */}
      <pointLight position={[0, 11, doorZ + 12]} color="#ffd9a8" intensity={520} distance={70} decay={2} />
    </group>
  )
}
