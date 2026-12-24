import * as THREE from 'three'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// a round, slightly uneven tree top, darker underneath
export const crown = () => {
  const parts = [[0, 0, 0, 1], [0.62, -0.28, 0.2, 0.68], [-0.58, -0.22, -0.18, 0.72], [0.08, 0.55, -0.1, 0.66], [-0.1, -0.35, 0.55, 0.6], [0.52, 0.3, 0.42, 0.44], [-0.5, 0.36, 0.3, 0.46], [0.42, 0.24, -0.5, 0.48], [-0.42, 0.3, -0.48, 0.42], [0.86, 0.06, -0.24, 0.4], [-0.9, 0.08, 0.22, 0.42], [0.12, 0.96, 0.12, 0.4]].map(([x, y, z, r]) => {
    const raw = new THREE.IcosahedronGeometry(r, 2); raw.deleteAttribute('uv'); raw.deleteAttribute('normal')
    const g = mergeVertices(raw, 1e-3), p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.07 * Math.sin(a * 9 + r * 20) * Math.sin(b * 8 + 2) * Math.sin(c * 9) + 0.05 * Math.sin(a * 23 + b * 17) * Math.sin(c * 21 + r * 9); p.setXYZ(i, a * k + x, b * k + y, c * k + z) }
    g.computeVertexNormals(); return g
  })
  const g = mergeGeometries(parts)
  // darker underneath, so the crown has weight
  const p = g.attributes.position, col = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { const y = Math.min(1, Math.max(0, (p.getY(i) + 0.9) / 2.1)), v = 0.44 + 0.6 * y, leaf = 1 + 0.1 * Math.sin(p.getX(i) * 13 + i) * Math.sin(p.getZ(i) * 15); col[i * 3] = v * leaf * (0.92 + 0.2 * y); col[i * 3 + 1] = v * leaf; col[i * 3 + 2] = v * leaf * (1.04 - 0.16 * y) }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return g
}
