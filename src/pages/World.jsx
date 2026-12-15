import { PointerLockControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import artworks from '../assets/data/artworks.json'
import zones from '../assets/data/zones.json'
import PaintingViewToggle from '../components/PaintingViewToggle.jsx'
import PanelCard from '../components/PanelCard.jsx'
import UIOverlay from '../components/UIOverlay.jsx'
import Hub from '../hub/Hub.jsx'
import { pickAccent } from '../hub/palette.js'
import { SCENES } from '../scenes/index.js'

const HUB = 'hub'
const OPEN_WORLDS = Object.keys(SCENES)
const FADE_MS = 550

const artById = (id) => artworks.find((art) => art.id === id) ?? null
const zoneOf = (art) => zones.find((zone) => zone.id === art?.zone) ?? null

// Fires once the scene beside it has mounted, which under Suspense means its
// textures are loaded.
function Ready({ onReady }) {
  useEffect(() => {
    onReady()
  }, [onReady])
  return null
}

// Lets the browser checks read and drive the visitor. Development only.
function DevHandle({ scene, travel }) {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.__livingHistory = { camera, scene, travel }
    return () => delete window.__livingHistory
  }, [camera, scene, travel])
  return null
}

// One canvas for the whole journey. `scene` is "hub" or the id of the artwork
// whose world is showing; moving between them fades through a dark veil.
export default function World() {
  const [params] = useSearchParams()
  const requested = params.get('scene')
  const [scene, setScene] = useState(SCENES[requested] ? requested : HUB)
  const [arrival, setArrival] = useState(null)
  const [veiled, setVeiled] = useState(true)
  const [painting, setPainting] = useState(false)
  const [focusId, setFocusId] = useState(null)
  const [looking, setLooking] = useState(false)
  const [lookRefused, setLookRefused] = useState(false)
  const labelLayer = useRef(null)
  const current = useRef(scene)
  const travelling = useRef(true)
  const timers = useRef([])

  const later = useCallback((run, ms) => {
    timers.current.push(setTimeout(run, ms))
  }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const travel = useCallback(
    (to) => {
      if (travelling.current || to === current.current) return
      travelling.current = true
      setVeiled(true)
      later(() => {
        setArrival(to === HUB ? current.current : null)
        current.current = to
        setPainting(false)
        setFocusId(null)
        setScene(to)
      }, FADE_MS)
    },
    [later],
  )
  const arrived = useCallback(() => {
    later(() => {
      setVeiled(false)
      travelling.current = false
    }, 150)
  }, [later])
  const leave = useCallback(() => travel(HUB), [travel])

  useEffect(() => {
    const refused = () => setLookRefused(true)
    const key = (event) => {
      if (event.code === 'KeyP' && current.current !== HUB && !travelling.current) setPainting((open) => !open)
    }
    document.addEventListener('pointerlockerror', refused)
    window.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerlockerror', refused)
      window.removeEventListener('keydown', key)
    }
  }, [])

  const world = scene === HUB ? null : artById(scene)
  const Scene = SCENES[scene]
  const focus = useMemo(() => {
    const art = artById(focusId)
    return art ? { art, zone: zoneOf(art), accent: pickAccent(art.palette) } : null
  }, [focusId])

  return (
    <div className="relative h-full w-full overflow-hidden bg-void">
      <div ref={labelLayer} className="pointer-events-none absolute inset-0 z-10 overflow-hidden" />
      <Canvas camera={{ fov: 65, near: 0.1, far: 900 }} dpr={[1, 1.75]}>
        <Suspense fallback={null}>
          {scene === HUB ? (
            <Hub
              openWorlds={OPEN_WORLDS}
              arrival={arrival}
              onFocus={setFocusId}
              onEnter={travel}
              labelLayer={labelLayer}
            />
          ) : (
            <Scene onLeave={leave} labelLayer={labelLayer} />
          )}
          <Ready key={scene} onReady={arrived} />
        </Suspense>
        <DevHandle scene={scene} travel={travel} />
        <PointerLockControls onLock={() => setLooking(true)} onUnlock={() => setLooking(false)} />
      </Canvas>
      <UIOverlay looking={looking} lookRefused={lookRefused} world={world} zone={zoneOf(world)} onReturn={leave}>
        {!world && <PanelCard active={focus} />}
      </UIOverlay>
      {world && <PaintingViewToggle art={world} open={painting} />}
      <div
        className={`pointer-events-none absolute inset-0 z-40 bg-void transition-opacity ease-in-out ${
          veiled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transitionDuration: `${FADE_MS}ms` }}
      />
    </div>
  )
}
