import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'

function SpinningCube() {
  const ref = useRef()
  useFrame((_, delta) => {
    ref.current.rotation.x += delta * 0.6
    ref.current.rotation.y += delta * 0.9
  })
  return (
    <mesh ref={ref}>
      <boxGeometry args={[1.5, 1.5, 1.5]} />
      <meshStandardMaterial color="#b9b2a3" />
    </mesh>
  )
}

export default function Hub() {
  return (
    <div className="h-full w-full bg-void">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} />
        <SpinningCube />
      </Canvas>
    </div>
  )
}
