/* eslint-disable react-hooks/immutability -- per-frame three.js mutation inside useFrame is intentional */
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { look } from './sky'
import { state, vis } from './state'
import { makeCloud, makeGlow } from './textures'

const rng = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }

export const Rain = ({ count }: { count: number }) => {
  const ref = useRef<THREE.LineSegments>(null)
  const geo = useMemo(() => {
    const rand = rng(7)
    const g = new THREE.BufferGeometry()
    const arr = new Float32Array(count * 6)
    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 50, y = rand() * 25, z = (rand() - 0.5) * 50
      arr.set([x, y, z, x, y - 0.8, z], i * 6)
    }
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [count])
  const { camera } = useThree()
  useFrame((_, dt) => {
    const m = ref.current
    if (!m) return
    const k = state.weather ? vis(state.p, 0.3, 0.53, 0.06) : 0
    m.visible = k > 0.01
    if (!m.visible) return
    ;(m.material as THREE.LineBasicMaterial).opacity = 0.45 * k
    const a = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      const j = i * 6
      let y = a.array[j + 1] - dt * 22
      if (y < 0) y += 25
      a.array[j + 1] = y
      a.array[j + 4] = y - 0.8
    }
    a.needsUpdate = true
    m.position.set(camera.position.x, 0, camera.position.z - 10)
  })
  return (
    <lineSegments ref={ref} geometry={geo} frustumCulled={false}>
      <lineBasicMaterial color="#cfe3f5" transparent opacity={0} fog={false} />
    </lineSegments>
  )
}

const TINT = new THREE.Color()
export const Clouds = () => {
  const g = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const texs = useMemo(() => [makeCloud(3), makeCloud(8), makeCloud(15)], [])
  const items = useMemo(() => Array.from({ length: 9 }, (_, i) => ({ x: (i - 4) * 36 + (i % 3) * 9, y: 30 + (i % 4) * 7, z: -70 - (i % 5) * 20, s: 46 + (i % 3) * 16, t: i % 3 })), [])
  const mats = useMemo(() => texs.map((t) => new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })), [texs])
  useFrame((s) => {
    if (!g.current) return
    const k = state.weather ? look.clouds : 0
    g.current.visible = k > 0.02
    const tint = TINT.set('#ffffff').lerp(look.bg, 0.35)
    mats.forEach((m) => { m.opacity = 0.95 * k; m.color.copy(tint).multiplyScalar(0.55 + 0.45 * (1 - look.night)) })
    g.current.position.set(camera.position.x + Math.sin(s.clock.elapsedTime * 0.02) * 8, 0, camera.position.z)
  })
  return (
    <group ref={g}>
      {items.map((c, i) => (
        <sprite key={i} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.5, 1]} material={mats[c.t]} />
      ))}
    </group>
  )
}

export const Stars = ({ count }: { count: number }) => {
  const ref = useRef<THREE.Points>(null)
  const { camera } = useThree()
  const geo = useMemo(() => {
    const rand = rng(11)
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const th = rand() * Math.PI * 2, ph = rand() * 1.2 + 0.15, r = 150
      arr.set([Math.cos(th) * Math.sin(ph) * r, Math.cos(ph) * r, Math.sin(th) * Math.sin(ph) * r], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [count])
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const k = Math.max(0, (look.night - 0.7) / 0.3)
    m.visible = k > 0.01
    ;(m.material as THREE.PointsMaterial).opacity = k
    m.position.copy(camera.position)
  })
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} transparent opacity={0} fog={false} />
    </points>
  )
}

export const Sun = () => {
  const ref = useRef<THREE.Group>(null)
  const glow = useMemo(() => makeGlow(), [])
  const { camera } = useThree()
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const k = look.sun
    m.visible = k > 0.02
    const p = state.p
    const elev = 6 + Math.sin(Math.min(p / 0.8, 1) * Math.PI) * 38 - (p > 0.6 ? (p - 0.6) * 60 : 0)
    const dir = new THREE.Vector3()
    camera.getWorldDirection(dir)
    dir.y = 0
    dir.normalize()
    m.position.set(camera.position.x + dir.x * 140, elev, camera.position.z + dir.z * 140)
    const col = p > 0.5 ? '#ff9a4a' : '#fff1c8'
    m.children.forEach((c) => {
      const mat = (c as THREE.Mesh | THREE.Sprite).material as THREE.MeshBasicMaterial | THREE.SpriteMaterial
      mat.color.set(col)
    })
    m.scale.setScalar(0.7 + k * 0.4)
  })
  return (
    <group ref={ref}>
      <mesh><sphereGeometry args={[6, 24, 24]} /><meshBasicMaterial fog={false} /></mesh>
      <sprite scale={[110, 110, 1]}><spriteMaterial map={glow} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></sprite>
    </group>
  )
}
