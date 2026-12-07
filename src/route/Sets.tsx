 
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard } from '@react-three/drei'
import * as THREE from 'three'
import { sideAt } from './path'
import { look } from './sky'
import { facades, facadeBox, curbMat } from './materials'
import { makeWaves, makeGlow } from './textures'

const waveTex = makeWaves()

const AMBER = '#ffb347'

type V3 = [number, number, number]
const pos = (u: number, off: number): V3 => {
  const v = sideAt(u, off)
  return [v.x, v.y, v.z]
}

const stone = new THREE.MeshStandardMaterial({ color: '#b9b3a6', roughness: 0.85 })
const roofMat = new THREE.MeshStandardMaterial({ color: '#5a4b44', roughness: 0.8 })

export const Campus = () => {
  const p = pos(0.28, -13)
  const main = useMemo(() => facadeBox(14, 8, 6, 0), [])
  const wing = useMemo(() => facadeBox(6, 5.5, 5, 0.3), [])
  return (
    <group position={p} rotation={[0, 0.7, 0]}>
      <mesh position={[0, 4, 0]} geometry={main} material={facades[0]} castShadow receiveShadow />
      <mesh position={[-10, 2.75, 0.5]} geometry={wing} material={facades[2]} castShadow receiveShadow />
      <mesh position={[10, 2.75, 0.5]} geometry={wing} material={facades[2]} castShadow receiveShadow />
      <mesh position={[0, 8.3, 0]} material={roofMat} castShadow><boxGeometry args={[14.8, 0.6, 6.8]} /></mesh>
      <mesh position={[0, 9.4, 0]} material={roofMat} castShadow><boxGeometry args={[4.6, 1.8, 4.6]} /></mesh>
      <mesh position={[0, 0.25, 4.2]} material={stone} receiveShadow><boxGeometry args={[8, 0.5, 3]} /></mesh>
      <mesh position={[0, 0.65, 3.6]} material={stone} receiveShadow><boxGeometry args={[7, 0.3, 1.8]} /></mesh>
      {[-3, -1, 1, 3].map((x) => (
        <mesh key={x} position={[x, 3.4, 3.8]} material={stone} castShadow><cylinderGeometry args={[0.3, 0.34, 5.6, 12]} /></mesh>
      ))}
      <mesh position={[0, 6.4, 3.8]} material={stone} castShadow><boxGeometry args={[7.6, 0.5, 1.4]} /></mesh>
    </group>
  )
}

const waterMat = new THREE.MeshStandardMaterial({ color: '#1d6a86', metalness: 0.55, roughness: 0.12, bumpMap: waveTex, bumpScale: 2.2 })

