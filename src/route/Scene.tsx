import { useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { curve, at } from './path'
import { state } from './state'
import { Campus, Kochi, City, Shop, Builder, Horizon } from './Sets'

const Road = () => {
  const { geo, dashes } = useMemo(() => {
    const N = 700
    const pos: number[] = []
    const idx: number[] = []
    const d: { p: THREE.Vector3; r: number }[] = []
    for (let i = 0; i <= N; i++) {
      const u = i / N
      const p = curve.getPointAt(u)
      const t = curve.getTangentAt(u)
      const n = new THREE.Vector3(-t.z, 0, t.x).normalize()
      pos.push(p.x + n.x * 2.4, 0.02, p.z + n.z * 2.4, p.x - n.x * 2.4, 0.02, p.z - n.z * 2.4)
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
      if (i % 6 === 0) d.push({ p: new THREE.Vector3(p.x, 0.04, p.z), r: Math.atan2(t.x, t.z) })
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    return { geo: g, dashes: d }
  }, [])
  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial color="#1b1d24" side={THREE.DoubleSide} roughness={0.9} /></mesh>
      {dashes.map((d, i) => (
        <mesh key={i} position={d.p} rotation={[0, d.r, 0]}>
          <boxGeometry args={[0.15, 0.02, 1.4]} /><meshBasicMaterial color="#ffb347" />
        </mesh>
      ))}
    </group>
  )
}

const Rig = () => {
  const { camera } = useThree()
  const light = useMemo(() => new THREE.PointLight('#ffb347', 40, 30), [])
  useFrame((s, dt) => {
    state.p += (state.target - state.p) * Math.min(1, dt * 3)
    const p = Math.min(Math.max(state.p, 0), 1)
    const pos = at(p)
    const look = at(Math.min(p + 0.015, 1))
    camera.position.set(pos.x, pos.y + Math.sin(s.clock.elapsedTime * 1.3) * 0.03, pos.z)
    look.y = 1.5
    camera.lookAt(look)
    light.position.set(look.x, 2.5, look.z)
  })
  return <primitive object={light} />
}

export const Scene = ({ mobile }: { mobile: boolean }) => (
  <>
    <color attach="background" args={['#07080c']} />
    <fog attach="fog" args={['#07080c', 12, mobile ? 45 : 60]} />
    <ambientLight intensity={1.1} color="#8aa0d0" />
    <directionalLight position={[10, 20, 5]} intensity={0.5} color="#a8b8ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -90]}>
      <planeGeometry args={[400, 400]} /><meshStandardMaterial color="#10131a" />
    </mesh>
    <Road />
    <Campus />
    <Kochi />
    <City count={mobile ? 14 : 30} />
    <Shop />
    <Builder />
    <Horizon />
    <Rig />
  </>
)
