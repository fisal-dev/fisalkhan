import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Scene } from './Scene'

const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches

const Stage = () => (
  <Canvas dpr={[1, mobile ? 1.5 : 2]} camera={{ fov: 62, near: 0.1, far: 200, position: [0, 1.7, 10] }}
    shadows gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}>
    <Scene mobile={mobile} />
  </Canvas>
)

export default Stage