export const Kochi = () => {
  const water = pos(0.42, 16)
  const boats = useRef<THREE.Group>(null)
  useFrame((s) => { waveTex.offset.set(s.clock.elapsedTime * 0.01, s.clock.elapsedTime * 0.03); if (boats.current) boats.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.06 })
  return (
    <group>
      <mesh position={[water[0], 0.02, water[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 60]} /><primitive object={waterMat} attach="material" />
      </mesh>
      <group ref={boats}>
        {[-6, 2, 9].map((dz, i) => (
          <group key={i} position={[water[0] - 6 + i * 3, 0.15, water[2] + dz]} rotation={[0, i, 0]}>
            <mesh><boxGeometry args={[3, 0.4, 1]} /><meshStandardMaterial color="#59341a" flatShading /></mesh>
            <mesh position={[0, 1.2, 0]}><coneGeometry args={[0.7, 1.8, 3]} /><meshStandardMaterial color="#e8dcc0" flatShading /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

export const City = ({ count }: { count: number }) => {
  const blocks = useMemo(() => {
    const out: { p: V3; w: number; h: number; d: number; seed: number; geo: THREE.BufferGeometry; roof: V3; ry: number }[] = []
    for (let i = 0; i < count; i++) {
      const u = 0.57 + (i / count) * 0.16
      const side = i % 2 === 0 ? 1 : -1
      const off = side * (9.5 + ((i * 37) % 7))
      const h = 7 + ((i * 53) % 19)
      const w = 4.6 + (i % 3) * 1.1, d = 4.4 + ((i * 2) % 3)
      const v = sideAt(u, off)
      out.push({ p: [v.x, h / 2, v.z], w, h, d, seed: i, geo: facadeBox(w, h, d, (i % 4) * 0.25), roof: [0, h / 2 + 0.25, 0], ry: 0 })
    }
    return out
  }, [count])
  return <>{blocks.map((b) => (
    <group key={b.seed} position={b.p}>
      <mesh geometry={b.geo} material={facades[b.seed % facades.length]} castShadow receiveShadow />
      <mesh position={b.roof} castShadow><boxGeometry args={[b.w * 1.04, 0.5, b.d * 1.04]} /><meshStandardMaterial color="#4a4a48" roughness={0.9} /></mesh>
      {b.seed % 3 === 0 && <mesh position={[b.w * 0.2, b.h / 2 + 1.1, 0]} castShadow><cylinderGeometry args={[0.8, 0.8, 1.6, 12]} /><meshStandardMaterial color="#6b5a48" roughness={0.8} /></mesh>}
      {b.seed % 4 === 1 && <mesh position={[-b.w * 0.25, b.h / 2 + 1.6, 0]} castShadow><boxGeometry args={[0.1, 2.6, 0.1]} /><meshStandardMaterial color="#222" metalness={0.8} roughness={0.4} /></mesh>}
    </group>
  ))}</>
}

const wall = new THREE.MeshStandardMaterial({ color: '#cfc8b8', roughness: 0.9 })
const shutter = new THREE.MeshStandardMaterial({ color: '#6b7078', roughness: 0.45, metalness: 0.7 })
const sign = new THREE.MeshStandardMaterial({ color: '#2b1d12', emissive: new THREE.Color(AMBER), emissiveIntensity: 0.7 })

export const Shop = () => {
  const p = pos(0.745, 11)
  return (
    <group position={p} rotation={[0, 0.25, 0]}>
      <mesh position={[0, 2, 0]} material={wall} castShadow receiveShadow><boxGeometry args={[9, 4, 5]} /></mesh>
      <mesh position={[0, 4.15, 0]} material={roofMat} castShadow><boxGeometry args={[9.6, 0.3, 5.6]} /></mesh>
      {[-2.8, 0, 2.8].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.35, -2.55]} material={shutter}><boxGeometry args={[2.3, 2.5, 0.12]} /></mesh>
          {[0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map((y) => (
            <mesh key={y} position={[x, 0.1 + y, -2.63]} material={curbMat}><boxGeometry args={[2.3, 0.04, 0.05]} /></mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 3.35, -2.7]} material={sign}><boxGeometry args={[7.2, 0.7, 0.12]} /></mesh>
      <mesh position={[0, 2.78, -3.1]} rotation={[0.25, 0, 0]} material={roofMat} castShadow><boxGeometry args={[8.6, 0.12, 1.4]} /></mesh>
      <pointLight position={[0, 2.2, -4.5]} color={AMBER} intensity={25} distance={14} />
    </group>
  )
}

const BLOCKS = [
  { y: 5.3, h: 0.7, w: 7, c: '#ffb347' },
  { y: 3.9, h: 1.7, w: 7, c: '#2b3a5c' },
  { y: 2.5, h: 0.9, w: 3.3, c: '#3a4660', x: -1.8 },
  { y: 2.5, h: 0.9, w: 3.3, c: '#3a4660', x: 1.8 },
  { y: 1.3, h: 0.7, w: 7, c: '#ffb347' },
]

// a landing page assembling itself, section by section, on a browser window
export const Builder = () => {
  const blocks = useRef<(THREE.Mesh | null)[]>([])
  const p = pos(0.985, 0)
  useFrame((s) => {
    const t = s.clock.elapsedTime % 8
    blocks.current.forEach((m, i) => {
      if (!m) return
      const k = Math.min(Math.max((t - i * 0.8) / 0.7, 0), 1)
      const e = 1 - Math.pow(1 - k, 3)
      const fade = t > 7 ? 1 - (t - 7) : 1
      m.scale.set(Math.max(e, 0.001), 1, 1)
      m.position.z = 0.2 + (1 - e) * 1.2
      ;(m.material as THREE.MeshStandardMaterial).opacity = e * fade
    })
  })
  return (
    <group position={p}>
      <Billboard lockX lockZ position={[-2.6, 0.6, 0]}>
        <mesh position={[0, 3.6, 0]}><boxGeometry args={[8, 6.4, 0.2]} /><meshStandardMaterial color="#10121a" roughness={0.6} /></mesh>
        <mesh position={[0, 6.55, 0.12]}><boxGeometry args={[8, 0.5, 0.1]} /><meshStandardMaterial color="#1c202b" /></mesh>
        {[-3.55, -3.2, -2.85].map((x, i) => (
          <mesh key={x} position={[x, 6.55, 0.2]}><circleGeometry args={[0.1, 16]} /><meshBasicMaterial color={['#ff6b5e', '#ffbd44', '#4ad66d'][i]} /></mesh>
        ))}
        {[[0, 0.1, 8, 0.06], [0, 7.1, 8, 0.06], [-4, 3.6, 0.06, 7], [4, 3.6, 0.06, 7]].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y + 0, 0.15]}><boxGeometry args={[w, h, 0.08]} /><meshBasicMaterial color={AMBER} toneMapped={false} /></mesh>
        ))}
        {BLOCKS.map((b, i) => (
          <mesh key={i} ref={(m) => { blocks.current[i] = m }} position={[b.x ?? 0, b.y, 0.2]}>
            <boxGeometry args={[b.w, b.h, 0.12]} />
            <meshStandardMaterial color={b.c} emissive={b.c} emissiveIntensity={0.5} transparent opacity={0} />
          </mesh>
        ))}
      </Billboard>
      <pointLight position={[0, 4, 6]} color={AMBER} intensity={30} distance={22} />
    </group>
  )
}

const glowTex = makeGlow()

export const Horizon = () => {
  const p = pos(1, 0)
  const ref = useRef<THREE.Group>(null)
  useFrame(() => { if (ref.current) ref.current.visible = look.night > 0.9 })
  return (
    <group ref={ref} position={[p[0], 36, p[2] - 80]}>
      <mesh><sphereGeometry args={[8, 32, 32]} /><meshBasicMaterial color="#ffd27a" fog={false} /></mesh>
      <sprite scale={[80, 80, 1]}><spriteMaterial map={glowTex} color="#ffb347" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>
    </group>
  )
}
