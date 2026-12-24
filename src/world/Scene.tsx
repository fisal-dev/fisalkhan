import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { LOGOS } from './logos'
import { HOLD, travel } from '../route'
import Morning from './Morning'
import Ride from './Ride'
import { MORE, type Project } from './data'
import { ALL, GANTRY_STEP, GANTRY_Z0, SIGNS, nightAt, prog, sstep } from './state'

const sky = { n: 0 }
const SKY: [number, string][] = [[0, '#b7d3f0'], [0.35, '#f2b57a'], [0.65, '#2b3b6e'], [1, '#070b1c']]
// colour strings are parsed once, not every frame
const colorCache = new Map<string, THREE.Color>()
const col = (s: string) => { let c = colorCache.get(s); if (!c) { c = new THREE.Color(s); colorCache.set(s, c) } return c }
const mixC = (out: THREE.Color, day: string, night: string, n: number) => out.copy(col(day)).lerp(col(night), n)
const ramp = (n: number, out: THREE.Color) => {
  let i = 0
  while (i < SKY.length - 2 && n > SKY[i + 1][0]) i++
  const f = Math.min(Math.max((n - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0), 1)
  return out.copy(col(SKY[i][1])).lerp(col(SKY[i + 1][1]), f)
}

const FONT = '"Schibsted Grotesk Variable", system-ui, sans-serif'
const LAST = GANTRY_Z0 - (SIGNS - 1) * GANTRY_STEP

type Key = { p: number; pos: [number, number, number]; look: [number, number, number] }
const KEYS: Key[] = [
  { p: 0,    pos: [1.0, -0.7, 12.4], look: [-2.45, 1.0, 0] },
  // holds here while he hops in and pulls away
  { p: 0.115, pos: [0.85, -0.45, 11.4], look: [-1.5, 1.0, 0] },
  { p: 0.185, pos: [0.3, 0.9, 6.4],  look: [0, 1.55, 0] },
  { p: 0.25, pos: [0, 1.5, 0.4],     look: [0, 1.0, -6] },
  { p: 0.30, pos: [0, 0, -6],        look: [0, 0, -20] },
  { p: 0.50, pos: [0, 0, -52],       look: [0, 0, -70] },
  { p: 0.56, pos: [0, 1.7, -76],     look: [0, 2.2, -100] },
  { p: 0.88, pos: [0, 1.7, LAST - 16],  look: [0, 2.3, LAST - 44] },
  { p: 1,    pos: [0, 3.2, LAST - 20],  look: [0, 4.4, LAST - 84] },
]
const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, 'catmullrom', 0.5)
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, 'catmullrom', 0.5)

const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h
  const ctx = cv.getContext('2d')!
  draw(ctx)
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return { tex: t, ctx, cv }
}

