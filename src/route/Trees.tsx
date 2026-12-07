import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { sideAt, curve } from './path'

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}
const colorize = (g: THREE.BufferGeometry, hex: string, vary = 0) => {
  const base = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3), p = g.attributes.position
  for (let i = 0; i < n; i++) {
    const k = 1 + (hash(Math.round(p.getX(i) * 40), Math.round(p.getY(i) * 40), Math.round(p.getZ(i) * 40)) - 0.5) * vary
    a.set([base.r * k, base.g * k, base.b * k], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  return g
}
const blob = (r: number, x: number, y: number, z: number, hex: string) => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(r, 2)
  g.deleteAttribute('normal'); g.deleteAttribute('uv')
  g = mergeVertices(g) // shared corners, so the leaf mass shades smoothly instead of face by face
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) { // bumpy leaf mass, consistent across shared corners
    const k = 1 + (hash(Math.round(p.getX(i) * 30), Math.round(p.getY(i) * 30), Math.round(p.getZ(i) * 30)) - 0.5) * 0.26
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.9, p.getZ(i) * k)
  }
  g.translate(x, y, z); g.computeVertexNormals()
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)) // same attributes as the trunk so they merge
  return colorize(g, hex, 0.35)
}
const prep = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; return n }

const roundTree = () => {
  const trunk = new THREE.CylinderGeometry(0.14, 0.24, 2.6, 7); trunk.translate(0, 1.3, 0)
  return mergeGeometries([
    prep(colorize(trunk, '#5b4630', 0.3)),
    prep(blob(1.7, 0, 3.7, 0, '#2f6a35')), prep(blob(1.25, 1.0, 3.2, 0.3, '#3a7a3c')),
    prep(blob(1.2, -0.9, 3.3, -0.4, '#2a5f31')), prep(blob(1.0, 0.1, 4.7, 0.2, '#438544')),
  ])!
}
const palm = () => {
  const parts: THREE.BufferGeometry[] = []
  const trunk = new THREE.CylinderGeometry(0.16, 0.26, 5.4, 7); trunk.rotateZ(0.12); trunk.translate(0.3, 2.7, 0)
  parts.push(prep(colorize(trunk, '#7a6548', 0.35)))
  for (let i = 0; i < 9; i++) {
    const f = new THREE.ConeGeometry(0.32, 3.4, 4); f.scale(1, 1, 0.18); f.translate(0, 1.7, 0)
    f.rotateZ(1.15 + (i % 3) * 0.12); f.rotateY((i / 9) * Math.PI * 2); f.translate(0.65, 5.3, 0)
    parts.push(prep(colorize(f, i % 2 ? '#3d7a3f' : '#2f6b3a', 0.3)))
  }
  return mergeGeometries(parts)!
}

const Instances = ({ geo, spots, shade }: { geo: THREE.BufferGeometry; spots: { x: number; z: number; s: number; r: number }[]; shade: THREE.Material }) => {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    spots.forEach((s, i) => {
      e.set(0, s.r, 0); q.setFromEuler(e)
      ref.current?.setMatrixAt(i, m.compose(new THREE.Vector3(s.x, 0, s.z), q, new THREE.Vector3(s.s, s.s, s.s)))
    })
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [spots])
  return <instancedMesh ref={ref} args={[geo, shade, spots.length]} castShadow receiveShadow frustumCulled={false} />
}

export const Trees = ({ mobile }: { mobile: boolean }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), [])
  const { round, palms, gRound, gPalm } = useMemo(() => {
    const R: { x: number; z: number; s: number; r: number }[] = [], P: typeof R = []
    const step = mobile ? 0.02 : 0.011
    for (let u = 0.03, i = 0; u < 0.99; u += step, i++) {
      if (u > 0.55 && u < 0.76) continue // city blocks
      const side = hash(i, 3, 1) > 0.5 ? 1 : -1
      if (u > 0.34 && u < 0.54 && side > 0) continue // water on the left
      const off = side * (7 + hash(i, 5, 2) * 6)
      const v = sideAt(u, off), t = curve.getTangentAt(u)
      const spot = { x: v.x, z: v.z, s: 0.8 + hash(i, 7, 3) * 0.7, r: Math.atan2(t.x, t.z) + hash(i, 9, 4) * 6 }
      ;(u > 0.34 && u < 0.54 ? P : R).push(spot)
    }
    return { round: R, palms: P, gRound: roundTree(), gPalm: palm() }
  }, [mobile])
  return <>
    <Instances geo={gRound} spots={round} shade={mat} />
    <Instances geo={gPalm} spots={palms} shade={mat} />
  </>
}
