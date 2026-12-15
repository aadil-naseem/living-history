import { PerformanceMonitor, PointerLockControls, useTexture } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Component, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import artworks from '../assets/data/artworks.json'
import zones from '../assets/data/zones.json'
import { textureUrl } from '../assets/images.js'
import DesktopNotice from '../components/DesktopNotice.jsx'
import LoadingScreen from '../components/LoadingScreen.jsx'
import PaintingViewToggle from '../components/PaintingViewToggle.jsx'
import PanelCard from '../components/PanelCard.jsx'
import UIOverlay from '../components/UIOverlay.jsx'
import WebGLFallback from '../components/WebGLFallback.jsx'
import { useAmbience } from '../hooks/useAmbience.js'
import { useQualitySetting } from '../hooks/useQualitySetting.js'
import Hub from '../hub/Hub.jsx'
import { pickAccent } from '../hub/palette.js'
import { webglAvailable } from '../lib/webgl.js'
import { SCENES, WORLD_TEXTURES } from '../scenes/index.js'

const HUB = 'hub'
const OPEN_WORLDS = Object.keys(SCENES)
const FADE_MS = 550
// A visitor who has touched nothing for this long is shown the tour instead.
const IDLE_MS = 10000
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

const artById = (id) => artworks.find((art) => art.id === id) ?? null
const zoneOf = (art) => zones.find((zone) => zone.id === art?.zone) ?? null
const worldAfter = (id) => OPEN_WORLDS[(OPEN_WORLDS.indexOf(id) + 1) % OPEN_WORLDS.length]
const labelFor = (scene) => (scene === HUB ? 'Living History' : `Entering ${artById(scene).title}`)

// Fires once the scene beside it has mounted, which under Suspense means its
// textures are loaded.
function Ready({ onReady }) {
  useEffect(() => {
    onReady()
  }, [onReady])
  return null
}

// Lets the browser checks read and drive the visitor. Development only.
function DevHandle(state) {
  const camera = useThree((three) => three.camera)
  const gl = useThree((three) => three.gl)
  const scene3d = useThree((three) => three.scene)
  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.__livingHistory = { camera, gl, scene3d, ...state }
    return () => delete window.__livingHistory
  })
  return null
}

// If the 3D canvas fails while running, show the artworks flat instead of a broken page.
class CanvasBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <WebGLFallback /> : this.props.children
  }
}

export default function World() {
  const [supported] = useState(webglAvailable)
  // A phone or tablet has no keyboard to walk with: say so, and stop there.
  const [touchOnly] = useState(() => window.matchMedia('(hover: none) and (pointer: coarse)').matches)
  if (touchOnly) {
    return (
      <main className="flex h-full flex-col items-center justify-center gap-6 bg-void px-6">
        <DesktopNotice className="max-w-md" />
        <Link to="/" className="text-[11px] tracking-[0.28em] text-gilt uppercase">
          &larr; Back to the start
        </Link>
      </main>
    )
  }
  return supported ? (
    <CanvasBoundary>
      <Journey />
    </CanvasBoundary>
  ) : (
    <WebGLFallback />
  )
}

