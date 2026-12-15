import { PointerLockControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import zones from '../assets/data/zones.json'
import UIOverlay from '../components/UIOverlay.jsx'
import { useFirstPersonMovement } from '../hooks/useFirstPersonMovement.js'
import Ground from './Ground.jsx'
import { EYE_HEIGHT, SPAWN, resolvePosition, zoneColliders } from './layout.js'
import Sky, { ZENITH } from './Sky.jsx'
import Zone from './Zone.jsx'

function Visitor() {
  const colliders = useMemo(() => zones.flatMap(zoneColliders), [])
  const resolve = useCallback((wanted, current) => resolvePosition(wanted, colliders, current), [colliders])
  useFirstPersonMovement({ eyeHeight: EYE_HEIGHT, resolve })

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
  useEffect(() => {
    const refused = () => setLookRefused(true)
    document.addEventListener('pointerlockerror', refused)
    return () => document.removeEventListener('pointerlockerror', refused)
  }, [])
  const labelLayer = useRef(null)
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
        {zones.map((zone) => (
          <Zone key={zone.id} zone={zone} labelLayer={labelLayer} />
        ))}
        <Visitor />
        <PointerLockControls onLock={() => setLooking(true)} onUnlock={() => setLooking(false)} />
      </Canvas>
      <UIOverlay looking={looking} lookRefused={lookRefused} />
    </div>
  )
}
