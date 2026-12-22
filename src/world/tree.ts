import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// a round, slightly uneven tree top, darker underneath
export const crown = () => {
  const parts = [[0, 0, 0, 1], [0.62, -0.28, 0.2, 0.68], [-0.58, -0.22, -0.18, 0.72], [0.08, 0.55, -0.1, 0.66], [-0.1, -0.35, 0.55, 0.6]].map(([x, y, z, r]) => {
    const raw = new THREE.IcosahedronGeometry(r, 2); raw.deleteAttribute('uv'); raw.deleteAttribute('normal')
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
}
