import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { BEATS, MODELS } from './beats'
import { LOGOS } from './logos'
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

const logoTexture = (d: string, color: string) => {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.scale(256 / 24 * 0.8, 256 / 24 * 0.8); g.translate(3, 3)
  g.fillStyle = color; g.fill(new Path2D(d))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
  return t
}

// Replace the Blender text on the stack-tunnel tiles with the real tech logos.
const addLogos = (root: THREE.Object3D) => {
  const num = (n: string) => Number((n.match(/(\d+)$/) ?? [, '0'])[1])
  const texts: THREE.Object3D[] = [], tiles: THREE.Object3D[] = []
  root.traverse((o) => {
    if (/^Text\d*$/.test(o.name)) texts.push(o)
    else if (/^Cube\d*$/.test(o.name)) tiles.push(o)
  })
  texts.sort((a, b) => num(a.name) - num(b.name)); tiles.sort((a, b) => num(a.name) - num(b.name))
  texts.forEach((t) => { t.visible = false })
  tiles.slice(0, LOGOS.length).forEach((tile, i) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.05, 1.05),
      new THREE.MeshBasicMaterial({ map: logoTexture(LOGOS[i].d, LOGOS[i].color), transparent: true, toneMapped: false }),
    )
    m.name = 'logo-' + LOGOS[i].name
    m.position.copy(tile.position).add(new THREE.Vector3(0, 0, 0.09).applyQuaternion(tile.quaternion))
    m.quaternion.copy(tile.quaternion)
    tile.parent?.add(m)
  })
}

type TypeLine = { mesh: THREE.Mesh; sx: number }
const typeLines: TypeLine[] = []

const prepTyping = (root: THREE.Object3D) => {
  typeLines.length = 0
  const found: THREE.Mesh[] = []
  root.traverse((o) => { if (/^Cube\d+$/.test(o.name) && (o as THREE.Mesh).isMesh) found.push(o as THREE.Mesh) })
  found.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
  for (const m of found) {
    const g = m.geometry.clone()
    g.computeBoundingBox()
    const minX = g.boundingBox!.min.x
    g.translate(-minX, 0, 0)
    m.geometry = g
    m.position.x += minX * m.scale.x
    typeLines.push({ mesh: m, sx: m.scale.x })
  }
}

const Model = ({ name, index, mats, ground }: { name: string; index: number; mats: THREE.MeshStandardMaterial[]; ground: THREE.MeshStandardMaterial[] }) => {
  const { scene } = useGLTF(`/models/${name}.glb`)
  const obj = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const mat = (m.material as THREE.MeshStandardMaterial).clone()
      m.material = mat
      if (mat.name === 'Ground') { mat.roughness = 0.5; ground.push(mat) }
      const lit = mat.emissive && (mat.emissive.r + mat.emissive.g + mat.emissive.b) > 0
      if (lit) {
        const tower = /^(a_|m_|bgm)/.test(mat.name)
        mat.userData.base = tower ? Math.min(mat.emissiveIntensity, 2.2) : Math.min(mat.emissiveIntensity, 1.4)
        mat.emissiveIntensity = mat.userData.base
        if (tower) windows(mat)
        mats.push(mat)
      }
    })
    if (name === '04_stack_tunnel') addLogos(c)
    if (name === '02_screen_wakes') prepTyping(c)
    return c
  }, [scene, mats, ground, name])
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
  const dome = useRef<THREE.Mesh>(null)
  const domeMat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(NIGHT.top) }, hor: { value: new THREE.Color(NIGHT.sky) } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vD; void main(){ float h = smoothstep(0.0, 0.55, vD.y); gl_FragColor = vec4(mix(hor, top, h), 1.0); }',
  }), [])
  const groundMats = useMemo<THREE.MeshStandardMaterial[]>(() => [], [])

  useEffect(() => {
    scene.background = null
    scene.fog = new THREE.Fog(bg, 60, 420)
  }, [scene, bg])

  useFrame((_, dt) => {
    prog.p += (prog.target - prog.p) * Math.min(1, dt * 4)
    const n = BEATS.length
    const f = Math.min(Math.max(prog.p, 0), 0.9999) * n
    const i = Math.floor(f), t = f - i
    const u = Math.min(Math.max((f - 0.9) / 0.9, 0), 1)
    typeLines.forEach((l, k) => {
      const frac = Math.min(Math.max(u * typeLines.length - k, 0), 1)
      l.mesh.scale.x = Math.max(l.sx * frac, 1e-4)
    })
    const s = shots[i]
    const ease = t * t * (3 - 2 * t)
    const push = cam.aspect < 1 ? BEATS[i].push ?? 0 : 0
    cam.position.lerpVectors(s.start, s.end, ease)
    if (push) cam.position.addScaledVector(s.dir, push)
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
      sky: target.sky, top: target.top, ground: target.ground, fog: target.fog, sunColor: target.sunColor,
      amb: c.amb + (target.amb - c.amb) * k, sun: c.sun + (target.sun - c.sun) * k,
      windows: c.windows + (target.windows - c.windows) * k,
    }
    bg.lerp(tmp.set(target.sky), k)
    fogc.lerp(tmp.set(target.fog), k)
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(fogc)
    domeMat.uniforms.hor.value.lerp(tmp.set(target.sky), k)
    domeMat.uniforms.top.value.lerp(tmp.set(target.top), k)
    if (dome.current) dome.current.position.copy(cam.position)
    for (const g of groundMats) { g.color.lerp(tmp.set(target.ground), k); g.emissive.copy(g.color); g.emissiveIntensity = 0.9 }
    if (amb.current) amb.current.intensity = cur.current.amb
    if (sun.current) { sun.current.intensity = cur.current.sun; sun.current.color.set(cur.current.sunColor) }
    for (const m of mats) m.emissiveIntensity = (m.userData.base as number) * cur.current.windows
  })

  return (
    <>
      <ambientLight ref={amb} intensity={0.35} />
      <mesh ref={dome} renderOrder={-1} frustumCulled={false}><sphereGeometry args={[800, 24, 16]} /><primitive object={domeMat} attach="material" /></mesh>
      <directionalLight ref={sun} position={[40, 80, 30]} intensity={0.15} />
      {MODELS.map((m, idx) => <Model key={m} name={m} index={idx} mats={mats} ground={groundMats} />)}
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
    {window.innerWidth >= 900 && (
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.55} luminanceThreshold={0.85} luminanceSmoothing={0.2} mipmapBlur />
      </EffectComposer>
    )}
  </Canvas>
)

MODELS.forEach((m) => useGLTF.preload(`/models/${m}.glb`))
export default World
