import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'

const MODEL = '/models/02_screen_wakes.glb'

type Line = { mesh: THREE.Mesh; sx: number }

const Monitor = () => {
  const { scene } = useGLTF(MODEL)
  const group = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const lines = useRef<Line[]>([])
  const start = useRef(performance.now())
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  const obj = useMemo(() => {
    const c = scene.clone(true)
    const found: THREE.Mesh[] = []
    c.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      m.material = (m.material as THREE.Material).clone()
      if (o.name === 'Plane') m.visible = false
      if (o.name === 'Cube') {
        const mat = m.material as THREE.MeshStandardMaterial
        mat.color = new THREE.Color('#13203f'); mat.emissive = new THREE.Color('#1a2c5c'); mat.emissiveIntensity = 0.9
      }
      if (/^Cube\d+$/.test(o.name)) found.push(m)
    })
    found.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    lines.current = found.map((m) => {
      const g = m.geometry.clone()
      g.computeBoundingBox()
      const minX = g.boundingBox!.min.x
      g.translate(-minX, 0, 0)
      m.geometry = g
      m.position.x += minX * m.scale.x
      return { mesh: m, sx: m.scale.x }
    })
    return c
  }, [scene])

  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame((_, dt) => {
    const g = group.current
    if (g) {
      const tx = reduced ? 0 : pointer.current.x * 0.22
      const ty = reduced ? 0 : pointer.current.y * 0.1
      g.rotation.y += (tx - g.rotation.y) * Math.min(1, dt * 3)
      g.rotation.x += (ty - g.rotation.x) * Math.min(1, dt * 3)
    }
    const t = (performance.now() - start.current) / 1000
    const total = lines.current.length
    lines.current.forEach((l, k) => {
      const begin = 0.5 + k * 0.22
      const frac = reduced ? 1 : Math.min(Math.max((t - begin) / 0.55, 0), 1)
      l.mesh.scale.x = Math.max(l.sx * frac, 1e-4)
    })
    void total
  })

  return (
    <group ref={group} rotation={[0, 0, 0]}>
      <primitive object={obj} />
      <mesh position={[0, 0, -0.1]}><boxGeometry args={[3.42, 2.17, 0.12]} /><meshStandardMaterial color="#0f1317" roughness={0.5} /></mesh>
      <mesh position={[0, -1.45, -0.2]}><boxGeometry args={[0.36, 0.62, 0.1]} /><meshStandardMaterial color="#1a2026" roughness={0.6} /></mesh>
      <mesh position={[0, -1.78, -0.05]}><boxGeometry args={[1.5, 0.08, 0.7]} /><meshStandardMaterial color="#1a2026" roughness={0.6} /></mesh>
    </group>
  )
}

const Hero3D = () => (
  <Canvas
    dpr={[1, 1.75]}
    gl={{ alpha: true, antialias: true }}
    camera={{ fov: 24, near: 0.1, far: 100, position: [0.8, 0.15, 9.6] }}
    onCreated={({ camera }) => camera.lookAt(0, -0.45, 0)}
    style={{ background: 'transparent' }}
  >
    <ambientLight intensity={1.1} />
    <directionalLight position={[3, 5, 6]} intensity={1.4} />
    <Monitor />
  </Canvas>
)

useGLTF.preload(MODEL)
export default Hero3D
