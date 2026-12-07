/* eslint-disable react-hooks/immutability -- per-frame three.js mutation inside useFrame is intentional */
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { curve, at } from './path'
import { state } from './state'
import { look, updateLook, winAmber, winBlue } from './sky'
import { Rain, Clouds, Stars, Sun } from './Weather'
import { Campus, Kochi, City, Shop, Builder, Horizon } from './Sets'

const roadMat = new THREE.MeshStandardMaterial({ color: '#1b1d24', side: THREE.DoubleSide, roughness: 0.9 })
const groundMat = new THREE.MeshStandardMaterial({ color: '#10131a' })
const DAY_WIN = new THREE.Color('#9fb2c4')
const DAY_WIN2 = new THREE.Color('#b8cde0')
const NIGHT_WIN = new THREE.Color('#ffb347')
const NIGHT_WIN2 = new THREE.Color('#7fd6ff')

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
      <mesh geometry={geo} material={roadMat} />
      {dashes.map((d, i) => (
        <mesh key={i} position={d.p} rotation={[0, d.r, 0]}>
          <boxGeometry args={[0.15, 0.02, 1.4]} /><meshBasicMaterial color="#ffb347" />
        </mesh>
      ))}
    </group>
  )
}

const Rig = ({ amb, dir }: { amb: React.RefObject<THREE.AmbientLight | null>; dir: React.RefObject<THREE.DirectionalLight | null> }) => {
  const { camera, scene } = useThree()
  const light = useMemo(() => new THREE.PointLight('#ffb347', 40, 30), [])
  useFrame((s, dt) => {
    state.p += (state.target - state.p) * Math.min(1, dt * 3)
    const p = Math.min(Math.max(state.p, 0), 1)
    const pos = at(p)
    const look2 = at(Math.min(p + 0.015, 1))
    camera.position.set(pos.x, pos.y + Math.sin(s.clock.elapsedTime * 1.3) * 0.03, pos.z)
    look2.y = 1.5
    camera.lookAt(look2)
    light.position.set(look2.x, 2.5, look2.z)
    updateLook(p)
    const mist = state.weather ? look.fogNear : Math.max(look.fogNear, 12)
    ;(scene.background as THREE.Color).copy(look.bg)
    const fog = scene.fog as THREE.Fog
    fog.color.copy(look.bg)
    fog.near = mist
    groundMat.color.copy(look.ground)
    roadMat.color.copy(look.road)
    light.intensity = look.head
    if (amb.current) { amb.current.color.copy(look.amb); amb.current.intensity = look.ambI }
    if (dir.current) { dir.current.color.copy(look.dir); dir.current.intensity = look.dirI }
    winAmber.color.copy(DAY_WIN).lerp(NIGHT_WIN, look.night)
    winBlue.color.copy(DAY_WIN2).lerp(NIGHT_WIN2, look.night)
  })
  return <primitive object={light} />
}

export const Scene = ({ mobile }: { mobile: boolean }) => {
  const amb = useRef<THREE.AmbientLight>(null)
  const dir = useRef<THREE.DirectionalLight>(null)
  const gCampus = useRef<THREE.Group>(null)
  const gKochi = useRef<THREE.Group>(null)
  const gCity = useRef<THREE.Group>(null)
  const gShop = useRef<THREE.Group>(null)
  const gBuilder = useRef<THREE.Group>(null)
  // show each place only near its own stretch of road, so no city skyline spoils the Kochi scene
  useFrame(() => {
    const p = state.p
    if (gCampus.current) gCampus.current.visible = p < 0.42
    if (gKochi.current) gKochi.current.visible = p > 0.22 && p < 0.62
    if (gCity.current) gCity.current.visible = p > 0.5 && p < 0.86
    if (gShop.current) gShop.current.visible = p > 0.56 && p < 0.9
    if (gBuilder.current) gBuilder.current.visible = p > 0.72
  })
  return (
    <>
      <color attach="background" args={['#efb48c']} />
      <fog attach="fog" args={['#efb48c', 6, mobile ? 45 : 60]} />
      <ambientLight ref={amb} intensity={1.3} />
      <directionalLight ref={dir} position={[10, 20, 5]} intensity={1.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -90]} material={groundMat}>
        <planeGeometry args={[400, 400]} />
      </mesh>
      <Road />
      <group ref={gCampus}><Campus /></group>
      <group ref={gKochi}><Kochi /></group>
      <group ref={gCity}><City count={mobile ? 14 : 30} /></group>
      <group ref={gShop}><Shop /></group>
      <group ref={gBuilder}><Builder /></group>
      <Horizon />
      <Sun />
      <Clouds />
      <Rain count={mobile ? 250 : 600} />
      <Stars count={mobile ? 150 : 350} />
      <Rig amb={amb} dir={dir} />
    </>
  )
}
