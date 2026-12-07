/* eslint-disable react-hooks/immutability -- per-frame three.js mutation inside useFrame is intentional */
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { curve, at } from './path'
import { state, vis } from './state'
import { look, updateLook, winAmber, winBlue } from './sky'
import { Rain, Stars } from './Weather'
import { Campus, Kochi, City, Shop, Builder, Horizon } from './Sets'
import { SkyDome } from './SkyDome'
import { roadMat, groundMat, walkMat, curbMat, lampHeadMat, poleMat, facades } from './materials'
import { Env } from './Env'
import { Trees } from './Trees'
import { Post } from './Post'
import { sideAt } from './path'

const DAY_WIN = new THREE.Color('#9fb2c4')
const DAY_WIN2 = new THREE.Color('#b8cde0')
const NIGHT_WIN = new THREE.Color('#ffb347')
const NIGHT_WIN2 = new THREE.Color('#7fd6ff')

const ribbon = (offA: number, yA: number, offB: number, yB: number, uvScale: number, N = 700) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  let dist = 0, prev: THREE.Vector3 | null = null
  for (let i = 0; i <= N; i++) {
    const u = i / N
    const c = curve.getPointAt(u)
    const t = curve.getTangentAt(u)
    const n = new THREE.Vector3(-t.z, 0, t.x).normalize()
    if (prev) dist += c.distanceTo(prev)
    prev = c
    pos.push(c.x + n.x * offA, yA, c.z + n.z * offA, c.x + n.x * offB, yB, c.z + n.z * offB)
    uv.push(0, dist / uvScale, 1, dist / uvScale)
    if (i < N) { const k = i * 2; if (offB < offA) idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); else idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const Lamps = () => {
  const poles = useRef<THREE.InstancedMesh>(null)
  const heads = useRef<THREE.InstancedMesh>(null)
  const spots = useMemo(() => {
    const out: { x: number; z: number; r: number }[] = []
    for (let u = 0.04, i = 0; u < 0.99; u += 0.022, i++) {
      const side = i % 2 === 0 ? 1 : -1
      const v = sideAt(u, side * 4.0)
      const t = curve.getTangentAt(u)
      out.push({ x: v.x, z: v.z, r: Math.atan2(t.x, t.z) })
    }
    return out
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    spots.forEach((s, i) => {
      e.set(0, s.r, 0); q.setFromEuler(e)
      poles.current?.setMatrixAt(i, m.compose(new THREE.Vector3(s.x, 2.6, s.z), q, new THREE.Vector3(1, 1, 1)))
      heads.current?.setMatrixAt(i, m.compose(new THREE.Vector3(s.x, 5.3, s.z), q, new THREE.Vector3(1, 1, 1)))
    })
    if (poles.current) poles.current.instanceMatrix.needsUpdate = true
    if (heads.current) heads.current.instanceMatrix.needsUpdate = true
  }, [spots])
  return (
    <>
      <instancedMesh ref={poles} args={[undefined, undefined, spots.length]} material={poleMat} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 5.2, 8]} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, spots.length]} material={lampHeadMat}>
        <boxGeometry args={[0.5, 0.12, 0.3]} />
      </instancedMesh>
    </>
  )
}

