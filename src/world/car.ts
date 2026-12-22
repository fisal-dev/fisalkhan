import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/* An open two-seater drawn in code. 1 unit is 1 metre, the nose points to -z, the driver sits on the right. */

export const SEAT = new THREE.Vector3(0.37, 0.5, 0.3)
export const WHEEL = { pos: new THREE.Vector3(0.37, 0.93, -0.2), tilt: -0.42, r: 0.17 }
const AXLE = 1.24
const TYRE = 0.33

const glowTex = () => {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}
// light thrown on the road: narrow at the lamp, wide and faint further out
const beamTex = () => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256
  const g = c.getContext('2d')!
  const im = g.createImageData(128, 256)
  for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) {
    const v = 1 - y / 255, half = 0.16 + 0.8 * v
    const u = Math.abs(x / 63.5 - 1) / half
    const a = Math.max(0, 1 - u * u) ** 2 * Math.min(1, v * 9) * (1 - v) ** 1.4
    const i = (y * 128 + x) * 4
    im.data[i] = 255; im.data[i + 1] = 226; im.data[i + 2] = 176; im.data[i + 3] = 255 * a
  }
  g.putImageData(im, 0, 0)
  return new THREE.CanvasTexture(c)
}
const plateTex = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = '#f6f6f2'; g.beginPath(); g.roundRect(0, 0, 256, 64, 8); g.fill()
  g.strokeStyle = '#14181d'; g.lineWidth = 4; g.beginPath(); g.roundRect(5, 5, 246, 54, 6); g.stroke()
  g.fillStyle = '#14181d'; g.font = '700 42px "Schibsted Grotesk Variable", system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('F1SAL', 128, 47)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}

// side view of the body, u runs towards the nose
const bodySide = () => {
  const s = new THREE.Shape()
  s.moveTo(-1.98, 0.36)
  s.quadraticCurveTo(-2.1, 0.5, -2.08, 0.66)
  s.quadraticCurveTo(-2.04, 0.8, -1.84, 0.85)
  s.quadraticCurveTo(-1.35, 0.95, -0.95, 0.88)
  s.quadraticCurveTo(-0.6, 0.79, -0.1, 0.79)
  s.quadraticCurveTo(0.35, 0.79, 0.62, 0.86)
  s.quadraticCurveTo(1.3, 0.9, 1.8, 0.79)
  s.quadraticCurveTo(2.08, 0.72, 2.1, 0.56)
  s.quadraticCurveTo(2.1, 0.42, 1.98, 0.34)
  s.lineTo(AXLE + 0.41, 0.3)
  s.absarc(AXLE, 0.33, 0.41, 0, Math.PI, false)
  s.lineTo(AXLE - 0.41, 0.24)
  s.lineTo(-AXLE + 0.41, 0.24)
  s.absarc(-AXLE, 0.33, 0.41, 0, Math.PI, false)
  s.lineTo(-AXLE - 0.41, 0.31)
  s.closePath()
  return s
}
const hood = () => {
  const s = new THREE.Shape()
  s.moveTo(0.58, 0.45); s.lineTo(0.58, 0.88)
  s.quadraticCurveTo(1.3, 0.94, 1.78, 0.81)
  s.quadraticCurveTo(2.02, 0.75, 2.05, 0.6)
  s.quadraticCurveTo(2.05, 0.46, 1.95, 0.4)
  s.closePath()
  return s
}
const boot = () => {
  const s = new THREE.Shape()
  s.moveTo(-1.95, 0.4); s.quadraticCurveTo(-2.04, 0.5, -2.03, 0.66)
  s.quadraticCurveTo(-1.99, 0.82, -1.8, 0.87)
  s.quadraticCurveTo(-1.35, 0.97, -0.92, 0.9)
  s.lineTo(-0.92, 0.45); s.closePath()
  return s
}

// cuts a box-shaped piece out of a mesh and returns [the piece, what is left]
const cut = (g: THREE.BufferGeometry, planes: [axis: 0 | 1 | 2, at: number, keep: 1 | -1][]) => {
  const src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, N = src.attributes.normal
  type Pt = number[]
  const inn: Pt[] = [], out: Pt[] = []
  const fan = (poly: Pt[], to: Pt[]) => { for (let i = 1; i < poly.length - 1; i++) to.push(poly[0], poly[i], poly[i + 1]) }
  for (let i = 0; i < P.count; i += 3) {
    let poly: Pt[] = [0, 1, 2].map((k) => [P.getX(i + k), P.getY(i + k), P.getZ(i + k), N.getX(i + k), N.getY(i + k), N.getZ(i + k)])
    for (const [ax, at, keep] of planes) {
      const a: Pt[] = [], b: Pt[] = []
      poly.forEach((p, k) => {
        const q = poly[(k + 1) % poly.length], dp = (p[ax] - at) * keep, dq = (q[ax] - at) * keep
        ;(dp >= 0 ? a : b).push(p)
        if (dp >= 0 !== dq >= 0) { const t = dp / (dp - dq), m = p.map((v, j) => v + (q[j] - v) * t); a.push(m); b.push(m) }
      })
      if (b.length > 2) fan(b, out)
      poly = a
      if (poly.length < 3) break
    }
    if (poly.length > 2) fan(poly, inn)
  }
  return [inn, out].map((l) => {
    const o = new THREE.BufferGeometry()
    o.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap((p) => p.slice(0, 3)), 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(l.flatMap((p) => p.slice(3)), 3))
    o.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(l.length * 2), 2))
    return o
  })
}
// the driver's door: hinge line, and how far back and down it runs
const HINGE = new THREE.Vector3(0.85, 0, -0.42), DOOR_END = 0.62, DOOR_LOW = 0.34

