import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { sstep } from './state'

/* The land and sky around the road: a deeper sky, clouds, hills, a far city in the haze and roadside trees. */

type Sky = { n: number }
const C = (s: string) => new THREE.Color(s)
const TOP: [number, THREE.Color][] = [[0, C('#3f8fe0')], [0.35, C('#6a78b8')], [0.65, C('#161f4c')], [1, C('#03061a')]]
const LOW: [number, THREE.Color][] = [[0, C('#b7d3f0')], [0.35, C('#f2b57a')], [0.65, C('#2b3b6e')], [1, C('#070b1c')]]
const along = (stops: [number, THREE.Color][], n: number, out: THREE.Color) => {
  let i = 0
  while (i < stops.length - 2 && n > stops[i + 1][0]) i++
  return out.copy(stops[i][1]).lerp(stops[i + 1][1], Math.min(Math.max((n - stops[i][0]) / (stops[i + 1][0] - stops[i][0]), 0), 1))
}
let seed = 11
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

const Dome = ({ sky }: { sky: Sky }) => {
  const ref = useRef<THREE.Mesh>(null)
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: C('#3f8fe0') }, low: { value: C('#b7d3f0') }, glow: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // the horizon matches the fog, with a little warmth where the sun comes up
    fragmentShader: `varying vec3 d; uniform vec3 top; uniform vec3 low; uniform float glow;
      void main(){ float h = clamp(d.y * 1.75, 0.0, 1.0); vec3 c = mix(low, top, pow(h, 0.72));
        vec3 s = normalize(vec3(-0.5, 0.07, -0.86)); c += vec3(0.24, 0.13, 0.0) * glow * pow(max(dot(normalize(d), s), 0.0), 7.0);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }), [])
  useFrame(({ camera }) => {
    ref.current!.position.copy(camera.position)
    along(TOP, sky.n, mat.uniforms.top.value); along(LOW, sky.n, mat.uniforms.low.value)
    mat.uniforms.glow.value = 1 - sstep(0.4, 0.62, sky.n)
  })
  return <mesh ref={ref} material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[600, 32, 20]} /></mesh>
}

const cloudTex = (k: number) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 220
  const g = c.getContext('2d')!
  seed = 40 + k * 97
  // flat underneath, piled up on top
  for (let i = 0; i < 78; i++) {
    const t = rnd() * 2 - 1, x = 256 + t * 190, lift = (1 - t * t) * rnd() * 104, r = 20 + rnd() * 34 * (1 - Math.abs(t) * 0.65), y = 164 - lift
    const s = g.createRadialGradient(x, y, 0, x, y, r)
    s.addColorStop(0, 'rgba(255,255,255,.5)'); s.addColorStop(0.55, 'rgba(255,255,255,.27)'); s.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return t
}
const CLOUDS: [number, number, number, number][] = [[-345, 74, 1.25, 0], [-120, 150, 1.2, 1], [40, 118, 1.35, 2], [190, 150, 1.7, 0], [330, 96, 1.25, 1], [-95, 66, 0.72, 2], [130, 74, 0.62, 1], [-300, 178, 0.9, 2]]
const Clouds = ({ sky }: { sky: Sky }) => {
  const ref = useRef<THREE.Group>(null)
  const mats = useMemo(() => [0, 1, 2].map((k) => new THREE.MeshBasicMaterial({ map: cloudTex(k), transparent: true, depthWrite: false, fog: false, toneMapped: false })), [])
  const day = useMemo(() => C('#ffffff'), []), dusk = useMemo(() => C('#ff9d6b'), [])
  useFrame(({ camera, clock }) => {
    const g = ref.current!, o = 1 - sstep(0.42, 0.62, sky.n)
    g.visible = o > 0.01
    if (!g.visible) return
    g.position.set(camera.position.x + Math.sin(clock.elapsedTime * 0.012) * 40, 0, camera.position.z)
    for (const m of mats) { m.opacity = 0.92 * o; m.color.copy(day).lerp(dusk, sstep(0.15, 0.45, sky.n)) }
  })
  return <group ref={ref}>{CLOUDS.map(([x, y, s, k], i) => <mesh key={i} position={[x, y, -440 - i]} material={mats[k]} renderOrder={-5}><planeGeometry args={[150 * s, 64 * s]} /></mesh>)}</group>
}

// seen from the home screen only; the real city takes over once you are on the road
const Horizon = ({ sky }: { sky: Sky }) => {
  const ref = useRef<THREE.Group>(null)
  const box = useRef<THREE.InstancedMesh>(null)
  const far = useMemo(() => new THREE.MeshBasicMaterial({ color: '#9db9da', fog: false }), [])
  const hill = useMemo(() => new THREE.MeshBasicMaterial({ color: '#8fb0a8', fog: false }), [])
  const near = useMemo(() => new THREE.MeshBasicMaterial({ color: '#86ab88', fog: false }), [])
  useEffect(() => {
    seed = 23
    const o = new THREE.Object3D()
    for (let i = 0; i < 70; i++) {
      const x = -230 + i * 6.6 + rnd() * 5, k = Math.exp(-(((x + 95) / 95) ** 2)), h = 7 + rnd() * 12 + k * (12 + rnd() * 34), w = 4.5 + rnd() * 6
      o.position.set(x, h / 2 - 3, -330 - rnd() * 20); o.scale.set(w, h, 6); o.updateMatrix(); box.current!.setMatrixAt(i, o.matrix)
    }
    box.current!.instanceMatrix.needsUpdate = true
  }, [])
  const tint = useMemo(() => ({ far: C('#9db9da'), hill: C('#8fb0a8'), near: C('#86ab88'), low: new THREE.Color() }), [])
  useFrame(({ camera }) => {
    ref.current!.visible = camera.position.z > 0.25
    along(LOW, sky.n, tint.low)
    const t = sstep(0.1, 0.5, sky.n) * 0.7
    far.color.copy(tint.far).lerp(tint.low, t); hill.color.copy(tint.hill).lerp(tint.low, t); near.color.copy(tint.near).lerp(tint.low, t * 0.8)
  })
  return (
    <group ref={ref}>
      <instancedMesh ref={box} args={[undefined, undefined, 70]} material={far} frustumCulled={false}><boxGeometry /></instancedMesh>
      {([[-250, 120, 15], [-120, 95, 9], [20, 110, 11], [150, 130, 17], [280, 110, 13]] as const).map(([x, w, h]) => <mesh key={x} position={[x, -5, -260]} scale={[w, h, 24]} material={hill}><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
      {([[-150, 80, 7], [70, 90, 8], [190, 70, 6]] as const).map(([x, w, h]) => <mesh key={x} position={[x, -4, -190]} scale={[w, h, 18]} material={near}><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
    </group>
  )
}

const N = 24
const Trees = ({ sky }: { sky: Sky }) => {
  const leaf = useRef<THREE.InstancedMesh>(null), trunk = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {

    const parts = [[0, 0, 0, 1], [0.62, -0.28, 0.2, 0.68], [-0.58, -0.22, -0.18, 0.72], [0.08, 0.55, -0.1, 0.66], [-0.1, -0.35, 0.55, 0.6]].map(([x, y, z, r]) => {
      const raw = new THREE.IcosahedronGeometry(r, 3); raw.deleteAttribute('uv'); raw.deleteAttribute('normal')
      const g = mergeVertices(raw, 1e-3), p = g.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.06 * Math.sin(a * 9 + r * 20) * Math.sin(b * 8 + 2) * Math.sin(c * 9); p.setXYZ(i, a * k + x, b * k + y, c * k + z) }
      g.computeVertexNormals(); return g
    })
    const g = mergeGeometries(parts)
    // darker underneath, so the crown has weight
    const p = g.attributes.position, col = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) { const v = 0.52 + 0.48 * Math.min(1, Math.max(0, (p.getY(i) + 0.9) / 1.7)); col.fill(v, i * 3, i * 3 + 3) }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, vertexColors: true }), [])
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6b4c35', roughness: 1 }), [])
  useEffect(() => {
    seed = 31
    const o = new THREE.Object3D(), c = new THREE.Color()
    for (let i = 0; i < N; i++) {
      const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), z = (side < 0 ? -26 : -3) - row * 8.2 - rnd() * 4, s = 1.4 + rnd() * 0.95, x = side * (12 + rnd() * 4 + (row % 3 === 0 ? 8 : 0))
      o.rotation.set(0, rnd() * 6, 0); o.position.set(x, -2.2 + s * 2.05, z); o.scale.set(s, s * 1.12, s); o.updateMatrix(); leaf.current!.setMatrixAt(i, o.matrix)
      leaf.current!.setColorAt(i, c.setHSL(0.27 + rnd() * 0.06, 0.36 + rnd() * 0.12, 0.36 + rnd() * 0.08))
      o.position.set(x, -2.2 + s * 0.65, z); o.scale.set(s * 0.13, s * 1.3, s * 0.13); o.updateMatrix(); trunk.current!.setMatrixAt(i, o.matrix)
    }
    for (const m of [leaf, trunk]) { m.current!.instanceMatrix.needsUpdate = true; m.current!.computeBoundingSphere() }
    leaf.current!.instanceColor!.needsUpdate = true
  }, [])
  const root = useRef<THREE.Group>(null)
  useFrame(({ camera }) => { root.current!.visible = camera.position.z > -110; mat.color.setScalar(1 - 0.75 * sstep(0.35, 0.8, sky.n)); bark.color.set('#6b4c35').multiplyScalar(1 - 0.75 * sstep(0.35, 0.8, sky.n)) })
  return (
    <group ref={root}>
      <instancedMesh ref={leaf} args={[geo, mat, N]} />
      <instancedMesh ref={trunk} args={[undefined, bark, N]}><cylinderGeometry args={[0.8, 1.15, 1, 8]} /></instancedMesh>
    </group>
  )
}

const Morning = ({ sky }: { sky: Sky }) => <><Dome sky={sky} /><Clouds sky={sky} /><Horizon sky={sky} /><Trees sky={sky} /></>
export default Morning
