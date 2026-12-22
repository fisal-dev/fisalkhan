import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SEAT, WHEEL } from './car'

/* Poses are worked out once from the bones' own positions, then blended. Any figure with these bone names works. */

type Bones = Record<string, THREE.Object3D>
export type PoseName = 'stand' | 'hiA' | 'hiB' | 'drive' | 'byeA' | 'byeB'
export type Figure = { root: THREE.Object3D; hipY: number; pose: (name: PoseName, k: number) => void; face?: THREE.Object3D; blink?: (closed: number) => void }

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1)

export const rig = (root: THREE.Object3D): Figure => {
  const b: Bones = {}
  root.traverse((o) => { if (o.name && !(o as THREE.Mesh).isMesh) b[o.name] ??= o })
  root.updateMatrixWorld(true)
  const names = Object.keys(b).filter((n) => /Hips|Spine|Neck|Head$|Arm|Hand|UpLeg|Leg|Foot/.test(n))
  const rest = new Map(names.map((n) => [n, b[n].quaternion.clone()]))
  const at = (n: string) => b[n].getWorldPosition(new THREE.Vector3())
  const turn = (n: string, q: THREE.Quaternion) => {
    if (!b[n]) return
    const w = b[n].getWorldQuaternion(new THREE.Quaternion()).premultiply(q)
    b[n].quaternion.copy(b[n].parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(w))
    b[n].updateMatrixWorld(true)
  }
  const spin = (n: string, axis: THREE.Vector3, a: number) => turn(n, new THREE.Quaternion().setFromAxisAngle(axis, a))
  const aim = (n: string, child: string, d: THREE.Vector3) => turn(n, new THREE.Quaternion().setFromUnitVectors(at(child).sub(at(n)).normalize(), d.clone().normalize()))
  // two-bone reach: puts the wrist on a point, elbow towards `pole`
  const reach = (S: string, target: THREE.Vector3, pole: THREE.Vector3) => {
    const s = at(S + 'Arm'), l1 = at(S + 'ForeArm').distanceTo(s), l2 = at(S + 'Hand').distanceTo(at(S + 'ForeArm'))
    const d = target.clone().sub(s), len = Math.min(d.length(), (l1 + l2) * 0.995); d.normalize()
    const a = Math.acos(THREE.MathUtils.clamp((l1 * l1 + len * len - l2 * l2) / (2 * l1 * len), -1, 1))
    const side = pole.clone().sub(d.clone().multiplyScalar(pole.dot(d))).normalize()
    aim(S + 'Arm', S + 'ForeArm', d.clone().multiplyScalar(Math.cos(a)).add(side.multiplyScalar(Math.sin(a))))
    aim(S + 'ForeArm', S + 'Hand', s.add(d.multiplyScalar(len)).sub(at(S + 'ForeArm')))
  }
  const fingers = (S: string, amount: number) => {
    const s = S === 'Left' ? -1 : 1
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const [i, a] of [[1, 1.0], [2, 1.3], [3, 0.7]] as const) spin(`${S}Hand${f}${i}`, Z, s * a * amount)
  }
  const down = (S: string, x: number) => { aim(S + 'Arm', S + 'ForeArm', V(0.17 * x, -1, 0.02)); aim(S + 'ForeArm', S + 'Hand', V(0.06 * x, -1, 0.16)) }

  const hipY = at('Hips').y
  const seat = (lookBack: boolean) => {
    fingers('Left', 1); if (!lookBack) fingers('Right', 1)
    spin('Spine', X, -0.1)
    if (lookBack) { spin('Spine1', Y, -0.3); spin('Spine2', Y, -0.32); spin('Neck', Y, -0.4); spin('Head', Y, -0.55) }
    for (const [S, x] of [['Left', 1], ['Right', -1]] as const) { aim(S + 'UpLeg', S + 'Leg', V(0.16 * x, 0.12, 1)); aim(S + 'Leg', S + 'Foot', V(0, -0.62, 1)); }
    // the wheel, seen from the figure: it faces +z here and is turned round when it sits in the car
    const w = WHEEL.pos.clone().sub(SEAT), c = V(0, hipY + w.y, -w.z)
    for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
      if (lookBack && S === 'Right') continue
      reach(S, c.clone().add(V(x * (WHEEL.r + 0.01), 0.03, -0.07)), V(0.55 * x, -1, 0))
    }
  }
  const poses: Record<PoseName, () => void> = {
    stand: () => { fingers('Left', 0.25); fingers('Right', 0.25); down('Left', 1); down('Right', -1) },
    hiA: () => { fingers('Left', 0.25); down('Left', 1); aim('RightArm', 'RightForeArm', V(-0.9, -0.1, 0.3)); aim('RightForeArm', 'RightHand', V(-0.5, 1, 0.22)); spin('Head', Z, -0.05) },
    hiB: () => { fingers('Left', 0.25); down('Left', 1); aim('RightArm', 'RightForeArm', V(-0.9, -0.04, 0.3)); aim('RightForeArm', 'RightHand', V(0.12, 1, 0.22)); spin('Head', Z, -0.09) },
    drive: () => seat(false),
    byeA: () => { seat(true); aim('RightArm', 'RightForeArm', V(-0.5, 0.55, 0.55)); aim('RightForeArm', 'RightHand', V(-0.1, 1, -0.05)) },
    byeB: () => { seat(true); aim('RightArm', 'RightForeArm', V(-0.5, 0.6, 0.55)); aim('RightForeArm', 'RightHand', V(-0.1, 1, 0.75)) },
  }
  const saved = {} as Record<PoseName, Map<string, THREE.Quaternion>>
  for (const p of Object.keys(poses) as PoseName[]) {
    for (const [n, q] of rest) b[n].quaternion.copy(q)
    root.updateMatrixWorld(true)
    poses[p]()
    saved[p] = new Map(names.map((n) => [n, b[n].quaternion.clone()]))
  }
  // bones that never move between poses are skipped every frame
  const live = names.filter((n) => Object.values(saved).some((s) => s.get(n)!.angleTo(saved.stand.get(n)!) > 0.002))
  for (const [n, q] of saved.stand) b[n].quaternion.copy(q)
  return { root, hipY, pose: (name, k) => { for (const n of live) b[n].quaternion.slerp(saved[name].get(n)!, k) } }
}

