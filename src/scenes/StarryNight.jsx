import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  LatheGeometry,
  LinearFilter,
  MirroredRepeatWrapping,
  Object3D,
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
  Vector2,
} from 'three'
import artworks from '../assets/data/artworks.json'
import { textureUrl } from '../assets/images.js'
import Portal from '../hub/Portal.jsx'
import { useVisitor } from '../hooks/useVisitor.js'
import { getGlowTexture } from '../lib/glowTexture.js'
import * as world from './starryNightLayout.js'

const { BUSHES, CHURCH, CYPRESS, EXIT, GROVE, HOUSES, groundHeight } = world

const EYE_HEIGHT = 1.7

// Every color in this world is one of the painting's own five, or a mix of them.
const ART = artworks.find((art) => art.id === 'starry-night')
const [BLUE, DARK, NAVY, SAGE, YELLOW] = ART.palette
const mix = (a, b, t) => '#' + new Color(a).lerp(new Color(b), t).getHexString()
const NIGHT = mix(NAVY, DARK, 0.5)

const skyVertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// The sky is the painting's own sky, wrapped twice around the dome. Its paint
// is pushed along a flow field built from the painting's swirls, so the real
// brushstrokes drift, curl and reset without ever leaving their places.
const skyFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  varying vec3 vDirection;

  const float PI = 3.14159265;
  const float TOP = 1.25;      // the painting's sky reaches this elevation, in radians
  const float ASPECT = 1.936;  // width over height of the sky texture

  // xy: centre in texture space, z: radius, w: strength and turning direction.
  const int SWIRLS = 12;
  const vec4 swirls[SWIRLS] = vec4[SWIRLS](
    vec4(0.5396, 0.4248, 0.30, 1.7),    // the great spiral
    vec4(0.7365, 0.1840, 0.17, -1.4),   // its companion
    vec4(0.9888, 0.7124, 0.18, 0.9),    // the moon
    vec4(0.1024, 0.9264, 0.09, 0.8),
    vec4(0.3668, 0.9400, 0.07, -0.7),
    vec4(0.4394, 0.8997, 0.07, 0.7),
    vec4(0.6605, 0.8595, 0.10, -0.8),
    vec4(0.7677, 0.6120, 0.09, 0.8),
    vec4(0.3461, 0.4449, 0.06, -0.7),
    vec4(0.0351, 0.2308, 0.07, 0.7),
    vec4(0.3774, 0.0970, 0.12, 0.9),
    vec4(0.2420, 0.9438, 0.05, 0.6)
  );

  vec2 offsetTo(vec2 uv, vec2 centre) {
    vec2 d = uv - centre;
    d.x -= floor(d.x + 0.5);   // the texture repeats, so take the nearer copy
    return vec2(d.x * ASPECT, d.y);
  }

  void main() {
    vec3 dir = normalize(vDirection);
    float azimuth = atan(dir.x, -dir.z);
    float elevation = asin(clamp(dir.y, -1.0, 1.0));
    vec2 uv = vec2(azimuth / PI + 0.5, clamp(elevation / TOP, 0.0, 1.0));

    vec2 flow = vec2(0.32, 0.10 * sin(uv.x * 12.566 + uv.y * 3.0));
    float starlight = 0.0;
    for (int i = 0; i < SWIRLS; i++) {
      vec2 d = offsetTo(uv, swirls[i].xy);
      float r = length(d) / swirls[i].z;
      flow += vec2(-d.y, d.x) / (length(d) + 0.0001) * swirls[i].w * r * exp(1.0 - r * r);
      if (i >= 2) starlight += exp(-r * r * 2.2) * (0.5 + 0.5 * sin(time * 1.3 + float(i) * 2.1));
    }
    flow.x /= ASPECT;

    float cycle = time * 0.06;
    float a = fract(cycle);
    float b = fract(cycle + 0.5);
    vec2 reach = flow * 0.05;
    vec2 uvA = uv - reach * (a - 0.5);
    vec2 uvB = uv - reach * (b - 0.5);
    uvA.y = clamp(uvA.y, 0.003, 0.997);
    uvB.y = clamp(uvB.y, 0.003, 0.997);
    vec3 color = mix(texture2D(map, uvA).rgb, texture2D(map, uvB).rgb, abs(a - 0.5) * 2.0);

    color *= 1.0 + 0.2 * starlight;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

function Sky() {
  const map = useTexture(textureUrl('starry-night/sky.jpg'), (texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = RepeatWrapping
    texture.wrapT = ClampToEdgeWrapping
    // No mipmaps: the wrap-around seam would otherwise show as a hairline.
    texture.generateMipmaps = false
    texture.minFilter = LinearFilter
  })
  const uniforms = useMemo(() => ({ map: { value: map }, time: { value: 0 } }), [map])
  const material = useRef()
  useFrame(({ clock }) => {
    material.current.uniforms.time.value = clock.elapsedTime
  })
  return (
    <mesh scale={380}>
      <sphereGeometry args={[1, 64, 32]} />
      <shaderMaterial
        ref={material}
        vertexShader={skyVertex}
        fragmentShader={skyFragment}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  )
}

// A crop of the painting's own brushwork, repeated. Mirrored repeats hide the
// seams; a turn keeps the mirror lines from running straight at the visitor.
// Each use gets its own copy, so one surface's repeat does not change another's.
function useStrokes(path, repeatX, repeatY, turn = 0, mirrored = true) {
  const source = useTexture(textureUrl(path))
  const texture = useMemo(() => {
    const strokes = source.clone()
    strokes.colorSpace = SRGBColorSpace
    strokes.wrapS = strokes.wrapT = mirrored ? MirroredRepeatWrapping : RepeatWrapping
    strokes.repeat.set(repeatX, repeatY)
    strokes.rotation = turn
    strokes.anisotropy = 8
    strokes.needsUpdate = true
    return strokes
  }, [source, repeatX, repeatY, turn, mirrored])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function Ground({ detail }) {
  const map = useStrokes('starry-night/ground.jpg', 24, 100, 0.6)
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(420, 420, detail, detail)
    plane.rotateX(-Math.PI / 2)
    const position = plane.attributes.position
    for (let i = 0; i < position.count; i++) {
      position.setY(i, groundHeight(position.getX(i), position.getZ(i)))
    }
    return plane
  }, [detail])
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

// A ring of blue hills with an uneven skyline. Two of them, a nearer darker
// one in front of a farther paler one, give the horizon depth as the visitor moves.
function Hills({ radius, height, phase, repeat, tint }) {
  const map = useStrokes('starry-night/hills.jpg', repeat, 1)
  const geometry = useMemo(() => {
    const segments = 160
    const positions = []
    const uvs = []
    const indices = []
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      const top =
        height *
        (1 + 0.33 * Math.sin(angle * 3 + 1 + phase) + 0.22 * Math.sin(angle * 7 + 2.3 + phase * 2) + 0.11 * Math.sin(angle * 13 + phase))
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      positions.push(x, -8, z, x, top, z)
      uvs.push(i / segments, 0, i / segments, 1)
      if (i < segments) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const ring = new BufferGeometry()
    ring.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3))
    ring.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2))
    ring.setIndex(indices)
    return ring
  }, [radius, height, phase])
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial map={map} color={tint} toneMapped={false} side={DoubleSide} fog={false} />
    </mesh>
  )
}

