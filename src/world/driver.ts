import * as THREE from 'three'
import { SEAT, WHEEL } from './car'

/* Poses are worked out once from the bones' own positions, then blended. Any figure with these bone names works. */

type Bones = Record<string, THREE.Object3D>
export type PoseName = 'stand' | 'hiA' | 'hiB' | 'drive' | 'byeA' | 'byeB'
export type Figure = { root: THREE.Object3D; hipY: number; pose: (name: PoseName, k: number) => void; face?: THREE.Object3D; blink?: (closed: number) => void; gaze?: (x: number, y: number) => void; night?: (n: number) => void }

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

  // turns the palm round the forearm, shared between wrist and elbow like a real arm
  const twist = (S: string, a: number) => { for (const k of [0.45, 0.55]) { const d = at(S + 'Hand').sub(at(S + 'ForeArm')).normalize(); spin(S + (k < 0.5 ? 'ForeArm' : 'Hand'), d, a * k) } }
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
    hiA: () => { fingers('Left', 0.25); down('Left', 1); aim('RightArm', 'RightForeArm', V(-0.9, -0.1, 0.3)); aim('RightForeArm', 'RightHand', V(-0.5, 1, 0.22)); twist('Right', 1.35); spin('Head', Z, -0.05) },
    hiB: () => { fingers('Left', 0.25); down('Left', 1); aim('RightArm', 'RightForeArm', V(-0.9, -0.04, 0.3)); aim('RightForeArm', 'RightHand', V(0.12, 1, 0.22)); twist('Right', 1.35); spin('Head', Z, -0.09) },
    drive: () => seat(false),
    byeA: () => { seat(true); aim('RightArm', 'RightForeArm', V(-0.5, 0.55, 0.55)); aim('RightForeArm', 'RightHand', V(-0.1, 1, -0.05)); twist('Right', 0.5) },
    byeB: () => { seat(true); aim('RightArm', 'RightForeArm', V(-0.5, 0.6, 0.55)); aim('RightForeArm', 'RightHand', V(-0.1, 1, 0.75)); twist('Right', 0.5) },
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
