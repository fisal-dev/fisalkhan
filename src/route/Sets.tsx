 
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sideAt } from './path'
import { look, winAmber, winBlue } from './sky'

const AMBER = '#ffb347'
const dark = '#14161c'

type V3 = [number, number, number]
const pos = (u: number, off: number): V3 => {
  const v = sideAt(u, off)
  return [v.x, v.y, v.z]
}

const Windows = ({ w, h, cols, rows, z }: { w: number; h: number; cols: number; rows: number; z: number }) => {
  const items = useMemo(() => {
    const out: V3[] = []
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if ((r * 7 + c * 3) % 4 !== 0) out.push([(c + 0.5) / cols * w - w / 2, (r + 0.5) / rows * h - h / 2, z])
    }
    return out
  }, [w, h, cols, rows, z])
  return <>{items.map((p, i) => (
    <mesh key={i} position={p} material={i % 5 === 0 ? winBlue : winAmber}>
      <boxGeometry args={[w / cols * 0.45, h / rows * 0.5, 0.05]} />
    </mesh>
  ))}</>
}

export const Campus = () => {
  const p = pos(0.28, -13)
  return (
    <group position={p} rotation={[0, 0.7, 0]}>
      <mesh position={[0, 3, 0]}><boxGeometry args={[12, 6, 5]} /><meshStandardMaterial color="#2a2f3a" flatShading /></mesh>
      <mesh position={[-8, 2, 0.5]}><boxGeometry args={[5, 4, 4]} /><meshStandardMaterial color="#232834" flatShading /></mesh>
      <mesh position={[8, 2, 0.5]}><boxGeometry args={[5, 4, 4]} /><meshStandardMaterial color="#232834" flatShading /></mesh>
      <mesh position={[0, 6.6, 0]}><boxGeometry args={[13, 0.5, 5.6]} /><meshStandardMaterial color="#3a4150" flatShading /></mesh>
      <group position={[0, 3, 2.55]}><Windows w={10} h={4} cols={7} rows={3} z={0} /></group>
      {[-4, -2, 2, 4].map((x) => (
        <mesh key={x} position={[x, 2, 3]}><cylinderGeometry args={[0.2, 0.2, 4, 6]} /><meshStandardMaterial color="#4a5163" /></mesh>
      ))}
    </group>
  )
}

export const Kochi = () => {
  const water = pos(0.42, 16)
  const boats = useRef<THREE.Group>(null)
  useFrame((s) => { if (boats.current) boats.current.position.y = Math.sin(s.clock.elapsedTime * 0.8) * 0.06 })
  return (
    <group>
      <mesh position={[water[0], 0.02, water[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 60]} /><meshStandardMaterial color="#0d2a3c" metalness={0.6} roughness={0.25} />
      </mesh>
      <group ref={boats}>
        {[-6, 2, 9].map((dz, i) => (
          <group key={i} position={[water[0] - 6 + i * 3, 0.15, water[2] + dz]} rotation={[0, i, 0]}>
            <mesh><boxGeometry args={[3, 0.4, 1]} /><meshStandardMaterial color="#59341a" flatShading /></mesh>
            <mesh position={[0, 1.2, 0]}><coneGeometry args={[0.7, 1.8, 3]} /><meshStandardMaterial color="#e8dcc0" flatShading /></mesh>
          </group>
        ))}
      </group>
      {[0.36, 0.4, 0.46, 0.5].map((u, i) => {
        const v = pos(u, -7 - (i % 2) * 3)
        return (
          <group key={u} position={v}>
            <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.15, 0.2, 4, 5]} /><meshStandardMaterial color="#4b3a2a" /></mesh>
            <mesh position={[0, 4.3, 0]}><coneGeometry args={[1.6, 1.2, 6]} /><meshStandardMaterial color="#1f5a3a" flatShading /></mesh>
          </group>
        )
      })}
    </group>
  )
}

export const City = ({ count }: { count: number }) => {
  const blocks = useMemo(() => {
    const out: { p: V3; s: V3; seed: number }[] = []
    for (let i = 0; i < count; i++) {
      const u = 0.57 + (i / count) * 0.16
      const side = i % 2 === 0 ? 1 : -1
      const off = side * (9 + ((i * 37) % 7))
      const h = 5 + ((i * 53) % 17)
      const v = sideAt(u, off)
      out.push({ p: [v.x, h / 2, v.z], s: [4 + (i % 3), h, 4 + ((i * 2) % 3)], seed: i })
    }
    return out
  }, [count])
  return <>{blocks.map((b) => (
    <group key={b.seed} position={b.p}>
      <mesh><boxGeometry args={b.s} /><meshStandardMaterial color={dark} flatShading /></mesh>
      <group position={[0, 0, b.s[2] / 2 + 0.03]}>
        <Windows w={b.s[0] * 0.8} h={b.s[1] * 0.85} cols={3} rows={Math.max(3, Math.floor(b.s[1] / 2))} z={0} />
      </group>
    </group>
  ))}</>
}

export const Shop = () => {
  const p = pos(0.745, 11)
  return (
    <group position={p}>
      <mesh position={[0, 1.5, 0]}><boxGeometry args={[7, 3, 4]} /><meshStandardMaterial color="#3b2b22" flatShading /></mesh>
      <mesh position={[0, 3.2, -0.3]}><boxGeometry args={[7.8, 0.4, 4.8]} /><meshStandardMaterial color="#5a4030" flatShading /></mesh>
      {[-2.2, 0, 2.2].map((x) => (
        <mesh key={x} position={[x, 1.2, -2.05]}><boxGeometry args={[1.8, 2.2, 0.1]} /><meshBasicMaterial color={AMBER} /></mesh>
      ))}
      <pointLight position={[0, 2, -4]} color={AMBER} intensity={25} distance={14} />
    </group>
  )
}

export const Builder = () => {
  const panels = useRef<THREE.Group>(null)
  const p = pos(0.87, -8)
  useFrame((s) => {
    panels.current?.children.forEach((c, i) => {
      c.position.y = 1 + ((s.clock.elapsedTime * 0.6 + i * 0.5) % 4)
      ;(c as THREE.Mesh).scale.setScalar(0.6 + 0.4 * Math.sin(s.clock.elapsedTime + i))
    })
  })
  return (
    <group position={p}>
      <mesh position={[0, 3, 0]}><boxGeometry args={[8, 6, 4]} /><meshBasicMaterial color="#7fd6ff" wireframe /></mesh>
      <group ref={panels}>
        {[-2.5, -0.8, 0.9, 2.5].map((x, i) => (
          <mesh key={i} position={[x, 1, 0]}><boxGeometry args={[1.4, 1.8, 0.1]} /><meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={0.6} /></mesh>
        ))}
      </group>
    </group>
  )
}

export const Horizon = () => {
  const p = pos(1, 0)
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => { if (ref.current) ref.current.visible = look.night > 0.9 })
  return (
    <mesh ref={ref} position={[p[0], 36, p[2] - 80]}>
      <sphereGeometry args={[10, 24, 24]} /><meshBasicMaterial color={AMBER} fog={false} />
    </mesh>
  )
}