export type Car = { show: (on: boolean) => void; door: (open: number) => void; grip: (out: THREE.Vector3) => THREE.Vector3; root: THREE.Group; steer: THREE.Group; roll: (metres: number) => void; lights: (night: number) => void }

export const buildCar = (paint = '#ffbe3a'): Car => {
  const root = new THREE.Group()
  const parts: Record<string, THREE.BufferGeometry[]> = {}
  const add = (mat: string, g: THREE.BufferGeometry, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const n = g.index ? g.toNonIndexed() : g
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k)
    n.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)))
    ;(parts[mat] ??= []).push(n)
  }
  const rb = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, r)
  const cyl = (r: number, h: number, n = 24) => new THREE.CylinderGeometry(r, r, h, n)
  // extruded along the width; u becomes -z
  const slab = (s: THREE.Shape, width: number, bevel: number) => {
    const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 12 })
    g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(Math.PI / 2)
    return g
  }
  const tube = (pts: [number, number, number][], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.08), 40, r, 8)

  // shell
  add('paint', slab(bodySide(), 0.18, 0.045), -0.77)
  const right = slab(bodySide(), 0.18, 0.045); right.translate(0.77, 0, 0)
  const [doorSkin, sideRest] = cut(right, [[2, HINGE.z, 1], [2, DOOR_END, -1], [1, DOOR_LOW, 1]])
  add('paint', sideRest); add('door:paint', doorSkin)
  add('paint', slab(hood(), 1.4, 0.04)); add('paint', slab(boot(), 1.4, 0.04))
  add('dark', rb(1.5, 0.16, 3.7, 0.04), 0, 0.3, 0)
  for (const x of [-1, 1]) for (const z of [-AXLE, AXLE]) add('dark', cyl(0.4, 0.42, 28), x * 0.6, 0.36, z, 0, 0, Math.PI / 2)
  // shut lines and handles
  for (const x of [-0.862, 0.862]) {
    const d = x > 0 ? 'door:' : ''
    add(d + 'dark', new THREE.BoxGeometry(0.006, 0.42, 0.012), x, 0.55, -0.414)
    add(d + 'dark', new THREE.BoxGeometry(0.006, 0.42, 0.012), x, 0.55, 0.614)
    add(d + 'dark', new THREE.BoxGeometry(0.006, 0.012, 1.04), x, 0.346, 0.1)
    add(d + 'chrome', rb(0.03, 0.03, 0.17, 0.012), x * 1.01, 0.7, 0.45)
    add('chrome', new THREE.BoxGeometry(0.012, 0.025, 1.55), x, 0.27, 0)
  }
  add('dark', new THREE.BoxGeometry(1.42, 0.008, 0.012), 0, 0.915, -0.72)
  add('dark', new THREE.BoxGeometry(1.3, 0.008, 0.012), 0, 0.915, 1.02)
  // cabin
  add('dark', rb(1.4, 0.06, 1.6, 0.02), 0, 0.36, 0.15)
  add('leather', rb(1.42, 0.2, 0.2, 0.07), 0, 0.84, -0.53)
  add('leather', rb(0.16, 0.16, 1.0, 0.05), 0, 0.5, 0.1)
  for (const x of [-0.37, 0.37]) {
    add('leather', rb(0.52, 0.16, 0.56, 0.06), x, 0.44, 0.24)
    add('leather', rb(0.52, 0.66, 0.16, 0.07), x, 0.75, 0.6, 0.2)
    add('leather', rb(0.27, 0.17, 0.11, 0.05), x, 1.14, 0.69, 0.2)
    for (const k of [-0.12, 0, 0.12]) add('stitch', new THREE.BoxGeometry(0.008, 0.46, 0.008), x + k, 0.77, 0.512, 0.2)
  }
  add('leather', rb(1.4, 0.09, 0.32, 0.045), 0, 0.9, 0.86)
  add('leather', rb(0.05, 0.3, 1.35, 0.02), -0.715, 0.66, 0.15)
  add('leather', rb(0.05, 0.3, 0.1, 0.02), 0.715, 0.66, -0.475); add('leather', rb(0.05, 0.3, 0.2, 0.02), 0.715, 0.66, 0.725)
  // inside of the door, its edges, and the frame it shuts into
  add('door:leather', rb(0.05, 0.4, 1.02, 0.02), 0.69, 0.57, 0.1); add('door:stitch', rb(0.05, 0.05, 0.46, 0.02), 0.655, 0.6, 0.12); add('door:chrome', rb(0.03, 0.02, 0.12, 0.008), 0.655, 0.7, -0.2)
  for (const z of [-0.417, 0.617]) add('door:dark', new THREE.BoxGeometry(0.16, 0.42, 0.004), 0.77, 0.56, z)
  add('door:dark', new THREE.BoxGeometry(0.16, 0.004, 1.03), 0.77, 0.343, 0.1)
  for (const z of [-0.424, 0.624]) add('dark', new THREE.BoxGeometry(0.17, 0.44, 0.004), 0.77, 0.56, z)
  add('dark', new THREE.BoxGeometry(0.18, 0.004, 1.04), 0.77, 0.337, 0.1)
  // windscreen
  add('chrome', tube([[-0.72, 0.86, -0.62], [-0.66, 1.27, -0.36], [0.66, 1.27, -0.36], [0.72, 0.86, -0.62]], 0.018))
  add('chrome', rb(0.2, 0.06, 0.03, 0.015), 0, 1.2, -0.35)
  for (const x of [-1, 1]) { add('paint', rb(0.17, 0.11, 0.1, 0.04), x * 0.95, 0.94, -0.42); add('chrome', new THREE.BoxGeometry(0.13, 0.08, 0.005), x * 0.95, 0.94, -0.368); add('dark', cyl(0.012, 0.12, 8), x * 0.87, 0.88, -0.42, 0, 0, x * 0.9) }
  // nose
  add('dark', rb(0.94, 0.17, 0.08, 0.05), 0, 0.53, -2.04)
  for (let i = -5; i <= 5; i++) add('chrome', new THREE.BoxGeometry(0.012, 0.13, 0.02), i * 0.078, 0.53, -2.083)
  add('chrome', rb(1.68, 0.075, 0.1, 0.035), 0, 0.37, -2.09)
  for (const x of [-0.64, 0.64]) { add('chrome', new THREE.TorusGeometry(0.118, 0.018, 10, 32), x, 0.64, -2.09); add('chrome', cyl(0.118, 0.1, 28), x, 0.64, -2.045, Math.PI / 2) }
  // tail
  add('chrome', rb(1.68, 0.075, 0.1, 0.035), 0, 0.41, 2.08)
  for (const x of [-0.45, 0.45]) add('chrome', cyl(0.035, 0.18, 14), x, 0.29, 2.03, Math.PI / 2)
  add('dark', rb(0.62, 0.17, 0.03, 0.02), 0, 0.57, 2.05)

  const mats: Record<string, THREE.Material> = {
    paint: new THREE.MeshStandardMaterial({ color: paint, roughness: 0.32, metalness: 0.08 }),
    dark: new THREE.MeshStandardMaterial({ color: '#14181e', roughness: 0.75 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#d5dce4', roughness: 0.22, metalness: 0.35 }),
    leather: new THREE.MeshStandardMaterial({ color: '#8a4f2d', roughness: 0.7 }),
    stitch: new THREE.MeshStandardMaterial({ color: '#5f3319', roughness: 0.9 }),
  }
  // one mesh per material keeps the whole car to a handful of draw calls
  const door = new THREE.Group(); door.position.copy(HINGE); root.add(door)
  for (const k of Object.keys(parts)) {
    const g = mergeGeometries(parts[k])
    if (k.startsWith('door:')) { g.translate(-HINGE.x, 0, -HINGE.z); door.add(new THREE.Mesh(g, mats[k.slice(5)])) } else root.add(new THREE.Mesh(g, mats[k]))
  }

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.47), new THREE.MeshStandardMaterial({ color: '#bfe0f5', transparent: true, opacity: 0.16, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }))
  glass.position.set(0, 1.065, -0.49); glass.rotation.x = 0.56; root.add(glass)
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.125), new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.6 }))
  plate.position.set(0, 0.57, 2.069); root.add(plate)

  // steering wheel
  const steer = new THREE.Group()
  const rim = new THREE.Mesh(new THREE.TorusGeometry(WHEEL.r, 0.014, 10, 36), mats.dark)
  steer.add(rim)
  for (const a of [0, 2.1, 4.2]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, WHEEL.r, 0.01), mats.chrome); m.position.set(Math.sin(a + Math.PI) * WHEEL.r / 2, Math.cos(a + Math.PI) * WHEEL.r / 2, 0); m.rotation.z = -(a + Math.PI); steer.add(m) }
  const hold = new THREE.Group(); hold.position.copy(WHEEL.pos); hold.rotation.x = WHEEL.tilt; hold.add(steer); root.add(hold)

  // wheels
  const tyreG = new THREE.LatheGeometry([[0.2, -0.1], [0.3, -0.105], [0.325, -0.085], [0.33, 0], [0.325, 0.085], [0.3, 0.105], [0.2, 0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 36)
  const rims: THREE.BufferGeometry[] = []
  const pushRim = (g: THREE.BufferGeometry, m = new THREE.Matrix4()) => { const n = g.index ? g.toNonIndexed() : g; n.applyMatrix4(m); rims.push(n) }
  pushRim(new THREE.TorusGeometry(0.205, 0.016, 8, 32), new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0.085, 0))
  pushRim(cyl(0.05, 0.06, 18), new THREE.Matrix4().makeTranslation(0, 0.07, 0))
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; pushRim(new THREE.BoxGeometry(0.17, 0.018, 0.018), new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0.12, 0.07, 0))) }
  const rimG = mergeGeometries(rims), backG = cyl(0.2, 0.08, 28)
  const spin: THREE.Group[] = []
  for (const x of [-1, 1]) for (const z of [-AXLE, AXLE]) {
    const hub = new THREE.Group(); hub.position.set(x * 0.755, TYRE, z); hub.rotation.z = -x * Math.PI / 2
    const w = new THREE.Group(); w.add(new THREE.Mesh(tyreG, mats.dark), new THREE.Mesh(rimG, mats.chrome), new THREE.Mesh(backG, mats.dark)); w.userData.side = x
    hub.add(w); root.add(hub); spin.push(w)
  }

  // lamps
  const head = new THREE.MeshBasicMaterial({ color: '#e9eef2', toneMapped: false })
  const tail = new THREE.MeshBasicMaterial({ color: '#8f1a1a', toneMapped: false })
  const gt = glowTex()
  const glow = (color: string) => new THREE.SpriteMaterial({ map: gt, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })
  const hg = glow('#fff0cf'), tg = glow('#ff3b30')
  for (const x of [-0.64, 0.64]) {
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.103, 28), head); l.position.set(x, 0.64, -2.098); l.rotation.y = Math.PI; root.add(l)
    const s = new THREE.Sprite(hg); s.scale.setScalar(1.1); s.position.set(x, 0.64, -2.16); root.add(s)
  }
  for (const x of [-0.61, 0.61]) {
    const l = new THREE.Mesh(rb(0.27, 0.1, 0.05, 0.022), tail); l.position.set(x, 0.65, 2.055); root.add(l)
    const s = new THREE.Sprite(tg); s.scale.setScalar(0.85); s.position.set(x, 0.65, 2.14); root.add(s)
  }
  const beamMat = new THREE.MeshBasicMaterial({ map: beamTex(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })
  for (const x of [-0.64, 0.64]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 20), beamMat); b.rotation.x = -Math.PI / 2; b.position.set(x * 1.1, 0.045, -11.9); root.add(b) }

  // soft shadow that keeps it on the road
  const sc = document.createElement('canvas'); sc.width = 64; sc.height = 128
  const sg = sc.getContext('2d')!; sg.filter = 'blur(9px)'; sg.fillStyle = '#000'; sg.fillRect(13, 15, 38, 98)
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0.6, depthWrite: false }))
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; root.add(sh)

  // a little warm light over the cabin after dark, so the driver never turns into a silhouette
  const lamp = new THREE.PointLight('#ffd9a8', 0, 4.2, 1.4); lamp.position.set(0.9, 2.0, 1.0); root.add(lamp)

  const c0 = new THREE.Color('#e9eef2'), c1 = new THREE.Color('#fff6df'), t0 = new THREE.Color('#8f1a1a'), t1 = new THREE.Color('#ff4238')
  return {
    root, steer,
    // the lamp stays on the books even when the car is out of sight: changing the number of lights rebuilds every material
    show: (on) => { for (const o of root.children) if (o !== lamp) o.visible = on },
    door: (k) => { door.rotation.y = 1.04 * k },
    // where a hand takes the door from inside: on its top edge, a little behind the hinge
    grip: (out) => { door.updateWorldMatrix(true, false); return door.localToWorld(out.set(-0.1, 0.8, 0.36)) },
    roll: (m) => { for (const w of spin) w.rotation.y += (w.userData.side * m) / TYRE },
    lights: (n) => {
      head.color.copy(c0).lerp(c1, n); tail.color.copy(t0).lerp(t1, n)
      hg.opacity = 0.75 * n; tg.opacity = 0.6 * n; beamMat.opacity = 0.55 * n; lamp.intensity = 9 * n
    },
  }
}
