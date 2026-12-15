import { useMemo } from 'react'
import { DoubleSide, Vector2 } from 'three'
import { STRUCTURES } from './layout.js'

// Placeholder monuments built from primitives (Brief §7.2). Each is modelled
// around its own origin with its front on local +Z, matching layout.js.

const SHADOW = '#0d0b09'

function Stone({ color, ...props }) {
  return <meshStandardMaterial color={color} roughness={0.92} metalness={0} flatShading {...props} />
}

function Colosseum() {
  const radius = 11
  const piers = 22
  const tiers = [
    { y: 0, height: 5, from: 0, to: 1 },
    { y: 5, height: 4.5, from: 0, to: 1 },
    // Only part of the top tier survives, which gives the broken skyline.
    { y: 9.5, height: 4.5, from: 0.2, to: 0.7 },
  ]
  const color = '#b9ad98'
  return (
    <group>
      {tiers.map((tier) => {
        const arc = (tier.to - tier.from) * Math.PI * 2
        const start = tier.from * Math.PI * 2
        return (
          <group key={tier.y}>
            {Array.from({ length: piers }, (_, i) => {
              const fraction = (i + 0.5) / piers
              if (fraction < tier.from || fraction > tier.to) return null
              const angle = fraction * Math.PI * 2
              return (
                <mesh
                  key={i}
                  position={[Math.sin(angle) * radius, tier.y + (tier.height - 0.9) / 2, Math.cos(angle) * radius]}
                  rotation-y={angle}
                >
                  <boxGeometry args={[1.5, tier.height - 0.9, 1.5]} />
                  <Stone color={color} />
                </mesh>
              )
            })}
            <mesh position-y={tier.y + tier.height - 0.45}>
              <cylinderGeometry args={[radius + 0.8, radius + 0.8, 0.9, 44, 1, true, start, arc]} />
              <Stone color={color} side={DoubleSide} />
            </mesh>
            <mesh position-y={tier.y + tier.height} rotation-x={-Math.PI / 2}>
              <ringGeometry args={[radius - 0.8, radius + 0.8, 44, 1, start - Math.PI / 2, arc]} />
              <Stone color={color} side={DoubleSide} />
            </mesh>
          </group>
        )
      })}
      <mesh position-y={4.75}>
        <cylinderGeometry args={[radius - 0.85, radius - 0.85, 9.5, 44, 1, true]} />
        <meshStandardMaterial color={SHADOW} roughness={1} side={DoubleSide} />
      </mesh>
    </group>
  )
}

function Temple() {
  const color = '#a8744c'
  const profile = useMemo(
    () =>
      [
        [5.9, 0],
        [5.7, 2.2],
        [5.1, 5],
        [4.1, 7.8],
        [2.9, 10],
        [2, 11.6],
        [2, 12],
        [0, 12],
      ].map(([r, y]) => new Vector2(r, y)),
    [],
  )
  const columns = [-4.9, -1.9, 1.9, 4.9].flatMap((x) => [2.4, 7.6].map((z) => [x, z]))
  return (
    <group>
      <mesh position={[0, 0.5, -0.75]}>
        <boxGeometry args={[17, 1, 19.5]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[0, 1.3, -0.75]}>
        <boxGeometry args={[15.4, 0.6, 17.9]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[0, 0.4, 9.6]}>
        <boxGeometry args={[5, 0.8, 1.4]} />
        <Stone color={color} />
      </mesh>

      {/* Sanctum and the curved tower above it */}
      <mesh position={[0, 4.1, -5]}>
        <boxGeometry args={[8.4, 5, 8.4]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[0, 6.6, -5]} rotation-y={Math.PI / 4}>
        <latheGeometry args={[profile, 4]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[0, 19.2, -5]} scale={[1, 0.4, 1]}>
        <sphereGeometry args={[2.3, 12, 8]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[0, 20.9, -5]}>
        <coneGeometry args={[0.55, 2.2, 8]} />
        <Stone color={color} />
      </mesh>

      {/* Pillared hall in front */}
      {columns.map(([x, z]) => (
        <group key={`${x}:${z}`} position={[x, 1.6, z]}>
          <mesh position-y={2.2}>
            <cylinderGeometry args={[0.45, 0.55, 4.4, 8]} />
            <Stone color={color} />
          </mesh>
          <mesh position-y={4.2}>
            <boxGeometry args={[1.4, 0.4, 1.4]} />
            <Stone color={color} />
          </mesh>
        </group>
      ))}
      {[
        [12, 6.4, 7.8],
        [9.4, 7.2, 5.8],
        [6.6, 8, 3.6],
      ].map(([width, y, depth]) => (
        <mesh key={y} position={[0, y, 5]}>
          <boxGeometry args={[width, 0.8, depth]} />
          <Stone color={color} />
        </mesh>
      ))}
      <mesh position={[0, 3.6, 0.1]}>
        <boxGeometry args={[10, 4, 1.8]} />
        <meshStandardMaterial color={SHADOW} roughness={1} />
      </mesh>
    </group>
  )
}

