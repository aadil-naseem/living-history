import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { BackSide, Color, Vector3 } from 'three'

export const HORIZON = '#2b1e13'
export const ZENITH = '#080b10'
// The moon hangs in the south-west, where a visitor is looking when they land.
const MOON_DIRECTION = new Vector3(-0.62, 0.5, 0.6).normalize()

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 horizon;
  uniform vec3 zenith;
  uniform vec3 starlight;
  uniform vec3 moonDirection;
  uniform float time;
  varying vec3 vDirection;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  // One layer of stars: space is cut into cells, and some cells hold a star
  // that the sky's sphere passes through. Each star twinkles at its own pace.
  float stars(vec3 direction, float scale, float share) {
    vec3 p = direction * scale;
    vec3 cell = floor(p);
    float seed = hash(cell);
    if (seed > share) return 0.0;
    vec3 place = 0.5 + (vec3(hash(cell + 7.1), hash(cell + 13.7), hash(cell + 29.3)) - 0.5) * 0.5;
    float size = mix(0.05, 0.13, hash(cell + 3.3));
    float twinkle = 0.7 + 0.3 * sin(time * (0.6 + 2.2 * hash(cell + 5.5)) + seed * 90.0);
    return smoothstep(size, 0.0, length(fract(p) - place)) * twinkle;
  }

  void main() {
    vec3 direction = normalize(vDirection);
    float height = clamp(direction.y, 0.0, 1.0);
    vec3 color = mix(zenith, horizon, pow(1.0 - height, 5.0));

    // A faint band of light across the sky, with more stars along it.
    float band = exp(-pow(dot(direction, normalize(vec3(0.35, 0.45, -0.82))) * 3.2, 2.0));
    color += starlight * 0.035 * band;
    float field = stars(direction, 55.0, 0.32) + 0.8 * stars(direction, 120.0, 0.28 + 0.25 * band) + 0.6 * stars(direction, 230.0, 0.26 + 0.34 * band);
    // Stars thin out toward the horizon, where the warm haze is.
    color += starlight * field * smoothstep(0.02, 0.3, direction.y);

    float toMoon = dot(direction, moonDirection);
    float disc = smoothstep(0.99905, 0.99925, toMoon);
    // Soft grey seas, so the disc is not a flat circle.
    float seas = 0.82 + 0.18 * sin(direction.x * 90.0 + 1.3) * sin(direction.y * 70.0) * sin(direction.z * 60.0 + 0.7);
    color = mix(color, starlight * seas, disc);
    color += starlight * (0.3 * pow(max(toMoon, 0.0), 900.0) + 0.09 * pow(max(toMoon, 0.0), 60.0)) * (1.0 - disc);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

// The hub's night sky: a field of twinkling stars and a moon, near-black
// overhead with a low warm band at the horizon so the monuments read as
// silhouettes from across the hub.
export default function Sky() {
  const uniforms = useMemo(
    () => ({
      horizon: { value: new Color(HORIZON) },
      zenith: { value: new Color(ZENITH) },
      starlight: { value: new Color('#f3efe3') },
      moonDirection: { value: MOON_DIRECTION },
      time: { value: 0 },
    }),
    [],
  )
  const material = useRef()
  useFrame(({ clock }) => {
    material.current.uniforms.time.value = clock.elapsedTime
  })
  return (
    <mesh scale={300}>
      <sphereGeometry args={[1, 48, 24]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  )
}
