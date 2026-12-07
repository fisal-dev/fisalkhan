import * as THREE from 'three'

const pts = [
  [0, 10], [0, 0], [3, -20], [-3, -45], [4, -70], [-2, -100], [6, -118],
  [14, -130], [8, -142], [-2, -155], [0, -175], [0, -200],
].map(([x, z]) => new THREE.Vector3(x, 1.7, z))

export const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)

const clamp = (u: number) => Math.min(Math.max(u, 0), 1)
export const at = (u: number) => curve.getPointAt(clamp(u))
export const normalAt = (u: number) => {
  const t = curve.getTangentAt(clamp(u))
  return new THREE.Vector3(-t.z, 0, t.x).normalize()
}
export const sideAt = (u: number, off: number) =>
  at(u).clone().addScaledVector(normalAt(u), off).setY(0)