// One canvas for the whole journey. `scene` is "hub" or the id of the artwork
// whose world is showing; moving between them fades through a dark veil.
function Journey() {
  const [params] = useSearchParams()
  const requested = params.get('scene')
  const [scene, setScene] = useState(SCENES[requested] ? requested : HUB)
  const [arrival, setArrival] = useState(null)
  const [veiled, setVeiled] = useState(true)
  const [destination, setDestination] = useState(() => labelFor(scene))
  const [painting, setPainting] = useState(false)
  const [focusId, setFocusId] = useState(null)
  const [looking, setLooking] = useState(false)
  const [lookRefused, setLookRefused] = useState(false)
  const [uiHidden, setUiHidden] = useState(false)
  // The cinematic tour: hub to a world, through it, back, on to the next.
  const [touring, setTouring] = useState(false)
  const [tourTarget, setTourTarget] = useState(OPEN_WORLDS[0])
  const { quality, choose, lower } = useQualitySetting()
  const { muted, toggle: toggleSound } = useAmbience(scene)

  const labelLayer = useRef(null)
  const current = useRef(scene)
  const travelling = useRef(true)
  const engaged = useRef(false)
  // Set when a scene is ready; until then nothing counts as idle.
  const arrivedAt = useRef(Infinity)
  const timers = useRef([])

  const later = useCallback((run, ms) => {
    timers.current.push(setTimeout(run, ms))
  }, [])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const travel = useCallback(
    (to) => {
      if (travelling.current || to === current.current) return
      travelling.current = true
      setDestination(to === HUB ? 'Returning to the hub' : labelFor(to))
      setVeiled(true)
      later(() => {
        if (to === HUB) {
          setArrival(current.current)
          setTourTarget(worldAfter(current.current))
        } else {
          setArrival(null)
        }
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
      arrivedAt.current = Date.now()
      setVeiled(false)
      travelling.current = false
    }, 150)
  }, [later])
  const leave = useCallback(() => travel(HUB), [travel])

  // Fetch the worlds' textures while the visitor is still in the hub, so a
  // doorway opens without a wait.
  useEffect(() => {
    const timer = setTimeout(() => WORLD_TEXTURES.forEach((path) => useTexture.preload(textureUrl(path))), 1500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    const refused = () => setLookRefused(true)
    const pressed = () => {
      engaged.current = true
      setTouring(false)
    }
    const key = (event) => {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (MOVE_KEYS.has(event.code)) return pressed()
      if (event.code === 'KeyP' && current.current !== HUB && !travelling.current) {
        pressed()
        setPainting((open) => !open)
      } else if (event.code === 'KeyC') {
        engaged.current = true
        setPainting(false)
        setTouring((on) => !on)
      } else if (event.code === 'KeyH') {
        setUiHidden((hidden) => !hidden)
      } else if (event.code === 'KeyM') {
        toggleSound()
      } else if (event.code === 'Escape') {
        setTouring(false)
      }
    }
    document.addEventListener('pointerlockerror', refused)
    window.addEventListener('keydown', key)
    window.addEventListener('mousedown', pressed)
    return () => {
      document.removeEventListener('pointerlockerror', refused)
      window.removeEventListener('keydown', key)
      window.removeEventListener('mousedown', pressed)
    }
  }, [toggleSound])

  // A visitor who never touches the keyboard or mouse is shown the tour.
  useEffect(() => {
    if (touring) return
    const timer = setInterval(() => {
      if (!engaged.current && !travelling.current && Date.now() - arrivedAt.current > IDLE_MS) setTouring(true)
    }, 1000)
    return () => clearInterval(timer)
  }, [touring])

  const world = scene === HUB ? null : artById(scene)
  const Scene = SCENES[scene]
  const cinematic = touring && !veiled
  const focus = useMemo(() => {
    const art = artById(focusId)
    return art ? { art, zone: zoneOf(art), accent: pickAccent(art.palette) } : null
  }, [focusId])

  return (
    <div className="relative h-full w-full overflow-hidden bg-void">
      <div
        ref={labelLayer}
        className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-500 ease-out ${
          uiHidden ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <Canvas camera={{ fov: 65, near: 0.1, far: 900 }} dpr={quality === 'low' ? 1 : [1, 1.75]}>
        <Suspense fallback={null}>
          {scene === HUB ? (
            <Hub
              openWorlds={OPEN_WORLDS}
              arrival={arrival}
              cinematic={cinematic}
              tourTarget={tourTarget}
              onFocus={setFocusId}
              onEnter={travel}
              labelLayer={labelLayer}
            />
          ) : (
            <Scene
              quality={quality}
              cinematic={cinematic}
              onCinematicEnd={leave}
              onLeave={leave}
              labelLayer={labelLayer}
            />
          )}
          <Ready key={scene} onReady={arrived} />
        </Suspense>
        {/* A laptop that cannot keep up is moved to Low, unless the visitor chose a setting. */}
        <PerformanceMonitor onDecline={lower} />
        <DevHandle scene={scene} travel={travel} touring={touring} quality={quality} />
        <PointerLockControls onLock={() => setLooking(true)} onUnlock={() => setLooking(false)} />
      </Canvas>
      <UIOverlay
        looking={looking}
        lookRefused={lookRefused}
        touring={touring}
        hidden={uiHidden}
        muted={muted}
        world={world}
        zone={zoneOf(world)}
        quality={quality}
        onQuality={choose}
        onReturn={leave}
      >
        {!world && <PanelCard active={touring ? null : focus} />}
      </UIOverlay>
      {world && <PaintingViewToggle art={world} open={painting} />}
      <LoadingScreen shown={veiled} label={destination} durationMs={FADE_MS} />
    </div>
  )
}
