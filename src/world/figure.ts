import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { rig, type Figure } from './driver'

/* Fisal, sculpted for this page: one smooth body on a skeleton, with a separate head so he can look around. */

const EYE = new THREE.Vector3(0.375, 0.03, 0.735)
const R = 0.235      // eyeball, in head units
const HEAD = 0.134   // metres per head unit

// a soft edge of light, so he stands out from the road by day and by night
const fill = { value: 0 }
const rimmed = (m: THREE.MeshStandardMaterial, k = 0.32) => {
  m.vertexColors = true
  m.onBeforeCompile = (s) => {
    s.uniforms.uFill = fill
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFill;')
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float rim = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 3.0);
      totalEmissiveRadiance += diffuseColor.rgb * uFill;
      totalEmissiveRadiance += rim * ${k.toFixed(2)} * (diffuseColor.rgb * 0.6 + vec3(0.16, 0.2, 0.28));`)
  }
  return m
}

const eyes = (face: THREE.Object3D) => {
  const head = new THREE.Group()
  head.position.set(0, 0.15, 0.012); head.scale.setScalar(HEAD); face.add(head)
  const std = (color: string, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness })
  const white = std('#f4f1ec', 0.28), ring = std('#1c0f09', 0.2), iris = std('#5a3019', 0.15), pupil = std('#0a0605', 0.1), skin = std('#bd8259', 0.55), teeth = std('#fbf8f2', 0.35), mouth = std('#471b19', 0.8), glint = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })
  const lids: THREE.Object3D[] = [], balls: THREE.Object3D[] = []
  glint.transparent = true
  const disc = (r: number, lift: number, m: THREE.Material) => { const o = new THREE.Mesh(new THREE.SphereGeometry(R + lift, 28, 8, 0, Math.PI * 2, 0, Math.asin(r / R)), m); o.rotation.x = Math.PI / 2; return o }
  for (const x of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(EYE.x * x, EYE.y, EYE.z)
    const ball = new THREE.Group(); ball.rotation.y = x * 0.05; balls.push(ball)
    ball.add(new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), white), disc(0.128, 0.002, ring), disc(0.112, 0.004, iris), disc(0.064, 0.006, pupil))
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), glint); g.position.set(0.05, 0.06, R - 0.012); eye.add(ball, g)
    const lid = new THREE.Group(), l = new THREE.Mesh(new THREE.SphereGeometry(R + 0.011, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin); lid.add(l); lid.rotation.x = -0.5; lid.visible = false; eye.add(lid); lids.push(lid)
    head.add(eye)
  }
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.11, 24, 1, true, -0.42, 0.84), teeth); t.position.set(0, -0.6, 0.355); teeth.side = THREE.DoubleSide
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), mouth); m.scale.set(1, 0.5, 0.5); m.position.set(0, -0.62, 0.715)
  head.add(t, m)
  return { lids, balls, glint }
}

export const loadFigure = async (url = '/models/fisal.glb'): Promise<Figure> => {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)
  const root = new THREE.Group(); root.add(...g.scene.children)
  let face: THREE.Object3D | undefined
  root.traverse((o) => {
    if (o.name === 'Face') face = o
    const m = o as THREE.Mesh
    if (m.isMesh) { m.frustumCulled = false; rimmed(m.material as THREE.MeshStandardMaterial) }
  })
  const { lids, balls, glint } = eyes(face!)
  const f = rig(root)
  f.face = face
  // 0 is open, 1 is closed
  f.blink = (v) => { glint.opacity = v > 0.5 ? 0 : 1; for (const l of lids) { l.visible = v > 0.02; l.rotation.x = -0.75 + 1.5 * v } }
  f.gaze = (x, y) => { balls.forEach((b, i) => b.rotation.set(y, x + (i ? 0.05 : -0.05), 0)) }
  // after dark he keeps a little light of his own, so his face still reads
  f.night = (n) => { fill.value = 0.34 * n }
  return f
}
