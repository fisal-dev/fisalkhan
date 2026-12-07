import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { Scene } from './Scene'
import { state } from './state'

const mobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 800px)').matches
const MAX_DPR = mobile ? 1.25 : 1.5

// Steps resolution down first, then effects, when the frame rate stays low.
const Stage = () => {
  const [dpr, setDpr] = useState(MAX_DPR)
  return (
    <Canvas dpr={dpr} camera={{ fov: 62, near: 0.1, far: 200, position: [0, 1.7, 10] }}
      shadows gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}>
      <PerformanceMonitor bounds={() => [40, 200]} flipflops={3}
        onDecline={() => {
          if (dpr > 1) setDpr((d) => Math.max(1, d - 0.25))
          else if (state.fx > 0) state.fx -= 1
        }}
        onIncline={() => setDpr((d) => Math.min(MAX_DPR, d + 0.25))}
        onFallback={() => { state.fx = Math.min(state.fx, 1); setDpr(1) }} />
      <Scene mobile={mobile} />
    </Canvas>
  )
}

export default Stage
