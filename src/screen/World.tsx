import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { BEATS, MODELS } from './beats'
import { NIGHT, nowHour, phaseAt, type Mode, type Phase } from './time'

export const prog = { target: 0, p: 0 }
const SPACING = 600

// Blender is Z-up, three.js is Y-up: (x, y, z) -> (x, z, -y)
const b2t = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.z, -v.y)

const shots = BEATS.map((b) => {
  const loc = new THREE.Vector3(...b.loc)
  const e = new THREE.Euler(...b.rot.map((d) => (d * Math.PI) / 180) as [number, number, number], 'ZYX')
  const fwd = new THREE.Vector3(0, 0, -1).applyEuler(e)
  const index = MODELS.indexOf(b.model)
  const offset = new THREE.Vector3(index * SPACING, 0, 0)
  const start = b2t(loc).add(offset)
  const dir = b2t(fwd).normalize()
  const end = start.clone().addScaledVector(dir, b.dolly)
  const fov = (2 * Math.atan((18 * 9 / 16) / b.lens) * 180) / Math.PI
  return { start, end, dir, fov }
})


// The Blender window grid is procedural and is not exported to glTF, so rebuild it in the shader.
const windows = (mat: THREE.MeshStandardMaterial) => {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP = position;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLP;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        vec2 wc = vec2((vLP.x - vLP.z) * 0.5, vLP.y * 0.33);
        vec2 wf = fract(wc); vec2 wi = floor(wc);
        float wm = step(0.14, wf.x) * step(wf.x, 0.86) * step(0.18, wf.y) * step(wf.y, 0.82);
        float wh = fract(sin(dot(wi, vec2(12.9898, 78.233)) + wi.x * 7.31) * 43758.5453);
        totalEmissiveRadiance *= wm * step(0.45, wh);`)
  }
  mat.customProgramCacheKey = () => 'win'
}

const Model = ({ name, index, mats }: { name: string; index: number; mats: THREE.MeshStandardMaterial[] }) => {
  const { scene } = useGLTF(`/models/${name}.glb`)
  const obj = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const mat = (m.material as THREE.MeshStandardMaterial).clone()
      m.material = mat
      const lit = mat.emissive && (mat.emissive.r + mat.emissive.g + mat.emissive.b) > 0
      if (lit) {
        const tower = /^(a_|m_|bgm)/.test(mat.name)
        mat.userData.base = tower ? Math.min(mat.emissiveIntensity, 2.2) : Math.min(mat.emissiveIntensity, 1.4)
        mat.emissiveIntensity = mat.userData.base
        if (tower) windows(mat)
        mats.push(mat)
      }
    })
    return c
  }, [scene, mats])
  return <primitive object={obj} position={[index * SPACING, 0, 0]} />
}

const Rig = ({ mode }: { mode: Mode }) => {
  const { camera, scene } = useThree()
  const amb = useRef<THREE.AmbientLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const mats = useMemo<THREE.MeshStandardMaterial[]>(() => [], [])
  const cur = useRef<Phase>(NIGHT)
  const bg = useMemo(() => new THREE.Color(NIGHT.sky), [])
  const fogc = useMemo(() => new THREE.Color(NIGHT.fog), [])
  const tmp = useMemo(() => new THREE.Color(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const cam = camera as THREE.PerspectiveCamera

  useEffect(() => {
    scene.background = bg
    scene.fog = new THREE.Fog(bg, 60, 420)
  }, [scene, bg])

  useFrame((_, dt) => {
    prog.p += (prog.target - prog.p) * Math.min(1, dt * 4)
    const n = BEATS.length
    const f = Math.min(Math.max(prog.p, 0), 0.9999) * n
    const i = Math.floor(f), t = f - i
    const s = shots[i]
    const ease = t * t * (3 - 2 * t)
    cam.position.lerpVectors(s.start, s.end, ease)
    look.copy(cam.position).addScaledVector(s.dir, 30)
    cam.lookAt(look)
    // keep the 16:9 horizontal coverage on narrower screens
    const aspect = cam.aspect
    const hHalf = Math.tan((s.fov * Math.PI) / 360) * (16 / 9)
    const fov = aspect >= 16 / 9 ? s.fov : (2 * Math.atan(hHalf / aspect) * 180) / Math.PI
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = Math.min(fov, 100); cam.updateProjectionMatrix() }

    const target = mode === 'night' ? NIGHT : phaseAt(nowHour())
    const c = cur.current
    const k = Math.min(1, dt * 1.5)
    cur.current = {
      sky: target.sky, fog: target.fog, sunColor: target.sunColor,
      amb: c.amb + (target.amb - c.amb) * k, sun: c.sun + (target.sun - c.sun) * k,
      windows: c.windows + (target.windows - c.windows) * k,
    }
    bg.lerp(tmp.set(target.sky), k)
    fogc.lerp(tmp.set(target.fog), k)
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(fogc)
    if (amb.current) amb.current.intensity = cur.current.amb
    if (sun.current) { sun.current.intensity = cur.current.sun; sun.current.color.set(cur.current.sunColor) }
    for (const m of mats) m.emissiveIntensity = (m.userData.base as number) * cur.current.windows
  })

  return (
    <>
      <ambientLight ref={amb} intensity={0.35} />
      <directionalLight ref={sun} position={[40, 80, 30]} intensity={0.15} />
      {MODELS.map((m, idx) => <Model key={m} name={m} index={idx} mats={mats} />)}
    </>
  )
}

const World = ({ mode }: { mode: Mode }) => (
  <Canvas
    dpr={[1, window.innerWidth < 700 ? 1 : 1.5]}
    camera={{ fov: 40, near: 0.1, far: 900, position: [0, 0, 0] }}
    gl={{ antialias: true, powerPreference: 'high-performance' }}
  >
    <Rig mode={mode} />
  </Canvas>
)

MODELS.forEach((m) => useGLTF.preload(`/models/${m}.glb`))
export default World