/* ---------- monitor ---------- */
const CODE = [0.42, 0.3, 0.55, 0.22, 0.48, 0.34, 0.6, 0.26, 0.4, 0.52, 0.3, 0.45]
const INDENT = [0, 0, 1, 1, 2, 2, 1, 2, 2, 1, 1, 0]
const drawScreen = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#121d44'; ctx.fillRect(0, 0, w, 64)
  ;['#ff6b6b', '#ffd166', '#5ee6a8'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(40 + i * 34, 32, 9, 0, 7); ctx.fill() })
  // code
  CODE.forEach((len, i) => {
    const y = 120 + i * 52
    const indent = INDENT[i] * 36
    ctx.fillStyle = i % 5 === 1 ? '#ffc857' : i % 4 === 0 ? '#7fd0ff' : '#dfe6ff'
    ctx.fillRect(52 + indent, y, len * 560, 14)
  })
  // the page being built on the right
  {
    const x = 740, y = 112, pw = w - x - 52, ph = h - y - 56
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, pw, ph); ctx.clip()
    ctx.fillStyle = '#eceef0'; ctx.fillRect(x, y, pw, ph)
    const px = x + 36, iw = pw - 72
    // page nav
    ctx.fillStyle = '#0f1317'; ctx.beginPath(); ctx.arc(px + 10, y + 38, 10, 0, 7); ctx.fill()
    ;[0, 1, 2].forEach((i) => { ctx.fillStyle = '#b9bec6'; ctx.fillRect(x + pw - 36 - 150 + i * 54, y + 33, 40, 10) })
    // headline, copy, button
    ctx.fillStyle = '#0f1317'; ctx.font = `700 48px ${FONT}`
    ;['Your next', 'landing page', 'starts here.'].forEach((l, i) => ctx.fillText(l, px, y + 134 + i * 54))
    ctx.fillStyle = '#aab0b8'; ctx.fillRect(px, y + 276, iw * 0.9, 12); ctx.fillRect(px, y + 302, iw * 0.62, 12)
    ctx.fillStyle = '#2b45ff'; ctx.fillRect(px, y + 346, 236, 56)
    ctx.fillStyle = '#fff'; ctx.font = `600 24px ${FONT}`; ctx.fillText('Start a project', px + 30, y + 382)
    // feature blocks
    const bw = (iw - 32) / 3
    ;['#0f1a44', '#ffc857', '#7fd0ff'].forEach((c, i) => {
      ctx.fillStyle = c; ctx.fillRect(px + i * (bw + 16), y + 440, bw, ph - 440 - 36)
      ctx.fillStyle = i === 0 ? '#7fd0ff' : '#0f1317'; ctx.fillRect(px + i * (bw + 16) + 16, y + 460, bw * 0.5, 10)
      ctx.fillRect(px + i * (bw + 16) + 16, y + 482, bw * 0.3, 10)
    })
    ctx.restore()
  }
}
// the drawing is made once; typing and the page unrolling are a mask that moves every frame, so it glides
const screenMat = (map: THREE.Texture, w: number, h: number) => new THREE.ShaderMaterial({
  toneMapped: false, fog: false,
  transparent: true,
  uniforms: { map: { value: map }, fade: { value: 1 }, t: { value: 0.3 }, len: { value: CODE.map((l) => l * 560) }, ind: { value: INDENT.map((n) => 52 + n * 36) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float fade; uniform float t; uniform float len[${CODE.length}]; uniform float ind[${CODE.length}];
    void main(){
      vec2 px = vec2(vUv.x * ${w.toFixed(1)}, (1.0 - vUv.y) * ${h.toFixed(1)});
      vec4 c = texture2D(map, vUv);
      float show = 1.0;
      if (px.y > 66.0) {
        if (px.x < 720.0) {
          int row = int(floor((px.y - 101.0) / 52.0));
          float end = 0.0;
          for (int i = 0; i < ${CODE.length}; i++) if (i == row) end = ind[i] + len[i] * clamp(t * ${(CODE.length + 2).toFixed(1)} - float(i), 0.0, 1.0);
          show = 1.0 - smoothstep(end - 1.0, end + 1.0, px.x);
        } else {
          float k = clamp((t - 0.55) / 0.4, 0.0, 1.0); k = 1.0 - pow(1.0 - k, 3.0);
          show = 1.0 - smoothstep(0.0, 2.0, px.y - (112.0 + ${(h - 112 - 56).toFixed(1)} * k));
        }
      }
      gl_FragColor = vec4(mix(vec3(0.00304, 0.00604, 0.02956), c.rgb, show), fade);
      #include <colorspace_fragment>
    }`,
})

// the screen stands on the road like a giant outdoor display
const BIG = 1.75
const Monitor = () => {
  const group = useRef<THREE.Group>(null)
  const glow = useRef<THREE.PointLight>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const W = 1312, H = 800
  const scr = useMemo(() => canvasTex(W, H, (c) => drawScreen(c, W, H)), [])
  const mat = useMemo(() => screenMat(scr.tex, W, H), [scr])
  const shell = useMemo(() => [
    new THREE.MeshStandardMaterial({ color: '#0f1317', roughness: 0.45, metalness: 0.3, transparent: true }),
    new THREE.MeshStandardMaterial({ color: '#222a32', roughness: 0.45, metalness: 0.4, transparent: true }),
    new THREE.MeshStandardMaterial({ color: '#1a2026', roughness: 0.5, metalness: 0.4, transparent: true }),
  ], [])
  const typed = useRef(0.3)
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    const move = (e: PointerEvent) => { pointer.current.x = (e.clientX / innerWidth) * 2 - 1; pointer.current.y = (e.clientY / innerHeight) * 2 - 1 }
    addEventListener('pointermove', move)
    document.fonts.load(`700 54px ${FONT}`).then(() => { drawScreen(scr.ctx, W, H); scr.tex.needsUpdate = true })
    return () => removeEventListener('pointermove', move)
  }, [scr])

  // softened edges: bezel, neck and base all have rounded corners, and the stand reaches the road
  const bezel = useMemo(() => new RoundedBoxGeometry(3.42, 2.17, 0.14, 5, 0.09), [])
  const neck = useMemo(() => new RoundedBoxGeometry(0.38, 1.1, 0.16, 4, 0.05), [])
  const base = useMemo(() => new RoundedBoxGeometry(1.5, 0.08, 0.7, 4, 0.035), [])
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const g = c.getContext('2d')!
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (let i = 0; i <= 8; i++) { const t = i / 8; r.addColorStop(t, `rgba(0,0,0,${(0.42 * Math.exp(-4.5 * t * t) * (1 - t * t)).toFixed(3)})`) }
    g.fillStyle = r; g.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])

  useFrame(({ camera }, dt) => {
    const g = group.current!
    g.visible = camera.position.z > 0.25
    // the screen clears as you reach it, so you drive into the road behind it and never into a blank wall
    const fade = sstep(0.5, 2.3, camera.position.z)
    mat.uniforms.fade.value = fade; shell.forEach((m) => { m.opacity = fade })
    // dimmed, never removed: a change in the number of lights would rebuild every material
    glow.current!.intensity = g.visible ? 14 : 0
    // starts with the first lines written, so the first look is never an empty screen
    if (prog.ready) typed.current = Math.min(1, typed.current + Math.min(dt, 0.05) / 4.2)
    mat.uniforms.t.value = reduced ? 1 : typed.current
    const hero = prog.p < 0.12
    const tx = reduced || !hero ? 0 : pointer.current.x * 0.07
    const ty = reduced || !hero ? 0 : pointer.current.y * 0.03
    g.rotation.y += (tx - g.rotation.y) * Math.min(1, dt * 3)
    g.rotation.x += (ty - g.rotation.x) * Math.min(1, dt * 3)
  })

  return (
    <>
    <pointLight ref={glow} position={[0, 1.63, 5.25]} intensity={14} color="#5d7cff" distance={14} />
    <group ref={group} position={[0, -2.17 + 2.17 * BIG, 0]} scale={BIG}>
      <mesh position={[0, 0, -0.06]} geometry={bezel} material={shell[0]} />
      <mesh position={[0, 0, 0.02]} material={mat}><planeGeometry args={[3.2, 1.95]} /></mesh>
      <mesh position={[0, -1.62, -0.1]} geometry={neck} material={shell[1]} />
      <mesh position={[0, -2.15, -0.05]} geometry={base} material={shell[2]} />
      <mesh position={[0, -2.17, -0.05]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 1.3]} /><meshBasicMaterial map={shadowTex} transparent depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} fog={false} /></mesh>
    </group>
    </>
  )
}

/* ---------- tunnel ---------- */
const badge = (name: string, color: string, d: string) => {
  const { tex } = canvasTex(512, 640, (c) => {
    c.fillStyle = '#0d1530'; c.beginPath(); c.roundRect(8, 8, 496, 624, 36); c.fill()
    c.strokeStyle = color; c.globalAlpha = 0.55; c.lineWidth = 4; c.stroke(); c.globalAlpha = 1
    c.save(); c.translate(256 - 120, 110); c.scale(10, 10); c.fillStyle = color; c.fill(new Path2D(d)); c.restore()
    c.fillStyle = '#fff'; c.font = `700 58px ${FONT}`; c.textAlign = 'center'; c.fillText(name, 256, 520)
  })
  return tex
}

const Badge = ({ tex, i }: { tex: THREE.Texture; i: number }) => {
  const size = useThree((st) => st.size)
  const portrait = size.width / size.height < 1
  const side = i % 2 ? 1 : -1
  const z = -11 - i * 8.5
  const mesh = useRef<THREE.Mesh>(null)
  // on a narrow screen a close card is wider than the view, so it fades out before it gets cropped
  useFrame(({ camera }) => {
    const m = mesh.current
    if (!m) return
    const d = camera.position.z - z
    const o = portrait ? Math.min(1, Math.max(0, (d - 5) / 6)) : 1
    ;(m.material as THREE.MeshBasicMaterial).opacity = o
    m.visible = o > 0.02
  })
  return (
    <mesh ref={mesh} position={[side * (portrait ? 1.9 : 3.1), 0.2 + (i % 3) * 0.35 - 0.3, z]} rotation={[0, -side * 0.38, 0]} scale={portrait ? 0.72 : 1}>
      <planeGeometry args={[2.4, 3]} /><meshBasicMaterial map={tex} toneMapped={false} transparent />
    </mesh>
  )
}

const Tunnel = () => {
  const badges = useMemo(() => LOGOS.map((l) => badge(l.name, l.color, l.d)), [])
  useEffect(() => { document.fonts.load(`700 58px ${FONT}`).then(() => LOGOS.forEach((l, i) => { void l; badges[i].needsUpdate = true })) }, [badges])
  const rings = Array.from({ length: 14 }, (_, i) => -4 - i * 4.5)
  return (
    <group>
      {rings.map((z, i) => (
        <mesh key={z} position={[0, 0, z]}>
          <torusGeometry args={[4.6, 0.07, 12, 120]} />
          <meshBasicMaterial color={i % 3 === 0 ? '#ffc857' : '#7fd0ff'} toneMapped={false} />
        </mesh>
      ))}
      {badges.map((tex, i) => <Badge key={i} tex={tex} i={i} />)}
    </group>
  )
}

/* ---------- city ---------- */
const windowShader = (mat: THREE.MeshStandardMaterial) => {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = mat.userData.uNight
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp4 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4;
        #endif
        wp4 = modelMatrix * wp4; vWP = wp4.xyz;
        vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wn = mat3(instanceMatrix) * wn;
        #endif
        vWN = normalize(mat3(modelMatrix) * wn);`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vWN; uniform float uNight;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (abs(vWN.y) < 0.5) {
          // below the road is the reflection: the same windows, upside down
          float wy = vWP.y < -2.2 ? -4.4 - vWP.y : vWP.y;
          float u = abs(vWN.x) > 0.5 ? vWP.z : vWP.x;
          vec2 cell = vec2(floor(u / 1.3), floor((wy + 2.0) / 1.9));
          vec2 f = vec2(fract(u / 1.3), fract((wy + 2.0) / 1.9));
          float on = step(0.52, h21(cell + floor(vWP.x * 0.013) * 7.0));
          float block = floor(vWP.x * 0.013) * 7.0;
          // some floors have gone home, and no two rooms are lit the same
          on *= step(0.2, h21(vec2(cell.y, floor(u / 7.8) + block)));
          float bright = 0.28 + 0.9 * pow(h21(cell * 1.7 + 11.0), 1.6);
          vec2 aa = max(fwidth(vec2(u / 1.3, wy / 1.9)), 0.001);
          vec2 e0 = smoothstep(vec2(0.2, 0.25) - aa, vec2(0.2, 0.25) + aa, f) * (1.0 - smoothstep(vec2(0.8, 0.75) - aa, vec2(0.8, 0.75) + aa, f));
          float inside = e0.x * e0.y * (0.72 + 0.28 * f.y);
          vec3 col = mix(vec3(0.55, 0.78, 1.0), vec3(1.0, 0.78, 0.38), step(0.55, h21(cell.yx + 3.0)));
          // far away a window is smaller than a pixel, so it settles to the average glow instead of sparkling
          inside = mix(inside, 0.3, smoothstep(0.35, 0.9, max(aa.x, aa.y)));
          totalEmissiveRadiance += col * on * bright * inside * 1.9 * uNight;
          // shops along the pavement
          float shop = step(wy, 1.1) * smoothstep(-1.9, -1.5, wy) * step(0.42, h21(vec2(floor(u / 5.2), block + 5.0))) * step(0.05, fract(u / 5.2)) * step(fract(u / 5.2), 0.93);
          vec3 awning = mix(vec3(1.0, 0.66, 0.3), vec3(1.0, 0.86, 0.66), step(0.6, h21(vec2(floor(u / 5.2), 2.0))));
          totalEmissiveRadiance += awning * shop * (0.5 + 0.5 * smoothstep(1.1, -1.4, wy)) * (0.3 + 0.7 * fract(h21(vec2(floor(u / 5.2), 9.0)) * 3.0)) * 0.55 * uNight;
          // the wall catches light from the street
        }`)
  }
}

const City = () => {
  const tower = useRef<THREE.InstancedMesh>(null)
  const crown = useRef<THREE.InstancedMesh>(null)
  const mast = useRef<THREE.InstancedMesh>(null)
  const beacon = useRef<THREE.InstancedMesh>(null)
  const wetTower = useRef<THREE.InstancedMesh>(null)
  const wetCrown = useRef<THREE.InstancedMesh>(null)
  const wet = useRef<THREE.Group>(null)
  const mat = useMemo(() => { const m = new THREE.MeshStandardMaterial({ color: '#cfd6e2', roughness: 0.8 }); m.userData.uNight = { value: 0 }; windowShader(m); return m }, [])
  useFrame(() => { wet.current!.visible = sky.n > 0.36; mat.userData.uNight.value = sstep(0.35, 0.8, sky.n); mixC(mat.color, '#cfd6e2', '#0e1530', sky.n) })
  useEffect(() => {
    const o = new THREE.Object3D()
    let s = 7
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
    let nc = 0, nm = 0
    for (let i = 0; i < 320; i++) {
      const side = rnd() < 0.5 ? -1 : 1
      const w = 5 + rnd() * 9, d = 5 + rnd() * 9
      const x = side * (11 + w / 2 + rnd() * 60)
      const z = -(66 + rnd() * (44 - LAST))
      const h = 12 + rnd() * rnd() * 70 + Math.min(Math.abs(x) * 0.25, 18)
      const hide = z < LAST - 34 && Math.abs(x) < 34
      const r1 = rnd(), r2 = rnd()
      o.position.set(x, hide ? -500 : -2 + h / 2, z); o.scale.set(w, h, d); o.updateMatrix(); tower.current!.setMatrixAt(i, o.matrix)
      if (hide) continue
      const top = -2 + h
      let ch = 0
      // taller towers step in once or twice before the roof
      if (h > 26 && r1 < 0.7) {
        ch = 4 + r2 * 6
        o.position.set(x, top + ch / 2, z); o.scale.set(w * 0.68, ch, d * 0.68); o.updateMatrix(); crown.current!.setMatrixAt(nc++, o.matrix)
      }
      // masts on the tallest ones, with a small amber beacon
      if (h > 38 && r2 < 0.6) {
        const mh = 7 + r1 * 9
        o.position.set(x, top + ch + mh / 2, z); o.scale.set(0.3, mh, 0.3); o.updateMatrix(); mast.current!.setMatrixAt(nm, o.matrix)
        o.position.set(x, top + ch + mh, z); o.scale.set(0.9, 0.9, 0.9); o.updateMatrix(); beacon.current!.setMatrixAt(nm, o.matrix)
        nm++
      }
    }
    crown.current!.count = nc; mast.current!.count = nm; beacon.current!.count = nm
    // the reflection shares the same numbers
    wetTower.current!.instanceMatrix = tower.current!.instanceMatrix; wetCrown.current!.instanceMatrix = crown.current!.instanceMatrix; wetCrown.current!.count = nc
    for (const m of [tower, crown, mast, beacon]) m.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <group>
      <instancedMesh ref={tower} args={[undefined, undefined, 320]} material={mat}><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      <instancedMesh ref={crown} args={[undefined, undefined, 320]} material={mat}><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      {/* the city again, upside down under the road: seen through it at night, like wet tarmac */}
      <group ref={wet} position={[0, -4.4, 0]} scale={[1, -1, 1]}>
        <instancedMesh ref={wetTower} args={[undefined, undefined, 320]} material={mat} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /></instancedMesh>
        <instancedMesh ref={wetCrown} args={[undefined, undefined, 320]} material={mat} frustumCulled={false}><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      </group>
      <instancedMesh ref={mast} args={[undefined, undefined, 120]} material={mat}><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      <instancedMesh ref={beacon} args={[undefined, undefined, 120]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color="#ffc857" toneMapped={false} /></instancedMesh>
    </group>
  )
}

// decoded off the main thread, so a screenshot arriving does not drop frames
const loadShot = (src: string, done: (t: THREE.Texture) => void) => {
  const finish = (t: THREE.Texture) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; done(t) }
  if (typeof createImageBitmap !== 'function') { new THREE.TextureLoader().load(src, finish); return }
  new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY' }).load(src, (bmp) => { const t = new THREE.Texture(bmp); t.flipY = false; t.needsUpdate = true; finish(t) })
}

// stands in until the screenshot arrives, so the material never has to be rebuilt
const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blank.colorSpace = THREE.SRGBColorSpace; blank.needsUpdate = true

const Gantry = ({ project, z, i }: { project: Project; z: number; i: number }) => {
  const sign = useMemo(() => canvasTex(1024, 256, (c) => { c.clearRect(0, 0, 1024, 256) }), [])
  const draw = () => {
    const c = sign.ctx
    c.clearRect(0, 0, 1024, 256)
    // green highway board: white rim, white lettering, exit tab and an arrow
    const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0f7a45'); g.addColorStop(1, '#0a5c34')
    c.fillStyle = '#f4f6f2'; c.beginPath(); c.roundRect(2, 2, 1020, 252, 26); c.fill()
    c.fillStyle = g; c.beginPath(); c.roundRect(14, 14, 996, 228, 18); c.fill()
    c.fillStyle = '#f4f6f2'; c.font = `700 40px ${FONT}`; c.textAlign = 'left'; c.fillText(`Exit ${String(i + 1).padStart(2, '0')}`, 44, 68)
    c.fillStyle = '#f4f6f2'; c.textAlign = 'center'
    let fs = 104
    c.font = `700 ${fs}px ${FONT}`
    const maxW = 760
    const w = c.measureText(project.name).width
    if (w > maxW) { fs = Math.floor(fs * maxW / w); c.font = `700 ${fs}px ${FONT}` }
    c.fillText(project.name, 446, 160)
    c.font = `500 42px ${FONT}`; c.fillStyle = '#cfeedd'; c.fillText(project.host, 446, 218)
    // arrow, pointing off to the exit
    c.strokeStyle = '#f4f6f2'; c.lineWidth = 14; c.lineCap = 'round'; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(892, 166); c.lineTo(954, 104); c.moveTo(904, 104); c.lineTo(954, 104); c.lineTo(954, 154); c.stroke()
    sign.tex.needsUpdate = true
  }
  useEffect(() => { draw(); document.fonts.load(`700 104px ${FONT}`).then(draw) }, []) // eslint-disable-line
  const size = useThree((st) => st.size)
  const portrait = size.width / size.height < 1
  const x = (i % 2 ? 1 : -1) * (portrait ? 0.35 : 5.4)
  const y = portrait ? 8.6 : 8.4 + (i % 2 ? 0 : 0.5)
  const mesh = useRef<THREE.Mesh>(null)
  // a sign only appears once it is close, so the next group never shows behind the current one
  useFrame(({ camera }) => {
    const m = mesh.current
    if (!m) return
    const d = camera.position.z - z
    // on a phone they hang over the same spot, so the next one waits until this one starts to go
    let o = Math.min(1, Math.max(0, portrait ? (32.5 - d) / 6 : (46 - d) / 16))
    // on a narrow screen a close sign is wider than the view, so let it fade out before it gets cropped
    if (portrait) o *= Math.min(1, Math.max(0, (d - 13) / 5))
    // on a wide one, fade it just before it would fill the side of the view
    else o *= Math.min(1, Math.max(0, (d - 14.5) / 4.5))
    // the screenshot is fetched and decoded well before the sign fades in, one at a time as the road goes by
    if (d < 80) fetchShot()
    if (board.current) { board.current.visible = o > 0.02 && ready.current; shotMat.opacity = o }
    ;(m.material as THREE.MeshBasicMaterial).opacity = o
    m.visible = o > 0.02
    if (solid.current) { solid.current.visible = o > 0.02; frame.opacity = o; pole.opacity = o }
  })
  const fetchShot = (gl?: THREE.WebGLRenderer) => {
    if (asked.current) return
    asked.current = true
    loadShot(project.shot, (t) => { gl?.initTexture(t); shotMat.map = t; ready.current = true })
  }
  useEffect(() => { shots.push(fetchShot); return () => { shots.splice(shots.indexOf(fetchShot), 1) } }, []) // eslint-disable-line
  const solid = useRef<THREE.Group>(null)
  const board = useRef<THREE.Mesh>(null)
  const asked = useRef(false)
  const ready = useRef(false)
  // slightly dimmed, so white pages do not glare or bloom at night
  const shotMat = useMemo(() => new THREE.MeshBasicMaterial({ map: blank, color: '#eef1f8', toneMapped: false, transparent: true, fog: false }), [])
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a4250', roughness: 0.7, transparent: true }), [])
  const pole = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a929e', emissive: '#3f4a5e', roughness: 0.5, metalness: 0.4, transparent: true }), [])
  const k = portrait ? 0.62 : 1.14
  // posts stand off the road, so the lane under the sign stays clear
  const outer = x > 0 ? 1 : -1
  const poleLen = (y + 2.2) / k - 0.7
  // on a phone the sign hangs over the road, so an arm carries it from a post on the verge
  const reach = (9.9 - Math.abs(x)) / k
  const thick = portrait ? 0.3 : 0.13
  return (
    <group position={[x, y, z]} scale={k}>
      <group ref={solid}>
        <mesh position={[0, 0, -0.1]} material={frame}><boxGeometry args={[12.3, 3.3, 0.16]} /></mesh>
        {(portrait ? [reach] : [4.0, 4.7]).map((px) => (
          <mesh key={px} position={[outer * px, 1.3 - (poleLen + 2) / 2, -0.2]} material={pole}><cylinderGeometry args={[thick, thick, poleLen + 2, 10]} /></mesh>
        ))}
        {portrait && [1, -1].map((ay) => (
          <mesh key={ay} position={[outer * reach / 2, ay, -0.3]} material={pole}><boxGeometry args={[reach, 0.22, 0.22]} /></mesh>
        ))}
      </group>
      <mesh
        ref={mesh}
        onClick={() => window.open(project.href, '_blank', 'noopener')}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <planeGeometry args={[12, 3]} /><meshBasicMaterial map={sign.tex} toneMapped={false} transparent fog={false} />
      </mesh>
      <mesh
        ref={board}
        position={[0, -4.9, 0]}
        material={shotMat}
        visible={false}
        onClick={() => window.open(project.href, '_blank', 'noopener')}
        onPointerOver={() => { document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { document.body.style.cursor = '' }}
      >
        <planeGeometry args={[9.6, 6]} />
        <mesh position={[0, 0, -0.1]} material={frame}><boxGeometry args={[9.9, 6.3, 0.16]} /></mesh>
      </mesh>
    </group>
  )
}

// the last sign spans the road from verge to verge and leads to the rest of the work
const MoreSign = ({ z }: { z: number }) => {
  const sign = useMemo(() => canvasTex(1536, 320, (c) => { c.clearRect(0, 0, 1536, 320) }), [])
  const draw = () => {
    const c = sign.ctx
    c.clearRect(0, 0, 1536, 320)
    const g = c.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, '#0f7a45'); g.addColorStop(1, '#0a5c34')
    c.fillStyle = '#f4f6f2'; c.beginPath(); c.roundRect(2, 2, 1532, 316, 30); c.fill()
    c.fillStyle = g; c.beginPath(); c.roundRect(15, 15, 1506, 290, 20); c.fill()
    c.fillStyle = '#f4f6f2'; c.textAlign = 'left'; c.font = `700 136px ${FONT}`; c.fillText(`${MORE} more projects`, 76, 168)
    c.font = `500 66px ${FONT}`; c.fillStyle = '#cfeedd'; c.fillText('See all my work', 80, 254)
    c.strokeStyle = '#f4f6f2'; c.lineWidth = 20; c.lineCap = 'round'; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(1318, 214); c.lineTo(1430, 102); c.moveTo(1338, 102); c.lineTo(1430, 102); c.lineTo(1430, 194); c.stroke()
    sign.tex.needsUpdate = true
  }
  useEffect(() => { draw(); document.fonts.load(`700 136px ${FONT}`).then(draw) }, []) // eslint-disable-line
  const portrait = useThree((st) => st.size.width < st.size.height)
  const ref = useRef<THREE.Group>(null), face = useRef<THREE.MeshBasicMaterial>(null)
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a929e', emissive: '#3f4a5e', roughness: 0.5, metalness: 0.4, transparent: true }), [])
  useFrame(({ camera }) => {
    const d = camera.position.z - z, o = Math.min(1, Math.max(0, (46 - d) / 16)) * Math.min(1, Math.max(0, (d - (portrait ? 13 : 9)) / 5))
    ref.current!.visible = o > 0.02; face.current!.opacity = o; steel.opacity = o
  })
  const k = portrait ? 0.5 : 0.9, y = portrait ? 7 : 6.4
  return (
    <group ref={ref} position={[0, y, z]}>
      <mesh scale={k} onClick={() => travel('/work')} onPointerOver={() => { document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = '' }}>
        <planeGeometry args={[14.4, 3]} /><meshBasicMaterial ref={face} map={sign.tex} toneMapped={false} transparent fog={false} />
      </mesh>
      {[0.5, -0.5].map((a) => <mesh key={a} position={[0, a, -0.2]} material={steel}><boxGeometry args={[19.8, 0.13, 0.13]} /></mesh>)}
      {[-9.9, 9.9].map((x) => <mesh key={x} position={[x, -(y + 2.2) / 2 + 0.4, -0.2]} material={steel}><cylinderGeometry args={[0.15, 0.15, y + 3, 10]} /></mesh>)}
    </group>
  )
}

// broken centre line, one draw call
const DASH = 54
const Dashes = () => {
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = new THREE.Matrix4()
    for (let i = 0; i < DASH; i++) ref.current!.setMatrixAt(i, m.makeRotationX(-Math.PI / 2).setPosition(0, -2.14, 9 - i * 9))
    ref.current!.instanceMatrix.needsUpdate = true
  }, [])
  return <instancedMesh ref={ref} args={[undefined, undefined, DASH]} frustumCulled={false}><planeGeometry args={[0.16, 3.4]} /><meshBasicMaterial color="#e9edf2" toneMapped={false} /></instancedMesh>
}

// the lamp that keeps him and the car visible at night should not leave a puddle of light on the road behind them
const noLamp = (sh: { fragmentShader: string }) => {
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_POINT_LIGHTS > 0 )', '( 0 > 1 )'))
}

// tarmac and grass: a little grain, two worn wheel tracks in each lane, patches in the green
const grain = (w: number, h: number, road: boolean) => {
  const t = canvasTex(w, h, (c) => {
    let s = road ? 5 : 9
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h)
    if (!road) for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = rnd() * h, r = 18 + rnd() * 46, dark = rnd() < 0.55
      // drawn on every side it touches, so the tiles join without a seam
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        const g = c.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); g.addColorStop(0, dark ? 'rgba(70,96,58,.2)' : 'rgba(255,250,200,.34)'); g.addColorStop(1, 'rgba(120,140,90,0)')
        c.fillStyle = g; c.fillRect(x + ox - r, y + oy - r, r * 2, r * 2)
      }
    }
    if (road) for (const x of [0.13, 0.35, 0.65, 0.87]) { const g = c.createLinearGradient((x - 0.07) * w, 0, (x + 0.07) * w, 0); g.addColorStop(0, 'rgba(30,36,50,0)'); g.addColorStop(0.5, 'rgba(30,36,50,.2)'); g.addColorStop(1, 'rgba(30,36,50,0)'); c.fillStyle = g; c.fillRect((x - 0.07) * w, 0, 0.14 * w, h) }
    for (let i = 0; i < (road ? 9000 : 5000); i++) { c.fillStyle = rnd() < 0.5 ? 'rgba(20,26,40,.13)' : 'rgba(255,255,255,.2)'; c.fillRect(rnd() * w, rnd() * h, road ? 1.5 : 2, road ? 1.5 : 3) }
  }).tex
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

const Road = () => {
  const tar = useMemo(() => { const t = grain(512, 512, true); t.repeat.set(1, 39); return t }, [])
  const grass = useMemo(() => { const t = grain(512, 512, false); t.repeat.set(24, 24); return t }, [])
  const ground = useRef<THREE.MeshStandardMaterial>(null)
  const lane = useRef<THREE.MeshStandardMaterial>(null)
  const edge = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f3f5f7', toneMapped: false }), [])
  useFrame(() => {
    if (ground.current) mixC(ground.current.color, '#9dbb86', '#070a18', sky.n)
    if (lane.current) mixC(lane.current.color, '#6f7a88', '#0c1126', sky.n)
    // after dark the road is wet: it lets the upside-down city through
    const w = sstep(0.4, 0.75, sky.n)
    if (ground.current) ground.current.opacity = 1 - 0.12 * w
    if (lane.current) lane.current.opacity = 1 - 0.34 * w
    mixC(edge.color, '#f3f5f7', '#7fd0ff', sstep(0.3, 0.7, sky.n))
  })
  return (
  <group>
    <mesh renderOrder={-3} position={[0, -2.2, -200]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[900, 900]} /><meshStandardMaterial ref={ground} onBeforeCompile={noLamp} color="#b4c4a4" map={grass} transparent roughness={0.9} /></mesh>
    <mesh renderOrder={-2} position={[0, -2.19, -200]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[18, 700]} /><meshStandardMaterial ref={lane} onBeforeCompile={noLamp} color="#7c8796" map={tar} transparent roughness={0.6} /></mesh>
    <Dashes />
    {[-9, 9].map((x) => <mesh key={x} position={[x, -2.18, -200]} rotation={[-Math.PI / 2, 0, 0]} material={edge}><planeGeometry args={[0.12, 700]} /></mesh>)}
  </group>
  )
}

/* street lamps, one between every two signs and on the other side of the road from the next one */
const LAMPS = ALL.length + 3
const Lamps = () => {
  const post = useRef<THREE.InstancedMesh>(null), arm = useRef<THREE.InstancedMesh>(null), head = useRef<THREE.InstancedMesh>(null), halo = useRef<THREE.InstancedMesh>(null), pool = useRef<THREE.InstancedMesh>(null)
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5a6474', emissive: '#1c2436', roughness: 0.5, metalness: 0.5 }), [])
  const bulb = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false, fog: false }), [])
  const glow = useMemo(makeGlow, [])
  const haloMat = useMemo(() => new THREE.MeshBasicMaterial({ map: glow, color: '#ffb866', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), [glow])
  const poolMat = useMemo(() => new THREE.MeshBasicMaterial({ map: glow, color: '#c98a45', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }), [glow])
  useEffect(() => {
    const o = new THREE.Object3D()
    const put = (m: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0) => { o.position.set(x, y, z); o.rotation.set(rx, 0, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix) }
    for (let i = 0; i < LAMPS; i++) {
      const side = i % 2 ? -1 : 1, z = GANTRY_Z0 + 7.25 - (i - 1) * GANTRY_STEP
      put(post.current!, i, side * 10.6, 1.9, z, 0.09, 8.2, 0.09)
      put(arm.current!, i, side * 9.5, 5.95, z, 2.3, 0.09, 0.09)
      put(head.current!, i, side * 8.5, 5.88, z, 0.95, 0.08, 0.3)
      put(halo.current!, i, side * 8.5, 5.8, z + 0.2, 5, 5, 1)
      put(pool.current!, i, side * 6.6, -2.165, z, 10.5, 15, 1, -Math.PI / 2)
    }
    for (const m of [post, arm, head, halo, pool]) m.current!.instanceMatrix.needsUpdate = true
  }, [])
  useFrame(() => { const n = sstep(0.42, 0.7, sky.n); haloMat.opacity = 0.62 * n; poolMat.opacity = 0.5 * n; mixC(bulb.color, '#dfe3e8', '#ffd9a0', n) })
  return (
    <group>
      <instancedMesh ref={post} args={[undefined, undefined, LAMPS]} material={steel} frustumCulled={false}><cylinderGeometry args={[1, 1.35, 1, 8]} /></instancedMesh>
      <instancedMesh ref={arm} args={[undefined, undefined, LAMPS]} material={steel} frustumCulled={false}><boxGeometry /></instancedMesh>
      <instancedMesh ref={head} args={[undefined, undefined, LAMPS]} material={bulb} frustumCulled={false}><boxGeometry /></instancedMesh>
      <instancedMesh ref={halo} args={[undefined, undefined, LAMPS]} material={haloMat} frustumCulled={false}><planeGeometry /></instancedMesh>
      <instancedMesh ref={pool} args={[undefined, undefined, LAMPS]} material={poolMat} renderOrder={-1} frustumCulled={false}><planeGeometry /></instancedMesh>
    </group>
  )
}

const NameSign = () => {
  const s = useMemo(() => canvasTex(2048, 512, () => {}), [])
  const draw = () => {
    const c = s.ctx
    c.clearRect(0, 0, 2048, 512)
    c.fillStyle = '#d6dbe8'; c.font = `700 250px ${FONT}`; c.textAlign = 'center'; c.fillText('Fisal Khan', 1024, 270)
    c.fillStyle = '#ffc857'; c.font = `500 84px ${FONT}`; c.fillText('React and full stack developer', 1024, 420)
    s.tex.needsUpdate = true
  }
  useEffect(() => { draw(); document.fonts.load(`700 250px ${FONT}`).then(draw) }, []) // eslint-disable-line
  const narrow = useThree((st) => st.size.width < st.size.height)
  const mesh = useRef<THREE.Mesh>(null)
  // revealed only near the end of the road
  useFrame(({ camera }) => {
    const m = mesh.current
    if (!m) return
    const o = Math.min(1, Math.max(0, (82 - (camera.position.z - LAST + 66)) / 30))
    ;(m.material as THREE.MeshBasicMaterial).opacity = o
    m.visible = o > 0.02
  })
  return (
    <mesh ref={mesh} position={[0, 8.2, LAST - 66]} scale={narrow ? 0.86 : 1}><planeGeometry args={[40, 10]} /><meshBasicMaterial map={s.tex} toneMapped={false} transparent fog={false} /></mesh>
  )
}

const Gate = ({ children }: { children: React.ReactNode }) => {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ camera }) => { ref.current!.visible = camera.position.z < 2.4 })
  return <group ref={ref} name="road">{children}</group>
}

/* ---------- rig ---------- */
const Rig = () => {
  const { camera, scene, size } = useThree()
  useEffect(() => { scene.background = new THREE.Color(SKY[0][1]); scene.fog = new THREE.FogExp2(SKY[0][1], 0.006) }, [scene])
  const lp = useMemo(() => new THREE.Vector3(), [])
  const t0 = useRef(0)
  const ll = useMemo(() => new THREE.Vector3(), [])
  // how much of the picture the opening words cover from the bottom, a phone's address bar included
  const words = useRef(330)
  useEffect(() => {
    const read = () => { const h = document.querySelector('.wd-hero h1'); if (h && prog.p < 0.02) words.current = size.height - h.getBoundingClientRect().top }
    read(); void document.fonts.ready.then(read)
  }, [size])
  useFrame((_, dt) => {
    prog.p += (prog.target - prog.p) * Math.min(1, dt * 4)
    const p = Math.min(Math.max(prog.p, 0), 1)
    let i = 0
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
    const f = Math.min(Math.max((p - KEYS[i].p) / (KEYS[i + 1].p - KEYS[i].p), 0), 1)
    const t = (i + f) / (KEYS.length - 1)
    posCurve.getPoint(t, lp); lookCurve.getPoint(t, ll)
    // on a phone the scene is lifted clear of the words, more so on a short screen
    if (size.width / size.height < 1 && p < 0.2) { const k = 0.1 + 0.9 * sstep(0.115, 0.2, p); ll.x *= k; lp.x *= k; const side = 0.3 * (1 - sstep(0.12, 0.2, p)); ll.x += side; lp.x += side; ll.y -= (2.25 + Math.max(0, 0.6 * size.height / size.width - 1) * 2.1 + Math.min(1.1, Math.max(0, words.current / size.height - 0.39) * 8)) * (1 - p / 0.2) }
    // on a phone the way in goes past the page being built, not the gap beside it
    if (size.width / size.height < 1) { const s = 1.15 * sstep(0.125, 0.18, p) * (1 - sstep(0.225, 0.275, p)); ll.x += s; lp.x += s }
    // opening move: comes down out of the sky and settles on the road
    if (p < 0.12) { const t = Math.min(1, (t0.current += prog.ready ? Math.min(dt, 0.034) : 0) / 2.5), k = 1 - t * t * t * (t * (6 * t - 15) + 10); lp.y += 3.4 * k; lp.z += 7 * k; lp.x -= 1.2 * k; ll.y += 1.2 * k }
    camera.position.copy(lp); camera.lookAt(ll); prog.z = lp.z
    sky.n = nightAt(p)
    if (scene.background instanceof THREE.Color && scene.fog instanceof THREE.FogExp2) {
      ramp(sky.n, scene.background); scene.fog.color.copy(scene.background); scene.fog.density = 0.006 + 0.0045 * sky.n
    }
    const cam = camera as THREE.PerspectiveCamera
    const a = size.width / size.height
    // a screen that is narrow for its height sees a little wider while he gets in, so the car and the screen both have room at the sides
    const wide = 1 + (Math.min(1.4, Math.max(1, (a < 1 ? 0.6 : 1.87) / a)) - 1) * (1 - sstep(0.13, 0.22, p))
    const fov = a < 1 ? Math.atan(Math.tan(31 * Math.PI / 180) * wide) * 360 / Math.PI : Math.atan(Math.tan(20 * Math.PI / 180) * wide) * 360 / Math.PI
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix() }
  })
  return null
}

// sun, moon and stars ride with the camera so they stay at the horizon all the way down the road
const STAR_COUNT = 650
const makeGlow = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (let i = 0; i <= 16; i++) { const t = i / 16; r.addColorStop(t, `rgba(255,255,255,${(Math.exp(-4.6 * t * t) * (1 - t * t)).toFixed(3)})`) }
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}
const makeSun = () => {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, 'rgba(255,252,238,1)'); r.addColorStop(0.62, 'rgba(255,244,205,1)'); r.addColorStop(0.8, 'rgba(255,226,160,0.85)'); r.addColorStop(1, 'rgba(255,214,140,0)')
  g.fillStyle = r; g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}
const makeMoon = () => {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#eef2ff'; g.fillRect(0, 0, 256, 256)
  const spots: [number, number, number][] = [[90, 100, 34], [160, 80, 22], [150, 160, 40], [80, 175, 18], [190, 130, 14]]
  for (const [x, y, rad] of spots) { g.fillStyle = 'rgba(150,165,205,0.35)'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill() }
  return new THREE.CanvasTexture(c)
}
const SkyBodies = () => {
  const root = useRef<THREE.Group>(null)
  const sun = useRef<THREE.Mesh>(null)
  const sunGlow = useRef<THREE.Mesh>(null)
  const moon = useRef<THREE.Mesh>(null)
  const moonGlow = useRef<THREE.Mesh>(null)
  const stars = useRef<THREE.Points>(null)
  const glowTex = useMemo(makeGlow, [])
  const moonTex = useMemo(makeMoon, [])
  const sunTex = useMemo(makeSun, [])
  const geo = useMemo(() => {
    const pos = new Float32Array(STAR_COUNT * 3)
    for (let i = 0; i < STAR_COUNT; i++) {
      const a = Math.random() * Math.PI * 2
      const e = 0.08 + Math.random() * 0.9
      const r = 520
      pos[i * 3] = Math.cos(a) * Math.cos(e) * r
      pos[i * 3 + 1] = Math.sin(e) * r
      pos[i * 3 + 2] = -Math.abs(Math.sin(a)) * Math.cos(e) * r - 60
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  useFrame(({ camera, size }) => {
    const n = sky.n
    root.current!.position.set(camera.position.x, 0, camera.position.z)
    // sun: sits in the open sky beside the monitor, then slides down to the horizon over the first stretch of road
    const ts = sstep(0, 0.52, n)
    const portrait = size.width / size.height < 1
    const sx = portrait ? -34 : -222
    sun.current!.position.set(sx + 40 * ts, (portrait ? 112 : 104) - (portrait ? 150 : 142) * ts, -430)
    const sc = 1 + 0.55 * sstep(0.15, 0.5, n)
    sun.current!.scale.setScalar(sc)
    mixC((sun.current!.material as THREE.MeshBasicMaterial).color, '#ffffff', '#ff8a3c', sstep(0.12, 0.5, n))
    sunGlow.current!.position.copy(sun.current!.position)
    sunGlow.current!.position.z -= 1
    const sg = sunGlow.current!.material as THREE.MeshBasicMaterial
    mixC(sg.color, '#ffe2a8', '#ff7a2e', sstep(0.1, 0.5, n))
    sg.opacity = (0.55 + 0.3 * sstep(0.2, 0.5, n)) * (1 - sstep(0.52, 0.66, n)); sunGlow.current!.scale.setScalar(1 + 1.1 * sstep(0.15, 0.5, n))
    sun.current!.visible = sunGlow.current!.visible = n < 0.68
    // moon: comes up on the other side as the light goes
    const tm = sstep(0.5, 1, n)
    moon.current!.position.set(34 - 14 * (1 - tm), -50 + 172 * tm, -430)
    moonGlow.current!.position.copy(moon.current!.position)
    moonGlow.current!.position.z -= 1
    ;(moonGlow.current!.material as THREE.MeshBasicMaterial).opacity = 0.55 * sstep(0.7, 1, n)
    moon.current!.visible = moonGlow.current!.visible = tm > 0.01
    ;(stars.current!.material as THREE.PointsMaterial).opacity = sstep(0.55, 0.95, n)
    stars.current!.visible = n > 0.5
  })
  return (
    <group ref={root}>
      <mesh ref={sunGlow}><planeGeometry args={[190, 190]} /><meshBasicMaterial map={glowTex} color="#ffe2a8" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} /></mesh>
      <mesh ref={sun}><planeGeometry args={[56, 56]} /><meshBasicMaterial map={sunTex} color="#ffffff" transparent depthWrite={false} toneMapped={false} fog={false} /></mesh>
      <mesh ref={moonGlow}><planeGeometry args={[130, 130]} /><meshBasicMaterial map={glowTex} color="#9db4ff" transparent opacity={0} depthWrite={false} toneMapped={false} fog={false} /></mesh>
      <mesh ref={moon}><circleGeometry args={[15, 48]} /><meshBasicMaterial map={moonTex} toneMapped={false} fog={false} /></mesh>
      <points ref={stars} geometry={geo}><pointsMaterial color="#ffffff" size={1.8} sizeAttenuation={false} transparent opacity={0} depthWrite={false} fog={false} /></points>
    </group>
  )
}

const Env = () => {
  const amb = useRef<THREE.AmbientLight>(null)
  const dir = useRef<THREE.DirectionalLight>(null)
  useFrame(() => {
    const n = sky.n
    amb.current!.intensity = 1.15 - 0.25 * n; mixC(amb.current!.color, '#ffffff', '#6f86d6', n)
    dir.current!.intensity = 1.5 - 0.9 * n; mixC(dir.current!.color, '#fff0d4', '#9db4ff', n)
  })
  return (
    <>
      <ambientLight ref={amb} intensity={1.15} color="#ffffff" />
      <directionalLight ref={dir} position={[20, 40, 10]} intensity={1.5} color="#fff0d4" />
      <Morning sky={sky} />
      <SkyBodies />
    </>
  )
}

/* Lowers render resolution on the fly if the device can't hold ~40fps, then stops adjusting. */
const AutoQuality = () => {
  const setDpr = useThree((s) => s.setDpr)
  const acc = useRef({ t: 0, n: 0, level: 0, wait: 0 })
  useFrame((_, dt) => {
    const a = acc.current
    if (!prog.ready || (a.wait += dt) < 3.5 || a.level >= 3 || dt > 0.25) return
    a.t += dt; a.n++
    if (a.n < 45) return
    const avg = a.t / a.n
    a.t = 0; a.n = 0
    if (avg > 0.026) { a.level++; setDpr(Math.max(0.75, window.devicePixelRatio * (a.level === 1 ? 0.8 : a.level === 2 ? 0.65 : 0.5))) }
    else if (a.level === 0) a.level = 3
  })
  return null
}

/* Draws every part of the road once, very small and out of sight, before the opening starts.
   That builds the shaders and uploads the textures, so nothing has to be prepared when it comes into view. */
const Warm = () => {
  const { gl, scene, camera } = useThree()
  const jobs = useRef<(() => void)[]>([])
  // runs before the frame is drawn, which then paints over it
  useFrame(() => { jobs.current.shift()?.() }, -1)
  useEffect(() => {
    let live = true
    const go = () => { if (live) prog.ready = true }
    const cap = setTimeout(go, 5000)
    const run = async () => {
      await Promise.race([document.fonts.load(`700 104px ${FONT}`), new Promise((r) => setTimeout(r, 500))])
      // the character has to be on stage first, or he would be prepared in the middle of the camera move
      for (let i = 0; i < 60 && !prog.cast && live; i++) await new Promise((r) => setTimeout(r, 40))
      if (!live) return
      await gl.compileAsync(scene, camera)
      if (!live) return
      const road = scene.getObjectByName('road')
      const stops = road ? [...road.children] : []
      const size = new THREE.Vector2()
      for (let i = 0; i < stops.length; i += 3) jobs.current.push(() => {
        const undo: (() => void)[] = []
        const set = (o: THREE.Object3D, v: boolean) => { const a = o.visible, c = o.frustumCulled; o.visible = v; o.frustumCulled = false; undo.push(() => { o.visible = a; o.frustumCulled = c }) }
        set(road!, true)
        stops.forEach((o, k) => { if (k >= i && k < i + 3) o.traverse((x) => set(x, true)); else set(o, false) })
        gl.getSize(size); gl.setViewport(0, 0, 8, 8); gl.render(scene, camera); gl.setViewport(0, 0, size.x, size.y)
        undo.reverse().forEach((f) => f())
      })
      // two quiet frames, then the opening can start
      jobs.current.push(() => {}, () => {}, () => { clearTimeout(cap); go() })
      // screenshots for the road ahead, one by one
      await new Promise((r) => setTimeout(r, 4200))
      for (const f of shots) { if (!live) break; f(gl); await new Promise((r) => setTimeout(r, 160)) }
    }
    void run()
    return () => { live = false; jobs.current = []; clearTimeout(cap) }
  }, [gl, scene, camera])
  return null
}
const Hold = () => {
  const setFrameloop = useThree((s) => s.setFrameloop)
  useEffect(() => {
    const f = (e: Event) => setFrameloop((e as CustomEvent<boolean>).detail ? 'never' : 'always')
    addEventListener(HOLD, f)
    return () => removeEventListener(HOLD, f)
  }, [setFrameloop])
  return null
}
const shots: ((gl: THREE.WebGLRenderer) => void)[] = []

const Scene = () => (
  <Canvas dpr={[1, innerWidth < 700 ? 1.75 : 1.25]} camera={{ fov: 40, near: 0.1, far: 700, position: [0.9, 0.25, 9.6] }} flat gl={{ antialias: true, powerPreference: 'high-performance' }}>
    <Rig />
    <AutoQuality />
    <Warm />
    <Hold />
    <Env />
    <Monitor />
    <Road />
    <Gate>
      <Tunnel />
      <City />
      <Lamps />
      {ALL.map((p, i) => <Gantry key={p.name} project={p} z={GANTRY_Z0 - i * GANTRY_STEP} i={i} />)}
      <MoreSign z={LAST} />
      <NameSign />
    </Gate>
    <Ride prog={prog} sky={sky} boardZ={GANTRY_Z0} boardStep={GANTRY_STEP} boards={ALL.length} />
  </Canvas>
)

export default Scene