/* ---------- the drawn figure: white tee, jeans, brown shoes, dark hair and beard ---------- */
export const buildFigure = (): Figure => {
  const m = (color: string, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness })
  const skin = m('#c08a63', 0.62), hair = m('#1d1613', 0.8), tee = m('#f4f6f9'), rib = m('#dfe5ec'), denim = m('#34558c'), cuff = m('#8fa8cd'), shoe = m('#8a5231', 0.55), sole = m('#f3f1eb'), white = m('#ffffff', 0.35), dark = m('#20140e', 0.25), blush = m('#b2775a', 0.7), teeth = m('#fbfaf7', 0.4), mouth = m('#5b2a25', 0.7)
  const root = new THREE.Group()
  const J: Record<string, THREE.Object3D> = {}
  const joint = (name: string, parent: string | null, x: number, y: number, z: number) => {
    const o = new THREE.Object3D(); o.name = name
    const p = parent ? J[parent] : root
    const w = parent ? (J[parent].userData.w as THREE.Vector3) : V(0, 0, 0)
    o.userData.w = V(x, y, z); o.position.set(x - w.x, y - w.y, z - w.z); p.add(o); J[name] = o
  }
  joint('Hips', null, 0, 0.93, 0); joint('Spine', 'Hips', 0, 1.03, 0); joint('Spine1', 'Spine', 0, 1.15, 0); joint('Spine2', 'Spine1', 0, 1.28, 0)
  joint('Neck', 'Spine2', 0, 1.455, 0); joint('Head', 'Neck', 0, 1.52, 0.005)
  for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
    joint(S + 'Arm', 'Spine2', 0.168 * x, 1.392, 0); joint(S + 'ForeArm', S + 'Arm', 0.435 * x, 1.392, 0); joint(S + 'Hand', S + 'ForeArm', 0.67 * x, 1.392, 0)
    for (const [f, z, l] of [['Index', 0.03, 0.036], ['Middle', 0.01, 0.04], ['Ring', -0.01, 0.037], ['Pinky', -0.029, 0.03]] as const) {
      joint(`${S}Hand${f}1`, S + 'Hand', 0.752 * x, 1.392, z); joint(`${S}Hand${f}2`, `${S}Hand${f}1`, (0.752 + l) * x, 1.392, z * 1.12)
    }
    joint(S + 'UpLeg', 'Hips', 0.092 * x, 0.88, 0); joint(S + 'Leg', S + 'UpLeg', 0.098 * x, 0.49, 0); joint(S + 'Foot', S + 'Leg', 0.1 * x, 0.09, 0)
  }
  // the head is drawn on its own node, so he can glance around on top of any pose
  const face = new THREE.Group(); J.Head.add(face); J.Face = face
  // everything on one bone that shares a material becomes a single mesh
  const parts = new Map<string, { j: string; mat: THREE.Material; list: THREE.BufferGeometry[] }>()
  const put = (j: string, g: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, s: [number, number, number] = [1, 1, 1], r: [number, number, number] = [0, 0, 0]) => {
    const n = g.index ? g.toNonIndexed() : g
    n.deleteAttribute('uv')
    n.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s)))
    const k = `${j}|${mat.uuid}`
    const b = parts.get(k) ?? { j, mat, list: [] }
    b.list.push(n); parts.set(k, b)
  }
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 4, 10)
  const ball = (r: number) => new THREE.SphereGeometry(r, 16, 12)
  const lathe = (p: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([a, c]) => new THREE.Vector2(a, c))).getPoints(18), 22)
  // a limb that swells and tapers: [distance along, radius]
  const limb = (p: [number, number][], x: number) => { const g = lathe(p.map(([d, r]) => [r, d])); g.rotateZ(-x * Math.PI / 2); return g }
  const leg = (p: [number, number][]) => { const g = lathe(p.map(([d, r]) => [r, d])); g.rotateX(Math.PI); return g }

  // torso
  put('Spine', lathe([[0.001, -0.175], [0.158, -0.172], [0.168, -0.13], [0.162, -0.02], [0.166, 0.1], [0.186, 0.24], [0.19, 0.32], [0.166, 0.385], [0.105, 0.425], [0.062, 0.436], [0.001, 0.437]]), tee, 0, 0, 0, [1, 1, 0.68])
  put('Spine', new THREE.TorusGeometry(0.066, 0.0105, 6, 24), rib, 0, 0.428, 0.004, [1, 0.9, 1], [Math.PI / 2 + 0.16, 0, 0])
  put('Hips', lathe([[0.001, -0.115], [0.09, -0.11], [0.148, -0.05], [0.15, 0.0], [0.13, 0.03], [0.001, 0.05]]), denim, 0, 0, 0, [1, 1, 0.68])
  put('Neck', new THREE.CylinderGeometry(0.047, 0.055, 0.15, 24), skin, 0, 0.012, -0.004)

  // head
  const skull = lathe([[0.001, -0.128], [0.045, -0.122], [0.082, -0.096], [0.108, -0.045], [0.119, 0.02], [0.116, 0.075], [0.09, 0.122], [0.045, 0.144], [0.001, 0.15]])
  const Y0 = 0.15
  put('Face', skull, skin, 0, Y0, 0.008, [1, 1, 1.05])
  // hair: a cap that sits high on the forehead, a swept fringe and trimmed sides
  put('Face', new THREE.SphereGeometry(0.1315, 30, 16, 0, Math.PI * 2, 0, 1.5), hair, 0, Y0 + 0.028, -0.006, [0.975, 1.03, 1.05], [-0.4, 0, 0])
  put('Face', new THREE.SphereGeometry(0.1305, 22, 10, Math.PI * 1.04, Math.PI * 0.92, 1.1, 1.0), hair, 0, Y0 + 0.028, -0.004, [0.985, 1.02, 1.04])
  for (const [x, y, z, l, t] of [[-0.052, 0.134, 0.072, 0.045, 0.5], [-0.02, 0.15, 0.082, 0.06, 0.22], [0.022, 0.151, 0.08, 0.06, -0.06], [0.06, 0.134, 0.066, 0.045, -0.45]] as const) put('Face', cap(0.022, l), hair, x, Y0 + y, z, [1, 0.95, 1.15], [0, 0.1, Math.PI / 2 + t])
  for (const x of [-1, 1]) put('Face', ball(0.04), hair, x * 0.092, Y0 + 0.083, 0.036, [0.62, 0.92, 1.0], [0.2, x * 0.35, x * -0.35])
  // beard hugs the jaw, with a gap for the smile
  const beard = lathe([[0.001, -0.137], [0.05, -0.131], [0.0885, -0.103], [0.1135, -0.05], [0.1185, -0.018]])
  const bp = beard.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < bp.count; i++) {
    // drop the top edge towards the mouth, so the cheeks stay clear
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), front = Math.max(0, z / 0.12)
    const top = -0.018 - 0.052 * front * front + 0.012 * Math.max(0, -z / 0.12)
    if (y > top) bp.setXYZ(i, x * 0.985, top + (y - top) * 0.04, z * 0.985)
  }
  beard.computeVertexNormals()
  put('Face', beard, hair, 0, Y0, 0.0085, [1, 1, 1.055])
  for (const x of [-1, 1]) {
    put('Face', cap(0.0082, 0.031), hair, x * 0.0205, Y0 - 0.0425, 0.1245, [1, 1, 0.7], [0, x * 0.18, Math.PI / 2 + x * 0.3])
    put('Face', cap(0.0125, 0.052), hair, x * 0.113, Y0 - 0.002, 0.018, [0.55, 1, 1.5], [0.06, 0, 0])
    put('Face', ball(0.027), skin, x * 0.119, Y0 + 0.006, -0.004, [0.5, 1.12, 0.82], [0, x * -0.25, 0]); put('Face', ball(0.014), blush, x * 0.1265, Y0 + 0.006, 0.004, [0.4, 1.15, 0.7])
    put('Face', cap(0.0062, 0.034), hair, x * 0.0455, Y0 + 0.074, 0.1195, [1.15, 1, 0.9], [0.1, x * 0.36, Math.PI / 2 - x * 0.12])
  }
  // smile
  const grin = new THREE.Shape(); grin.moveTo(-0.029, 0); grin.quadraticCurveTo(0, -0.008, 0.029, 0); grin.quadraticCurveTo(0.02, -0.023, 0, -0.0235); grin.quadraticCurveTo(-0.02, -0.023, -0.029, 0)
  const gg = new THREE.ShapeGeometry(grin, 16)
  const curve = (g: THREE.BufferGeometry, r: number) => { const q = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - (q.getX(i) ** 2) / (2 * r)); g.computeVertexNormals(); return g }
  put('Face', curve(gg, 0.11), mouth, 0, Y0 - 0.052, 0.1238)
  const tg = new THREE.Shape(); tg.moveTo(-0.023, -0.0022); tg.quadraticCurveTo(0, -0.008, 0.023, -0.0022); tg.quadraticCurveTo(0.017, -0.0125, 0, -0.0145); tg.quadraticCurveTo(-0.017, -0.0125, -0.023, -0.0022)
  put('Face', curve(new THREE.ShapeGeometry(tg, 16), 0.11), teeth, 0, Y0 - 0.052, 0.1246)
  // nose
  put('Face', cap(0.0098, 0.032), skin, 0, Y0 + 0.004, 0.1235, [1, 1, 0.9], [-0.22, 0, 0]); put('Face', ball(0.0145), skin, 0, Y0 - 0.015, 0.1295, [1.15, 0.85, 0.85])
  // eyes, with lids that close when he blinks
  const lids: THREE.Object3D[] = []
  for (const x of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(x * 0.043, Y0 + 0.032, 0.1135); e.rotation.y = x * 0.3; e.scale.setScalar(1.32); face.add(e)
    const ep = (g: THREE.BufferGeometry, mat: THREE.Material, px: number, py: number, pz: number, s: [number, number, number]) => { const o = new THREE.Mesh(g, mat); o.position.set(px, py, pz); o.scale.set(...s); e.add(o) }
    ep(ball(0.0185), white, 0, 0, 0, [1.12, 0.95, 0.6]); ep(ball(0.0118), dark, x * 0.0008, 0, 0.0066, [1, 1.06, 0.55]); ep(ball(0.0034), white, x * 0.0008 + 0.004, 0.0045, 0.0125, [1, 1, 0.6])
    const lid = new THREE.Group(); const l = new THREE.Mesh(new THREE.SphereGeometry(0.0197, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), skin); l.scale.set(1.13, 1, 0.68); lid.add(l); lid.rotation.x = -0.95; e.add(lid); lids.push(lid)
  }

  // arms and hands
  for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
    put(S + 'Arm', limb([[-0.056, 0.001], [-0.05, 0.03], [-0.015, 0.055], [0.05, 0.062], [0.12, 0.061], [0.158, 0.061], [0.16, 0.05], [0.16, 0.001]], x), tee)
    put(S + 'Arm', limb([[0.11, 0.001], [0.115, 0.043], [0.17, 0.0445], [0.235, 0.038], [0.27, 0.036], [0.292, 0.001]], x), skin)
    put(S + 'ForeArm', limb([[-0.036, 0.001], [-0.022, 0.034], [0.04, 0.0385], [0.11, 0.034], [0.2, 0.0265], [0.245, 0.026], [0.25, 0.001]], x), skin)
    put(S + 'Hand', new THREE.SphereGeometry(0.05, 14, 10), skin, 0.046 * x, 0, 0, [0.98, 0.42, 0.86])
    put(S + 'Hand', cap(0.0125, 0.045), skin, 0.045 * x, -0.004, 0.049, [1, 1, 1], [Math.PI / 2, 0, -x * 0.85])
    for (const [f, l, r] of [['Index', 0.036, 0.0108], ['Middle', 0.04, 0.0112], ['Ring', 0.037, 0.0108], ['Pinky', 0.03, 0.0095]] as const) {
      put(`${S}Hand${f}1`, cap(r, l), skin, (l / 2) * x, 0, 0, [1, 1, 1], [0, 0, Math.PI / 2]); put(`${S}Hand${f}2`, cap(r * 0.96, l * 0.8), skin, l * 0.42 * x, 0, 0, [1, 1, 1], [0, 0, Math.PI / 2])
    }
    // legs
    put(S + 'UpLeg', leg([[-0.03, 0.001], [-0.02, 0.055], [0.04, 0.084], [0.15, 0.081], [0.3, 0.067], [0.39, 0.0625], [0.44, 0.045], [0.45, 0.001]]), denim)
    put(S + 'Leg', leg([[-0.055, 0.001], [-0.045, 0.045], [0, 0.0625], [0.12, 0.0615], [0.27, 0.053], [0.335, 0.052], [0.336, 0.001]]), denim)
    put(S + 'Leg', leg([[0.3, 0.001], [0.301, 0.056], [0.31, 0.0585], [0.345, 0.0585], [0.352, 0.056], [0.353, 0.001]]), cuff)
    put(S + 'Leg', new THREE.CylinderGeometry(0.036, 0.036, 0.08, 18), rib, 0, -0.37, 0)
    const toe = new THREE.Shape(); toe.moveTo(-0.075, 0); toe.quadraticCurveTo(-0.08, 0.062, -0.045, 0.072); toe.quadraticCurveTo(0.02, 0.076, 0.06, 0.044); toe.quadraticCurveTo(0.13, 0.036, 0.152, 0.012); toe.lineTo(0.15, 0); toe.closePath()
    const sg = new THREE.ExtrudeGeometry(toe, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.012, bevelOffset: -0.006, bevelSegments: 3, curveSegments: 8 }); sg.translate(0, 0, -0.025); sg.rotateY(-Math.PI / 2)
    put(S + 'Foot', sg, shoe, 0, -0.07, 0.01)
    put(S + 'Foot', cap(0.047, 0.145), sole, 0, -0.072, 0.048, [1, 1, 0.32], [Math.PI / 2, 0, 0])
    for (const k of [0, 1, 2]) put(S + 'Foot', new THREE.BoxGeometry(0.042, 0.005, 0.007), sole, 0, -0.004 - k * 0.0115, 0.04 + k * 0.022, [1, 1, 1], [0.62, 0, 0])
  }
  for (const { j, mat, list } of parts.values()) J[j].add(new THREE.Mesh(mergeGeometries(list), mat))
  const f = rig(root)
  f.face = face
  f.blink = (v) => { for (const l of lids) l.rotation.x = -0.95 + 1.75 * v }
  return f
}
