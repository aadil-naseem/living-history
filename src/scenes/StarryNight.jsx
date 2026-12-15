import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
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
  PlaneGeometry,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
  Vector2,
} from 'three'
import artworks from '../assets/data/artworks.json'
import { textureUrl } from '../assets/images.js'
import Portal from '../hub/Portal.jsx'
import { useFirstPersonMovement } from '../hooks/useFirstPersonMovement.js'
import { PORTAL, resolvePosition } from '../lib/collision.js'
import { CHURCH, COLLIDERS, CYPRESS, EXIT, HOUSES, LIMIT, SPAWN, groundHeight } from './starryNightLayout.js'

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
function useStrokes(path, repeatX, repeatY, turn = 0) {
  return useTexture(textureUrl(path), (texture) => {
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = texture.wrapT = MirroredRepeatWrapping
    texture.repeat.set(repeatX, repeatY)
    texture.rotation = turn
    texture.anisotropy = 8
  })
}

function Ground() {
  const map = useStrokes('starry-night/ground.jpg', 24, 100, 0.6)
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(420, 420, 140, 140)
    plane.rotateX(-Math.PI / 2)
    const position = plane.attributes.position
    for (let i = 0; i < position.count; i++) {
      position.setY(i, groundHeight(position.getX(i), position.getZ(i)))
    }
    return plane
  }, [])
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  )
}

// The blue hills that close the horizon, with an uneven skyline.
function Hills() {
  const map = useStrokes('starry-night/hills.jpg', 8, 1)
  const geometry = useMemo(() => {
    const segments = 160
    const radius = 175
    const positions = []
    const uvs = []
    const indices = []
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      const top = 27 + 9 * Math.sin(angle * 3 + 1) + 6 * Math.sin(angle * 7 + 2.3) + 3 * Math.sin(angle * 13)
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
  }, [])
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial map={map} toneMapped={false} side={DoubleSide} fog={false} />
    </mesh>
  )
}

const FLAMES = [
  { x: 0, z: 0, height: 27, radius: 3.3, turn: 0 },
  { x: 2.7, z: 1.3, height: 17, radius: 2.4, turn: 1.1 },
  { x: -2.5, z: 1.7, height: 11, radius: 1.9, turn: 2.3 },
]