const Road = () => {
  const { geo, curbL, curbR, walkL, walkR, dashes } = useMemo(() => {
    const d: { p: THREE.Vector3; r: number }[] = []
    for (let i = 0; i <= 700; i += 6) {
      const u = i / 700, p = curve.getPointAt(u), t = curve.getTangentAt(u)
      d.push({ p: new THREE.Vector3(p.x, 0.045, p.z), r: Math.atan2(t.x, t.z) })
    }
    return {
      geo: ribbon(2.4, 0.02, -2.4, 0.02, 4.8),
      curbL: ribbon(2.4, 0.02, 2.4, 0.14, 2), curbR: ribbon(-2.4, 0.14, -2.4, 0.02, 2),
      walkL: ribbon(2.4, 0.14, 4.4, 0.14, 4), walkR: ribbon(-4.4, 0.14, -2.4, 0.14, 4),
      dashes: d,
    }
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={roadMat} receiveShadow />
      <mesh geometry={curbL} material={curbMat} /><mesh geometry={curbR} material={curbMat} />
      <mesh geometry={walkL} material={walkMat} receiveShadow /><mesh geometry={walkR} material={walkMat} receiveShadow />
      {dashes.map((d, i) => (
        <mesh key={i} position={d.p} rotation={[0, d.r, 0]}>
          <boxGeometry args={[0.14, 0.015, 1.4]} /><meshStandardMaterial color="#f2b450" roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

const Rig = ({ amb, dir, mobile }: { amb: React.RefObject<THREE.AmbientLight | null>; dir: React.RefObject<THREE.DirectionalLight | null>; mobile: boolean }) => {
  const { camera, scene } = useThree()
  const light = useMemo(() => new THREE.PointLight('#ffb347', 40, 30), [])
  useEffect(() => { const d = dir.current; if (d) { scene.add(d.target); return () => { scene.remove(d.target) } } }, [scene, dir])
  useFrame((s, dt) => {
    // clamped so one long frame never makes the camera lurch
    state.p += (state.target - state.p) * Math.min(1, Math.min(dt, 0.05) * 3)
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
    groundMat.color.copy(look.ground).multiplyScalar(1.9)
    const wet = state.weather ? vis(p, 0.3, 0.53, 0.04) : 0
    roadMat.color.setScalar((1.15 - 0.45 * look.night) * (1 - 0.4 * wet)) // wet asphalt is darker
    walkMat.color.setScalar(1.1 - 0.5 * look.night)
    roadMat.roughness = 1 - 0.42 * wet // shiny in the rain, but not a mirror
    lampHeadMat.emissiveIntensity = 0.2 + look.night * 7
    facades.forEach((f) => { f.emissiveIntensity = look.night * 1.5 })
    light.intensity = look.head
    if (amb.current) { amb.current.color.copy(look.amb); amb.current.intensity = look.ambI }
    if (dir.current) {
      const d = dir.current
      d.castShadow = state.fx >= 1 && !mobile
      d.color.copy(look.dir); d.intensity = look.dirI
      // low sun at dawn/dusk, high at noon; shadow frustum follows the camera
      const el = 8 + 18 * look.sun
      d.position.set(pos.x + 14, el, pos.z - 6)
      d.target.position.set(look2.x, 0, look2.z)
      d.target.updateMatrixWorld()
    }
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
  const frames = useRef(0)
  useFrame(() => {
    const p = state.p
    // first frames draw every place once, so shaders and textures are ready before any scroll
    const warm = frames.current++ < 4
    if (gCampus.current) gCampus.current.visible = warm || p < 0.42
    if (gKochi.current) gKochi.current.visible = warm || (p > 0.31 && p < 0.62)
    if (gCity.current) gCity.current.visible = warm || (p > 0.5 && p < 0.86)
    if (gShop.current) gShop.current.visible = warm || (p > 0.56 && p < 0.9)
    if (gBuilder.current) gBuilder.current.visible = warm || (p > 0.72 && p < 0.935)
  })
  return (
    <>
      <color attach="background" args={['#efb48c']} />
      <fog attach="fog" args={['#efb48c', 6, mobile ? 60 : 95]} />
      <ambientLight ref={amb} intensity={0.5} />
      <directionalLight ref={dir} position={[10, 20, 5]} intensity={1.4} castShadow={!mobile}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-28} shadow-camera-right={28} shadow-camera-top={28} shadow-camera-bottom={-28}
        shadow-camera-near={1} shadow-camera-far={90} shadow-bias={-0.0004} shadow-normalBias={0.06} />
      <Env mobile={mobile} />
      {!mobile && <Post />}
      <Lamps />
      <Trees mobile={mobile} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -90]} material={groundMat} receiveShadow>
        <planeGeometry args={[400, 400]} />
      </mesh>
      <Road />
      <group ref={gCampus}><Campus /></group>
      <group ref={gKochi}><Kochi /></group>
      <group ref={gCity}><City count={mobile ? 14 : 30} /></group>
      <group ref={gShop}><Shop /></group>
      <group ref={gBuilder}><Builder /></group>
      <Horizon />
      <SkyDome />
      <Rain count={mobile ? 250 : 600} />
      <Stars count={mobile ? 150 : 350} />
      <Rig amb={amb} dir={dir} mobile={mobile} />
    </>
  )
}
