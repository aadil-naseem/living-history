import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import Star from '../components/Star.jsx'
import { ZONE_DISTANCE, toWorld } from './layout.js'

// Far enough out that each sign sits in front of its own monument when seen
// from where a visitor lands.
const SIGN_DISTANCE = 24
const VISIBLE_WITHIN = 30
const OPEN_COUNT = { 1: 'One world is open', 2: 'Two worlds are open', 3: 'Three worlds are open', 4: 'Every world is open' }

// Floating text over the middle of the hub, for a visitor who has just landed
// and does not yet know what to do: a line overhead saying that worlds can be
// entered, and a sign toward each zone saying whether its world is open.
// `entries` is [{ zone, world }], where `world` is the zone's open artwork or undefined.
export default function Wayfinding({ entries, labelLayer }) {
  const signs = useRef([])
  // The signs are for the centre. Out by the monuments, the doorways' own labels take over.
  useFrame(({ camera }) => {
    const near = Math.hypot(camera.position.x, camera.position.z) < VISIBLE_WITHIN
    for (const sign of signs.current) if (sign) sign.style.opacity = near ? 1 : 0
  })
  const open = entries.filter((entry) => entry.world).length
  const fading = 'transition-opacity duration-700 ease-out select-none'

  return (
    <>
      <Html
        portal={labelLayer}
        position={[0, 5.6, 0]}
        center
        distanceFactor={15}
        zIndexRange={[10, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div ref={(node) => (signs.current[0] = node)} className={`flex w-max flex-col items-center gap-2 text-center ${fading}`}>
          <Star className="h-4 w-4 text-gilt" />
          <span className="font-display text-[34px] leading-none font-bold text-parchment">{OPEN_COUNT[open]}</span>
          <span className="font-sans text-[13px] tracking-[0.3em] text-parchment/80 uppercase">
            Walk through a gold doorway to step inside the art
          </span>
        </div>
      </Html>

      {entries.map(({ zone, world }, i) => {
        const [x, z] = toWorld(zone.id, [0, ZONE_DISTANCE - SIGN_DISTANCE])
        return (
          <Html
            key={zone.id}
            portal={labelLayer}
            position={[x, 3.6, z]}
            center
            distanceFactor={28}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              ref={(node) => (signs.current[i + 1] = node)}
              className={`flex w-max flex-col items-center gap-1.5 rounded-sm bg-void/70 px-5 py-3 text-center ${fading}`}
            >
              <span className="font-sans text-[12px] tracking-[0.35em] text-ash-light">[ {zone.direction} ]</span>
              <span className="font-display text-[20px] leading-none font-bold tracking-[0.06em] text-parchment uppercase">
                {zone.name}
              </span>
              {world ? (
                <span className="flex items-center gap-2 font-sans text-[12px] tracking-[0.22em] text-gilt uppercase">
                  <Star className="h-2.5 w-2.5" />
                  Open: walk into {world.title}
                </span>
              ) : (
                <span className="flex items-center gap-2 font-sans text-[12px] tracking-[0.22em] text-parchment/65 uppercase">
                  <Star className="h-2.5 w-2.5 text-ember" />
                  This world is coming soon
                </span>
              )}
            </div>
          </Html>
        )
      })}
    </>
  )
}