// The cypress: three dark flames that sway very slightly.
function Cypress() {
  const map = useStrokes('starry-night/cypress.jpg', 3, 2)
  const flames = useRef()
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
    flames.current.children.forEach((flame, i) => {
      flame.rotation.z = 0.014 * Math.sin(t * 0.5 + i * 1.7)
      flame.rotation.x = 0.01 * Math.sin(t * 0.37 + i)
    })
  })
  const [x, z] = CYPRESS.position
  return (
    <group ref={flames} position={[x, groundHeight(x, z) - 0.3, z]}>
      {FLAMES.map((flame, i) => (
        <mesh key={i} geometry={geometries[i]} position={[flame.x, 0, flame.z]} rotation-y={flame.turn}>
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

const WALLS = [mix(BLUE, SAGE, 0.25), BLUE, mix(BLUE, NAVY, 0.45)]
const ROOFS = [NAVY, mix(NAVY, DARK, 0.55), DARK]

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

function Windows({ width, height, depth, lit }) {
  const glass = useRef()
  useFrame(({ clock }) => {
    if (glass.current) glass.current.opacity = 0.82 + 0.18 * Math.sin(clock.elapsedTime * 1.4 + width * 9)
  })
  if (!lit) return null
  return [-0.24, 0.24].map((offset) => (
    <mesh key={offset} position={[offset * width, height * 0.55, depth / 2 + 0.02]}>
      <planeGeometry args={[0.7, 0.9]} />
      <meshBasicMaterial ref={offset < 0 ? glass : undefined} color={YELLOW} transparent toneMapped={false} />
    </mesh>
  ))
}

function Village() {
  const roof = useRoofGeometry()
  return (
    <group>
      {HOUSES.map((house, i) => {
        const overhang = 0.5
        const roofHeight = 1.9
        return (
          <group key={i} position={[house.x, groundHeight(house.x, house.z) - 0.4, house.z]}>
            <mesh position-y={house.height / 2}>
              <boxGeometry args={[house.width, house.height + 0.8, house.depth]} />
              <meshLambertMaterial color={WALLS[i % 3]} toneMapped={false} />
            </mesh>
            <mesh
              geometry={roof}
              position-y={house.height + 0.4}
              rotation-y={house.ridgeAlongX ? Math.PI / 2 : 0}
              scale={
                house.ridgeAlongX
                  ? [house.depth + overhang, roofHeight, house.width + overhang]
                  : [house.width + overhang, roofHeight, house.depth + overhang]
              }
            >
              <meshLambertMaterial color={ROOFS[(i * 2) % 3]} toneMapped={false} />
            </mesh>
            <Windows width={house.width} height={house.height} depth={house.depth} lit={(i * 7) % 3 !== 0} />
          </group>
        )
      })}
      <Church roof={roof} />
    </group>
  )
}

function Church({ roof }) {
  const { x, z, width, depth, height, tower, towerHeight, spire } = CHURCH
  const towerZ = depth / 2 + tower / 2
  return (
    <group position={[x, groundHeight(x, z) - 0.4, z]}>
      <mesh position-y={height / 2}>
        <boxGeometry args={[width, height + 0.8, depth]} />
        <meshLambertMaterial color={WALLS[0]} toneMapped={false} />
      </mesh>
      <mesh geometry={roof} position-y={height + 0.4} scale={[width + 0.5, 2.6, depth + 0.5]}>
        <meshLambertMaterial color={ROOFS[0]} toneMapped={false} />
      </mesh>
      <mesh position={[0, towerHeight / 2, towerZ]}>
        <boxGeometry args={[tower, towerHeight + 0.8, tower]} />
        <meshLambertMaterial color={WALLS[0]} toneMapped={false} />
      </mesh>
      <mesh position={[0, towerHeight + 0.4 + spire / 2, towerZ]} rotation-y={Math.PI / 4}>
        <coneGeometry args={[tower * 0.72, spire, 4]} />
        <meshLambertMaterial color={ROOFS[1]} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.4, towerZ + tower / 2 + 0.02]}>
        <planeGeometry args={[0.8, 1.6]} />
        <meshBasicMaterial color={YELLOW} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Visitor({ onLeave }) {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    const [x, z] = SPAWN.position
    camera.position.set(x, EYE_HEIGHT + groundHeight(x, z), z)
    camera.rotation.set(0.14, SPAWN.yaw, 0, 'YXZ')
  }, [camera])

  const resolve = useCallback((wanted, current) => resolvePosition(wanted, COLLIDERS, current, LIMIT), [])
  useFirstPersonMovement({ eyeHeight: EYE_HEIGHT, resolve, groundHeight })

  useFrame(() => {
    const [x, z] = EXIT.position
    if (Math.hypot(camera.position.x - x, camera.position.z - z) < PORTAL.reach) onLeave()
  })
  return null
}

export default function StarryNight({ onLeave, labelLayer }) {
  const [exitX, exitZ] = EXIT.position
  return (
    <>
      <color attach="background" args={[NIGHT]} />
      <fog attach="fog" args={[NIGHT, 40, 210]} />
      <ambientLight color={mix(BLUE, SAGE, 0.5)} intensity={1.9} />
      {/* Moonlight, from where the moon hangs in the sky. */}
      <directionalLight position={[63, 78, -2]} color={SAGE} intensity={3.2} />
      <Sky />
      <Hills />
      <Ground />
      <Cypress />
      <Village />
      <Portal
        position={[exitX, groundHeight(exitX, exitZ), exitZ]}
        rotationY={EXIT.rotationY}
        kicker="exit"
        title="Back to the hub"
        labelLayer={labelLayer}
      />
      <Visitor onLeave={onLeave} />
    </>
  )
}