function Pyramid() {
  const color = '#c2a56d'
  const pylon = (x) => (
    <mesh key={x} position={[x, 3.6, 9.6]} rotation-y={Math.PI / 4}>
      <cylinderGeometry args={[1.7, 2.3, 7.2, 4]} />
      <Stone color={color} />
    </mesh>
  )
  const obelisk = (x) => (
    <group key={x} position={[x, 0, 14]} rotation-y={Math.PI / 4}>
      <mesh position-y={3.6}>
        <cylinderGeometry args={[0.42, 0.72, 7.2, 4]} />
        <Stone color={color} />
      </mesh>
      <mesh position-y={7.75}>
        <coneGeometry args={[0.42, 1.1, 4]} />
        <Stone color={color} />
      </mesh>
    </group>
  )
  return (
    <group>
      <mesh position={[0, 8, -1]} rotation-y={Math.PI / 4}>
        <coneGeometry args={[13, 16, 4]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[-14.5, 3.2, -4]} rotation-y={Math.PI / 4}>
        <coneGeometry args={[5.1, 6.4, 4]} />
        <Stone color={color} />
      </mesh>
      {[-4.1, 4.1].map(pylon)}
      <mesh position={[0, 6.2, 9.6]}>
        <boxGeometry args={[6.4, 1.2, 2.2]} />
        <Stone color={color} />
      </mesh>
      <mesh position={[0, 2.8, 9.2]}>
        <boxGeometry args={[5, 5.6, 1.6]} />
        <meshStandardMaterial color={SHADOW} roughness={1} />
      </mesh>
      {[-10.5, 10.5].map(obelisk)}
    </group>
  )
}

function Villa() {
  const stucco = '#cdb898'
  const terracotta = '#9a5536'
  const cypress = '#1e2b1f'
  // A four-sided cone with radius 1 has a base whose half-width is 1/√2.
  const hipped = (width, depth) => [width / Math.SQRT2, 1, depth / Math.SQRT2]
  return (
    <group>
      <mesh position={[0, 3.5, -1]}>
        <boxGeometry args={[18, 7, 9]} />
        <Stone color={stucco} />
      </mesh>
      <group position={[0, 8.1, -1]} scale={hipped(19.4, 10.4)}>
        <mesh rotation-y={Math.PI / 4}>
          <coneGeometry args={[1, 2.2, 4]} />
          <Stone color={terracotta} />
        </mesh>
      </group>

      {/* Loggia: a row of columns under a lean-to roof */}
      {[-8, -5, -2, 2, 5, 8].map((x) => (
        <mesh key={x} position={[x, 2.1, 5.8]}>
          <cylinderGeometry args={[0.34, 0.4, 4.2, 10]} />
          <Stone color={stucco} />
        </mesh>
      ))}
      <mesh position={[0, 4.5, 5.8]}>
        <boxGeometry args={[17.4, 0.6, 0.9]} />
        <Stone color={stucco} />
      </mesh>
      <mesh position={[0, 5.15, 4.7]} rotation-x={0.3}>
        <boxGeometry args={[18, 0.25, 3.4]} />
        <Stone color={terracotta} />
      </mesh>

      {/* Campanile */}
      <mesh position={[-12, 5.5, -1]}>
        <boxGeometry args={[3.2, 11, 3.2]} />
        <Stone color={stucco} />
      </mesh>
      <mesh position={[-12, 12.2, -1]} rotation-y={Math.PI / 4}>
        <coneGeometry args={[2.6, 2.4, 4]} />
        <Stone color={terracotta} />
      </mesh>

      {[-13.5, 13.5].map((x) => (
        <mesh key={x} position={[x, 4.6, 9]}>
          <coneGeometry args={[1.15, 9.2, 9]} />
          <Stone color={cypress} />
        </mesh>
      ))}

      <mesh position={[0, 2.4, 3.3]}>
        <boxGeometry args={[4, 4.8, 0.6]} />
        <meshStandardMaterial color={SHADOW} roughness={1} />
      </mesh>
    </group>
  )
}

const COMPONENTS = { colosseum: Colosseum, temple: Temple, pyramid: Pyramid, villa: Villa }

export function Structure({ type }) {
  if (!STRUCTURES[type]) throw new Error(`Unknown structure: ${type}`)
  const Component = COMPONENTS[type]
  return <Component />
}