const FLAMES = [
  { x: 0, z: 0, height: 27, radius: 3.3, turn: 0 },
  { x: 2.7, z: 1.3, height: 17, radius: 2.4, turn: 1.1 },
  { x: -2.5, z: 1.7, height: 11, radius: 1.9, turn: 2.3 },
]

// The cypresses: each is three dark flames that sway in the wind. The great
// one stands by the arrival point; smaller ones are scattered farther off.
function Cypresses() {
  const map = useStrokes('starry-night/cypress.jpg', 3, 2)
  const trees = useRef()
  const geometries = useMemo(
    () =>
      FLAMES.map(({ height, radius }) => {
        const profile = []
        for (let i = 0; i <= 26; i++) {
          const t = i / 26
          const body = Math.pow(1 - t, 0.75) * Math.min(1, t * 9 + 0.35)
          profile.push(new Vector2(Math.max(0.001, radius * body * (0.82 + 0.18 * Math.sin(t * 21))), t * height))
        }
        return new LatheGeometry(profile, 10)
      }),
    [],
  )
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    trees.current.children.forEach((tree, n) => {
      tree.children.forEach((flame, i) => {
        flame.rotation.z = 0.03 * Math.sin(t * 0.55 + i * 1.7 + n * 2.1)
        flame.rotation.x = 0.022 * Math.sin(t * 0.4 + i + n)
      })
    })
  })
  const standing = [[...CYPRESS.position, 1], ...GROVE]
  return (
    <group ref={trees}>
      {standing.map(([x, z, scale]) => (
        <group key={`${x}:${z}`} position={[x, groundHeight(x, z) - 0.3, z]} scale={scale}>
          {FLAMES.map((flame, i) => (
            <mesh key={i} geometry={geometries[i]} position={[flame.x, 0, flame.z]} rotation-y={flame.turn}>
              <meshBasicMaterial map={map} toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

// Tints for the brushwork on the buildings. The stroke texture is dark, so the
// tints are lifted above full strength to land on the painting's own tones.
const lifted = (hex, by) => new Color(hex).multiplyScalar(by)
const WALLS = [lifted(SAGE, 2), lifted(mix(SAGE, BLUE, 0.35), 2.2), lifted(mix(BLUE, SAGE, 0.3), 2.4)]
const ROOFS = [lifted(NAVY, 1.5), lifted(mix(NAVY, DARK, 0.5), 1.6), lifted(mix(NAVY, BLUE, 0.4), 1.5)]
// Van Gogh draws a dark line round every form. Each solid here gets one: a
// slightly larger copy of itself, in the painting's darkest tone, seen from inside.
const INK = DARK
const LINE = 0.2

function useRoofGeometry() {
  return useMemo(() => {
    const gable = new Shape()
    gable.moveTo(-0.5, 0)
    gable.lineTo(0.5, 0)
    gable.lineTo(0, 1)
    gable.closePath()
    const roof = new ExtrudeGeometry(gable, { depth: 1, bevelEnabled: false })
    roof.translate(0, 0, -0.5)
    return roof
  }, [])
}

function Block({ size, position, tint, strokes }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={size} />
        <meshLambertMaterial map={strokes} color={tint} toneMapped={false} />
      </mesh>
      <mesh>
        <boxGeometry args={size.map((side) => side + LINE)} />
        <meshBasicMaterial color={INK} side={BackSide} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Roof({ geometry, position, size, alongX, tint, strokes }) {
  const [width, height, depth] = size
  return (
    <group position={position} rotation-y={alongX ? Math.PI / 2 : 0}>
      <mesh geometry={geometry} scale={[width, height, depth]}>
        <meshLambertMaterial map={strokes} color={tint} toneMapped={false} />
      </mesh>
      <mesh geometry={geometry} position-y={-LINE / 2} scale={[width + LINE * 1.6, height + LINE * 1.3, depth + LINE]}>
        <meshBasicMaterial color={INK} side={BackSide} toneMapped={false} />
      </mesh>
    </group>
  )
}

// A lit window: a dark frame, a yellow pane, and the glow it throws into the
// night air. `glows` collects the glow materials so one loop can flicker them all.
function LitWindow({ position, rotationY = 0, size = [0.66, 0.9], glows }) {
  const [width, height] = size
  return (
    <group position={position} rotation-y={rotationY}>
      <mesh>
        <planeGeometry args={[width + 0.24, height + 0.24]} />
        <meshBasicMaterial color={INK} toneMapped={false} />
      </mesh>
      <mesh position-z={0.012}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color={lifted(YELLOW, 1.35)} toneMapped={false} />
      </mesh>
      <mesh position-z={0.03}>
        <planeGeometry args={[width * 4.2, height * 3.4]} />
        <meshBasicMaterial
          ref={(material) => material && glows.current.add(material)}
          map={getGlowTexture()}
          color={YELLOW}
          transparent
          opacity={0.4}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function Village() {
  const roof = useRoofGeometry()
  const strokes = useStrokes('starry-night/walls.jpg', 1, 1)
  const slates = useStrokes('starry-night/hills.jpg', 1, 1)
  const glows = useRef(new Set())
  // Lamplight is never steady: every window breathes at its own pace.
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    let i = 0
    for (const glow of glows.current) {
      glow.opacity = 0.34 + 0.12 * Math.sin(t * (1.1 + (i % 5) * 0.23) + i * 1.7)
      i++
    }
  })
  return (
    <group>
      {HOUSES.map((house, i) => {
        const wall = house.height + 0.8
        const lit = (i * 7) % 3 !== 0
        return (
          <group
            key={i}
            position={[house.x, groundHeight(house.x, house.z) - 0.4, house.z]}
            rotation-y={(((i * 37) % 7) - 3) * 0.035}
          >
            <Block size={[house.width, wall, house.depth]} position={[0, wall / 2, 0]} tint={WALLS[i % 3]} strokes={strokes} />
            <Roof
              geometry={roof}
              position={[0, wall, 0]}
              size={house.ridgeAlongX ? [house.depth + 0.6, 1.9, house.width + 0.6] : [house.width + 0.6, 1.9, house.depth + 0.6]}
              alongX={house.ridgeAlongX}
              tint={ROOFS[(i * 2) % 3]}
              strokes={slates}
            />
            <Block
              size={[0.6, 1.5, 0.6]}
              position={[house.width * (i % 2 ? 0.26 : -0.26), wall + 1.1, 0]}
              tint={WALLS[(i + 1) % 3]}
              strokes={strokes}
            />
            <mesh position={[0, 0.4 + 0.85, house.depth / 2 + 0.012]}>
              <planeGeometry args={[0.9, 1.7]} />
              <meshBasicMaterial color={INK} toneMapped={false} />
            </mesh>
            {lit &&
              [-0.3, 0.3].map((offset) => (
                <LitWindow key={offset} position={[offset * house.width, 0.4 + house.height * 0.6, house.depth / 2 + 0.014]} glows={glows} />
              ))}
            {lit && i % 2 === 0 && (
              <LitWindow
                position={[house.width / 2 + 0.014, 0.4 + house.height * 0.6, 0]}
                rotationY={Math.PI / 2}
                glows={glows}
              />
            )}
          </group>
        )
      })}
      <Church roof={roof} strokes={strokes} slates={slates} glows={glows} />
    </group>
  )
}

function Church({ roof, strokes, slates, glows }) {
  const { x, z, width, depth, height, tower, towerHeight, spire } = CHURCH
  const towerZ = depth / 2 + tower / 2
  const wall = height + 0.8
  const towerWall = towerHeight + 0.8
  return (
    <group position={[x, groundHeight(x, z) - 0.4, z]}>
      <Block size={[width, wall, depth]} position={[0, wall / 2, 0]} tint={WALLS[0]} strokes={strokes} />
      <Roof geometry={roof} position={[0, wall, 0]} size={[width + 0.6, 2.6, depth + 0.6]} tint={ROOFS[0]} strokes={slates} />
      <Block size={[tower, towerWall, tower]} position={[0, towerWall / 2, towerZ]} tint={WALLS[1]} strokes={strokes} />
      <group position={[0, towerWall + spire / 2, towerZ]} rotation-y={Math.PI / 4}>
        <mesh>
          <coneGeometry args={[tower * 0.72, spire, 4]} />
          <meshLambertMaterial map={slates} color={ROOFS[1]} toneMapped={false} />
        </mesh>
        <mesh position-y={-0.1}>
          <coneGeometry args={[tower * 0.72 + LINE, spire + LINE * 2.2, 4]} />
          <meshBasicMaterial color={INK} side={BackSide} toneMapped={false} />
        </mesh>
      </group>
      <LitWindow position={[0, 2.5, towerZ + tower / 2 + 0.014]} size={[0.8, 1.7]} glows={glows} />
      <LitWindow position={[0, 6.4, towerZ + tower / 2 + 0.014]} size={[0.6, 0.9]} glows={glows} />
      {[-2.6, 0, 2.6].flatMap((along) =>
        [-1, 1].map((side) => (
          <LitWindow
            key={`${along}:${side}`}
            position={[side * (width / 2 + 0.014), 3, along]}
            rotationY={side * (Math.PI / 2)}
            size={[0.6, 1.5]}
            glows={glows}
          />
        )),
      )}
    </group>
  )
}

// The rounded bushes and olive trees: three overlapping lobes each, in the
// swirling blue-green brushwork of the painting's own middle ground.
function Bushes() {
  // Not mirrored: on a ball, a mirrored repeat shows up as a diamond.
  const strokes = useStrokes('starry-night/ground.jpg', 1, 1, 0, false)
  const body = useRef()
  const line = useRef()
  const lobes = useMemo(
    () =>
      BUSHES.flatMap(({ x, z, radius }, i) => {
        const ground = groundHeight(x, z)
        const spin = i * 2.399
        return [
          [x, ground + radius * 0.55, z, radius, radius * 0.78],
          [x + Math.cos(spin) * radius * 0.7, ground + radius * 0.4, z + Math.sin(spin) * radius * 0.7, radius * 0.72, radius * 0.6],
          [x - Math.cos(spin + 1) * radius * 0.6, ground + radius * 0.36, z - Math.sin(spin + 1) * radius * 0.6, radius * 0.62, radius * 0.5],
        ]
      }),
    [],
  )
  useEffect(() => {
    const placed = new Object3D()
    lobes.forEach(([x, y, z, width, height], i) => {
      placed.position.set(x, y, z)
      placed.rotation.set(0, i * 1.3, 0)
      placed.scale.set(width, height, width)
      placed.updateMatrix()
      body.current.setMatrixAt(i, placed.matrix)
      placed.scale.set(width + LINE * 0.6, height + LINE * 0.6, width + LINE * 0.6)
      placed.updateMatrix()
      line.current.setMatrixAt(i, placed.matrix)
    })
    body.current.instanceMatrix.needsUpdate = true
    line.current.instanceMatrix.needsUpdate = true
  }, [lobes])
  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, lobes.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshLambertMaterial map={strokes} color={lifted(SAGE, 1.7)} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={line} args={[undefined, undefined, lobes.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial color={INK} side={BackSide} toneMapped={false} />
      </instancedMesh>
    </group>
  )
}

const motesVertex = /* glsl */ `
  attribute float seed;
  uniform float time;
  uniform float scale;
  varying float vGlow;
  void main() {
    // Each mote wanders on its own slow loop around where it started.
    vec3 wander = vec3(sin(time * 0.11 + seed * 6.3), sin(time * 0.23 + seed * 12.1) * 0.5, cos(time * 0.13 + seed * 9.7)) * 2.2;
    vec4 view = modelViewMatrix * vec4(position + wander, 1.0);
    vGlow = 0.45 + 0.55 * sin(time * (0.7 + seed * 1.6) + seed * 40.0);
    gl_PointSize = scale * (0.5 + seed) * vGlow / -view.z;
    gl_Position = projectionMatrix * view;
  }
`
const motesFragment = /* glsl */ `
  uniform vec3 warm;
  uniform vec3 pale;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(mix(warm, pale, core * core), core * core * vGlow);
    #include <colorspace_fragment>
  }
`

// Points of light adrift in the night air, as if the stars had shed them.
function Motes({ count }) {
  const material = useRef()
  const { positions, seeds } = useMemo(() => {
    const places = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    // A fixed scatter, so the air looks the same on every visit.
    let state = 1889
    const next = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0
      return state / 4294967296
    }
    for (let i = 0; i < count; i++) {
      const x = (next() - 0.5) * 110
      const z = (next() - 0.5) * 110
      places.set([x, groundHeight(x, z) + 0.8 + next() * 13, z], i * 3)
      phases[i] = next()
    }
    return { positions: places, seeds: phases }
  }, [count])
  const uniforms = useMemo(
    () => ({ time: { value: 0 }, scale: { value: 260 }, warm: { value: new Color(YELLOW) }, pale: { value: new Color(SAGE) } }),
    [],
  )
  const size = useThree((state) => state.size)
  useFrame(({ clock }) => {
    material.current.uniforms.time.value = clock.elapsedTime
    material.current.uniforms.scale.value = size.height * 0.34
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={motesVertex}
        fragmentShader={motesFragment}
        uniforms={uniforms}
        transparent
        blending={AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

function Visitor(props) {
  // Arrive looking a little upward: the sky is what this world is about.
  useVisitor({ world, eyeHeight: EYE_HEIGHT, pitch: 0.14, ...props })
  return null
}

// `quality` is "low" or "high"; `cinematic` hands the camera to the scripted flight.
export default function StarryNight({ quality, cinematic, onCinematicEnd, onLeave, labelLayer }) {
  const [exitX, exitZ] = EXIT.position
  const low = quality === 'low'
  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, low ? 30 : 40, low ? 150 : 210]} />
      <ambientLight color={mix(BLUE, SAGE, 0.5)} intensity={1.9} />
      {/* Moonlight, from where the moon hangs in the sky. */}
      <directionalLight position={[63, 78, -2]} color={SAGE} intensity={3.2} />
      <Sky />
      <Hills radius={175} height={27} phase={0} repeat={8} tint="#ffffff" />
      <Hills radius={118} height={11} phase={2.1} repeat={6} tint={mix(BLUE, DARK, 0.45)} />
      <Ground detail={low ? 84 : 140} />
      <Cypresses />
      <Village />
      <Bushes />
      {!low && <Motes count={280} />}
      <Portal
        position={[exitX, groundHeight(exitX, exitZ), exitZ]}
        rotationY={EXIT.rotationY}
        kicker="exit"
        title="Back to the hub"
        labelLayer={labelLayer}
      />
      <Visitor cinematic={cinematic} onCinematicEnd={onCinematicEnd} onLeave={onLeave} />
    </>
  )
}
