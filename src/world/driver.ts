import * as THREE from 'three'
import { SEAT, WHEEL } from './car'

/* Poses are worked out once from the bones' own positions, then blended. Any figure with these bone names works. */

type Bones = Record<string, THREE.Object3D>
export type PoseName = 'stand' | 'hiA' | 'hiB' | 'drive' | 'byeA' | 'byeB' | 'waveA' | 'waveB' | 'walkA' | 'walkB' | 'reach' | 'pull' | 'sitOut' | 'tuck' | 'lean'
export type Figure = { root: THREE.Object3D; hipY: number; pose: (name: PoseName, k: number, to?: PoseName, t?: number) => void; hold: (at: THREE.Vector3, k: number) => void; face?: THREE.Object3D; blink?: (closed: number) => void; gaze?: (x: number, y: number) => void; night?: (n: number) => void }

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

  // how each hand points and where its palm looks at rest: arms hang out to the side, palms down
  const hands = Object.fromEntries((['Left', 'Right'] as const).map((S) => {
    const inv = b[S + 'Hand'].getWorldQuaternion(new THREE.Quaternion()).invert()
    const f = at(S + 'HandMiddle1').sub(at(S + 'Hand')).normalize(), n = V(S === 'Left' ? f.y : -f.y, S === 'Left' ? -f.x : f.x, 0)
    return [S, { f: f.applyQuaternion(inv), n: n.applyQuaternion(inv) }]
  }))
  const basis = (f: THREE.Vector3, n: THREE.Vector3) => { const F = f.clone().normalize(), N2 = n.clone().addScaledVector(F, -n.dot(F)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F, N2, F.clone().cross(N2))) }
  // points the fingers one way and the palm another; the forearm takes part of the turn, like a real one
  const palm = (S: 'Left' | 'Right', f: THREE.Vector3, n: THREE.Vector3) => {
    const h = hands[S], want = basis(f, n).multiply(basis(h.f, h.n).invert())
    const now = b[S + 'Hand'].getWorldQuaternion(new THREE.Quaternion()), ax = at(S + 'Hand').sub(at(S + 'ForeArm')).normalize()
    const flat = (q: THREE.Quaternion) => { const v = h.n.clone().applyQuaternion(q); return v.addScaledVector(ax, -v.dot(ax)).normalize() }
    const a = flat(now), c = flat(want), ang = Math.atan2(a.clone().cross(c).dot(ax), a.dot(c))
    spin(S + 'ForeArm', ax, ang * 0.6)
    b[S + 'Hand'].quaternion.copy(b[S + 'Hand'].parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(want)); b[S + 'Hand'].updateMatrixWorld(true)
    // relaxed, open fingers
    const N2 = h.n.clone().applyQuaternion(want), s = S === 'Left' ? 1 : -1
    ;([['Index', 0.06], ['Middle', 0.02], ['Ring', -0.03], ['Pinky', -0.09]] as const).forEach(([k, v]) => spin(`${S}Hand${k}1`, N2, s * v))
  }

  const hipY = at('Hips').y
  const seat = (lookBack: boolean, free = lookBack) => {
    fingers('Left', 1); if (!free) fingers('Right', 1)
    spin('Spine', X, -0.1)
    if (lookBack) { spin('Spine1', Y, -0.3); spin('Spine2', Y, -0.32); spin('Neck', Y, -0.4); spin('Head', Y, -0.55) }
    for (const [S, x] of [['Left', 1], ['Right', -1]] as const) { aim(S + 'UpLeg', S + 'Leg', V(0.16 * x, 0.12, 1)); aim(S + 'Leg', S + 'Foot', V(0, -0.62, 1)); }
    // the wheel, seen from the figure: it faces +z here and is turned round when it sits in the car
    const w = WHEEL.pos.clone().sub(SEAT), c = V(0, hipY + w.y, -w.z)
    for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
      if (free && S === 'Right') continue
      reach(S, c.clone().add(V(x * (WHEEL.r + 0.01), 0.03, -0.07)), V(0.55 * x, -1, 0))
    }
  }
  // open hand, palm to you, swinging from the elbow with the wrist following
  const wave = (s: 1 | -1) => {
    fingers('Left', 0.25); down('Left', 1)
    aim('RightArm', 'RightForeArm', V(-0.82, -0.32, 0.3)); aim('RightForeArm', 'RightHand', V(-0.24 + 0.24 * s, 1, 0.16))
    palm('Right', V(-0.1 + 0.32 * s, 1, 0.02), V(0.06, 0.04, 1)); spin('Head', Z, -0.05 - 0.02 * s)
  }
  const step = (s: 1 | -1) => {
    fingers('Left', 0.3); fingers('Right', 0.3)
    for (const [S, x] of [['Left', 1], ['Right', -1]] as const) {
      const k = s * x
      aim(S + 'UpLeg', S + 'Leg', V(0.02 * x, -1, 0.36 * k)); aim(S + 'Leg', S + 'Foot', V(0, -1, k > 0 ? 0.12 : -0.62))
      aim(S + 'Arm', S + 'ForeArm', V(0.2 * x, -1, -0.32 * k)); aim(S + 'ForeArm', S + 'Hand', V(0.05 * x, -1, 0.28 - 0.2 * k))
    }
  }
  const poses: Record<PoseName, () => void> = {
    stand: () => { fingers('Left', 0.25); fingers('Right', 0.25); down('Left', 1); down('Right', -1) },
    hiA: () => wave(-1),
    hiB: () => wave(1),
    drive: () => seat(false),
    // looking back over his shoulder at you
    byeA: () => { seat(true); aim('RightArm', 'RightForeArm', V(-0.72, 0.18, 0.05)); aim('RightForeArm', 'RightHand', V(-0.5, 1, 0.1)); palm('Right', V(-0.42, 1, 0.3), V(-0.62, 0.1, -0.76)) },
    byeB: () => { seat(true); aim('RightArm', 'RightForeArm', V(-0.72, 0.22, 0.05)); aim('RightForeArm', 'RightHand', V(-0.16, 1, 0.0)); palm('Right', V(0.24, 1, -0.2), V(-0.62, 0.1, -0.76)) },
    // seated, seen from the front
    waveA: () => { seat(false, true); aim('RightArm', 'RightForeArm', V(-0.85, 0.12, 0.3)); aim('RightForeArm', 'RightHand', V(-0.3, 1, 0.1)); palm('Right', V(-0.34, 1, 0), V(0.3, 0.06, 1)) },
    waveB: () => { seat(false, true); aim('RightArm', 'RightForeArm', V(-0.85, 0.16, 0.3)); aim('RightForeArm', 'RightHand', V(0.05, 1, 0.1)); palm('Right', V(0.25, 1, 0), V(0.3, 0.06, 1)) },
    walkA: () => step(1),
    walkB: () => step(-1),
    // hand on the door handle, then drawing it open
    reach: () => { fingers('Left', 0.3); down('Left', 1); spin('Spine', X, 0.16); spin('Spine1', X, 0.1); reach('Right', V(-0.1, 0.8, 0.44), V(-0.7, -1, -0.3)); fingers('Right', 0.7); spin('Neck', X, 0.18) },
    pull: () => { fingers('Left', 0.3); down('Left', 1); spin('Spine', X, 0.06); reach('Right', V(-0.3, 0.9, 0.36), V(-0.7, -1, -0.5)); fingers('Right', 0.7); spin('Neck', X, 0.1) },
    // on the edge of the seat, feet still outside
    sitOut: () => {
      fingers('Left', 0.4); fingers('Right', 0.4); spin('Spine', X, 0.16)
      for (const [S, x] of [['Left', 1], ['Right', -1]] as const) { aim(S + 'UpLeg', S + 'Leg', V(0.14 * x, -0.3, 1)); aim(S + 'Leg', S + 'Foot', V(0.02 * x, -1, 0.16)); reach(S, V(0.15 * x, hipY + 0.06, 0.3), V(0.9 * x, -0.6, -0.3)) }
    },
    // in his seat, leaning out for the door with one hand still on the wheel
    lean: () => {
      seat(false, true); fingers('Right', 0.35)
      spin('Spine', Z, 0.3); spin('Spine1', Z, 0.26); spin('Spine', X, 0.24); spin('Spine1', Y, -0.28); spin('Spine2', Y, -0.3); spin('Neck', Y, -0.2); spin('Neck', X, 0.12)
      // legs stay in the footwell while the top half goes over
      for (const [S, x] of [['Left', 0.42], ['Right', 0.2]] as const) { aim(S + 'UpLeg', S + 'Leg', V(x, 0.12, 1)); aim(S + 'Leg', S + 'Foot', V(0.12, -0.62, 1)) }
      const w = WHEEL.pos.clone().sub(SEAT); reach('Left', V(WHEEL.r + 0.01, hipY + w.y + 0.03, -w.z - 0.07), V(0.55, -1, 0))
      reach('Right', V(-0.5, hipY + 0.3, 0.35), V(-0.5, -1, -0.3))
    },
    // knees up, bringing the legs in
    tuck: () => {
      fingers('Left', 0.6); fingers('Right', 0.6); spin('Spine', X, 0.05)
      for (const [S, x] of [['Left', 1], ['Right', -1]] as const) { aim(S + 'UpLeg', S + 'Leg', V(0.1 * x, 0.5, 1)); aim(S + 'Leg', S + 'Foot', V(0, -1, 0.35)); reach(S, V(0.2 * x, hipY + 0.24, 0.34), V(0.9 * x, -0.6, -0.2)) }
    },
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
  const mid = new THREE.Quaternion()
  // the right hand can be put on something that moves; the pose underneath is kept, so letting go is smooth
  const arm = ['RightArm', 'RightForeArm', 'RightHand'], under = arm.map(() => new THREE.Quaternion()), elbow = V(0, 0, 0)
  let held = false
  const hold = (to: THREE.Vector3, k: number) => {
    if (k < 0.001) return
    arm.forEach((n, i) => under[i].copy(b[n].quaternion)); held = true
    root.updateMatrixWorld(true)
    // the wrist stops short of it, so the fingers are what lands there
    to.addScaledVector(at('RightArm').sub(to).normalize(), 0.09)
    reach('Right', to, elbow.set(-0.35, -1, -0.45).applyQuaternion(root.quaternion))
    arm.forEach((n, i) => { mid.copy(b[n].quaternion); b[n].quaternion.copy(under[i]).slerp(mid, k) })
  }
  return { root, hipY, hold, pose: (name, k, to, t = 0) => {
    if (held) { arm.forEach((n, i) => b[n].quaternion.copy(under[i])); held = false }
    for (const n of live) b[n].quaternion.slerp(to ? mid.slerpQuaternions(saved[name].get(n)!, saved[to].get(n)!, t) : saved[name].get(n)!, k)
  } }
}
