import { Canvas } from '@react-three/fiber'
import { Scene } from './Scene'

const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches

const Stage = () => (
  <Canvas dpr={[1, mobile ? 1.5 : 2]} camera={{ fov: 62, near: 0.1, far: 200, position: [0, 1.7, 10] }}
    gl={{ antialias: !mobile, powerPreference: 'high-performance' }}>
    <Scene mobile={mobile} />
  </Canvas>
)

export default Stage
