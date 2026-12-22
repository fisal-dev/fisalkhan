import * as THREE from 'three'
import { SEAT, WHEEL } from './car'

/* Poses are worked out once from the bones' own positions, then blended. Any figure with these bone names works. */

type Bones = Record<string, THREE.Object3D>
export type PoseName = 'stand' | 'hiA' | 'hiB' | 'drive' | 'byeA' | 'byeB'
export type Figure = { root: THREE.Object3D; hipY: number; pose: (name: PoseName, k: number) => void; smile?: (v: number) => void }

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
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const [i, a] of [[1, 0.9], [2, 1.2], [3, 0.7]] as const) spin(`${S}Hand${f}${i}`, Z, s * a * amount)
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
  const skin = m('#b57a55', 0.65), hair = m('#17120f', 0.85), tee = m('#f1f4f8'), denim = m('#2f4a78'), cuff = m('#7f97bd'), shoe = m('#7a4628', 0.6), sole = m('#f1efe9'), white = m('#ffffff', 0.4), dark = m('#1b1410', 0.4)
  const root = new THREE.Group()
  const J: Record<string, THREE.Object3D> = {}
  const joint = (name: string, parent: string | null, x: number, y: number, z: number) => {
    const o = new THREE.Object3D(); o.name = name
    const p = parent ? J[parent] : root
    const w = parent ? (J[parent].userData.w as THREE.Vector3) : V(0, 0, 0)
    o.userData.w = V(x, y, z); o.position.set(x - w.x, y - w.y, z - w.z); p.add(o); J[name] = o
  }
  joint('Hips', null, 0, 0.95, 0); joint('Spine', 'Hips', 0, 1.05, 0); joint('Spine1', 'Spine', 0, 1.18, 0); joint('Spine2', 'Spine1', 0, 1.31, 0)
  joint('Neck', 'Spine2', 0, 1.5, 0); joint('Head', 'Neck', 0, 1.57, 0)
  for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
    joint(S + 'Arm', 'Spine2', 0.19 * x, 1.43, 0); joint(S + 'ForeArm', S + 'Arm', 0.46 * x, 1.43, 0); joint(S + 'Hand', S + 'ForeArm', 0.7 * x, 1.43, 0)
    joint(S + 'UpLeg', 'Hips', 0.1 * x, 0.9, 0); joint(S + 'Leg', S + 'UpLeg', 0.1 * x, 0.5, 0); joint(S + 'Foot', S + 'Leg', 0.1 * x, 0.09, 0)
  }
  const put = (j: string, g: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, s: [number, number, number] = [1, 1, 1], r: [number, number, number] = [0, 0, 0]) => { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.scale.set(...s); o.rotation.set(...r); J[j].add(o); return o }
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 6, 18)
  const ball = (r: number) => new THREE.SphereGeometry(r, 28, 20)
  const lathe = (p: [number, number][]) => new THREE.LatheGeometry(new THREE.SplineCurve(p.map(([a, c]) => new THREE.Vector2(a, c))).getPoints(24), 28)
  // torso
  put('Spine', lathe([[0.001, -0.17], [0.176, -0.16], [0.178, 0], [0.178, 0.12], [0.2, 0.27], [0.2, 0.36], [0.16, 0.43], [0.075, 0.465], [0.001, 0.468]]), tee, 0, 0, 0, [1, 1, 0.66])
  put('Hips', lathe([[0.001, -0.13], [0.12, -0.12], [0.165, -0.04], [0.166, 0.04], [0.001, 0.05]]), denim, 0, 0, 0, [1, 1, 0.68])
  put('Neck', cap(0.052, 0.09), skin, 0, 0.0, 0)
  // head, a touch larger than life
  const H = 0.145
  put('Head', ball(H), skin, 0, 0.15, 0.012, [0.86, 1.08, 0.94])
  put('Head', new THREE.SphereGeometry(H * 1.055, 36, 20, 0, Math.PI * 2, 0, 1.5), hair, 0, 0.157, -0.004, [0.885, 1.12, 0.97], [-0.5, 0, 0])
  put('Head', cap(0.03, 0.125), hair, 0.006, 0.272, 0.078, [1.1, 0.95, 1], [0, 0, Math.PI / 2 - 0.05])
  for (const x of [-1, 1]) put('Head', cap(0.02, 0.07), hair, x * 0.114, 0.165, 0.032, [0.55, 1, 1.3], [0.1, 0, 0])
  // beard follows the jaw and leaves room for a smile
  put('Head', new THREE.SphereGeometry(H * 1.03, 36, 18, Math.PI * 0.0, Math.PI, 2.06, 0.82), hair, 0, 0.15, 0.012, [0.87, 1.085, 0.955])
  for (const x of [-1, 1]) {
    put('Head', cap(0.017, 0.055), hair, x * 0.113, 0.11, 0.045, [0.5, 1, 1.3], [0.25, 0, x * 0.12])
    put('Head', cap(0.0115, 0.034), hair, x * 0.021, 0.118, 0.144, [1, 1, 0.75], [0, 0, Math.PI / 2 + x * 0.22])
    put('Head', ball(0.0225), white, x * 0.047, 0.172, 0.1245, [1.1, 1, 0.6]); put('Head', ball(0.0145), dark, x * 0.046, 0.172, 0.1335, [1, 1.05, 0.55])
    put('Head', ball(0.004), white, x * 0.046 + 0.005, 0.178, 0.1425)
    put('Head', cap(0.0072, 0.036), hair, x * 0.048, 0.209, 0.132, [1, 1, 0.8], [0, 0, Math.PI / 2 + x * -0.02])
    put('Head', ball(0.028), skin, x * 0.126, 0.152, 0.005, [0.5, 1.15, 0.85])
  }
  put('Head', new THREE.TorusGeometry(0.03, 0.0052, 8, 20, Math.PI * 0.72), white, 0, 0.121, 0.1455, [1, 0.8, 0.8], [0, 0, Math.PI * 1.14])
  put('Head', cap(0.0135, 0.026), skin, 0, 0.146, 0.147, [1, 1, 0.9], [-0.25, 0, 0])
  for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
    const q: [number, number, number] = [0, 0, Math.PI / 2]
    put(S + 'Arm', cap(0.066, 0.13), tee, 0.055 * x, -0.004, 0, [1, 1, 1], q)
    put(S + 'Arm', cap(0.043, 0.22), skin, 0.15 * x, 0, 0, [1, 1, 1], q)
    put(S + 'ForeArm', cap(0.037, 0.19), skin, 0.115 * x, 0, 0, [1, 1, 1], q)
    put(S + 'Hand', ball(0.05), skin, 0.055 * x, 0, 0, [1.25, 0.5, 0.95])
    put(S + 'Hand', cap(0.014, 0.05), skin, 0.045 * x, 0, 0.048, [1, 1, 1], [Math.PI / 2, 0, -x * 0.7])
    put(S + 'UpLeg', cap(0.082, 0.34), denim, 0, -0.2, 0); put(S + 'Leg', cap(0.064, 0.31), denim, 0, -0.17, 0)
    put(S + 'Leg', new THREE.CylinderGeometry(0.068, 0.068, 0.045, 20), cuff, 0, -0.345, 0)
    put(S + 'Foot', cap(0.052, 0.13), shoe, 0, -0.03, 0.055, [1, 1, 0.95], [Math.PI / 2, 0, 0]); put(S + 'Foot', cap(0.054, 0.135), sole, 0, -0.068, 0.056, [1, 1, 0.36], [Math.PI / 2, 0, 0])
  }
  return rig(root)
}
