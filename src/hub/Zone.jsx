import { Html } from '@react-three/drei'
import Star from '../components/Star.jsx'
import { STRUCTURES, zonePlacement } from './layout.js'
import { Structure } from './structures.jsx'

function ZoneLabel({ zone, height, labelLayer }) {
  return (
    <Html
      portal={labelLayer}
      position={[0, height + 4.5, 0]}
      center
      distanceFactor={48}
      zIndexRange={[10, 0]}
      style={{ pointerEvents: 'none' }}
    >
      <div className="flex w-max flex-col items-center gap-2 text-center select-none">
        <span className="font-sans text-[15px] tracking-[0.35em] text-ash-light">[ {zone.direction} ]</span>
        <span className="font-display text-[44px] leading-none font-bold tracking-[0.08em] text-parchment uppercase">
          {zone.name}
        </span>
        <span className="flex items-center gap-3 font-sans text-[15px] tracking-[0.3em] text-ash-light uppercase">
          <Star className="h-3 w-3" />
          {zone.region}
          <Star className="h-3 w-3" />
        </span>
      </div>
    </Html>
  )
}

// `labelLayer` is a ref to the DOM element the label mounts into. Without a
// fixed target, drei's <Html> switches targets once the canvas connects its
// events, and the label it had already rendered is lost.
export default function Zone({ zone, labelLayer }) {
  const { position, rotationY } = zonePlacement(zone.id)
  const { height, doorZ } = STRUCTURES[zone.structure]
  return (
    <group position={position} rotation-y={rotationY}>
      <Structure type={zone.structure} />
      <ZoneLabel zone={zone} height={height} labelLayer={labelLayer} />
      {/* Warms the facade and the forecourt where the panels stand. */}
      <pointLight position={[0, 11, doorZ + 12]} color="#ffd9a8" intensity={520} distance={70} decay={2} />
    </group>
  )
}
