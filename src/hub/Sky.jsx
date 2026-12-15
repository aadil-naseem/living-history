import { useMemo } from 'react'
import { BackSide, Color } from 'three'

export const HORIZON = '#2b1e13'
export const ZENITH = '#0b0a08'

const vertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 horizon;
  uniform vec3 zenith;
  varying vec3 vDirection;
  void main() {
    float height = clamp(vDirection.y, 0.0, 1.0);
    float glow = pow(1.0 - height, 5.0);
    gl_FragColor = vec4(mix(zenith, horizon, glow), 1.0);
    #include <colorspace_fragment>
  }
`

// A dusk dome: near-black overhead, a low warm band at the horizon so the
// monuments read as silhouettes from across the hub.
export default function Sky() {
  const uniforms = useMemo(
    () => ({ horizon: { value: new Color(HORIZON) }, zenith: { value: new Color(ZENITH) } }),
    [],
  )
  return (
    <mesh scale={300}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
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
