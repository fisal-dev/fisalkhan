import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { SEAT, buildCar } from './car'
import { type Figure, type PoseName } from './driver'
import { loadFigure } from './figure'

/* He waves beside the parked car, opens the door, gets in, drives off, overtakes you on the road, pulls over at the end, waves and leaves. */

const ROAD_Y = -2.15
const ss = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const BYE = 2.1   // seconds of waving before he sets off
const LEAVE = 2.7 // seconds until he is out of sight

// speech bubbles are real page text placed over the scene, so they stay sharp on every screen
const bubble = (line: string, tail: number) => {
  const el = document.createElement('div')
  el.className = 'wd-say'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--tail', `${tail}%`)
  const p = document.createElement('p'); p.textContent = line; el.append(p)
  return el
}
const V0 = new THREE.Vector3()
const place = (el: HTMLElement, k: number, at: THREE.Vector3, camera: THREE.Camera, w: number, h: number, tail: number) => {
  if (k < 0.02) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; return }
  V0.copy(at).project(camera)
  // stays on the screen: near an edge the bubble slides along and the tail keeps pointing at him
  const x = ((V0.x + 1) / 2) * w, bw = el.offsetWidth || 1
  const left = Math.min(Math.max(x - (tail / 100) * bw, 10), w - bw - 10)
  tail = Math.min(Math.max(((x - left) / bw) * 100, 14), 86)
  // a small overshoot on the way in
  const s = k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1
  el.style.visibility = 'inherit'
  el.style.setProperty('--tail', `${tail}%`)
  el.style.opacity = String(Math.min(1, k * 1.6))
  el.style.transform = `translate(${x}px, ${((1 - V0.y) / 2) * h}px) translate(-${tail}%, -100%) scale(${s.toFixed(3)})`
}

type Props = { prog: { p: number; ready: boolean; cast: boolean; visit: number }; sky: { n: number }; boardZ: number; boardStep: number; boards: number }

const Ride = ({ prog, sky, boardZ: BOARD_Z0, boardStep: BOARD_STEP, boards }: Props) => {
  const size = useThree((s) => s.size)
  const portrait = size.width / size.height < 1
  const car = useMemo(() => buildCar(), [])
  const hi = useMemo(() => bubble("Hi! Hop in, let's go.", 80), [])
  const bye = useMemo(() => bubble('Your website next?\nSee you soon!', 26), [])
  const spot = useMemo(() => new THREE.Vector3(), [])
  const world = useMemo(() => new THREE.Group(), [])
  const fig = useRef<Figure | null>(null)
  const told = useRef(false)
  const shade = useMemo(() => softShadow(), [])
  const st = useRef({ visit: 0, enter: 0, gone: 0, go: 0, look: 0, nod: 0, t: 0, end: 0, z: 0, x: 0, hi: 0, bye: 0 })

  useEffect(() => {
    let live = true
    world.add(car.root, shade)
    loadFigure().then((f) => { if (!live) return; fig.current = f; world.add(f.root); prog.cast = true }).catch(() => { prog.cast = true })
    const page = document.querySelector('.wd')
    page?.append(hi, bye)
    return () => { live = false; prog.cast = false; world.clear(); hi.remove(); bye.remove(); fig.current = null }
  }, [world, car, hi, bye, shade, prog])

  useFrame(({ camera }, delta) => {
    const f = fig.current
    const dt = Math.min(delta, 0.1), s = st.current, p = Math.min(Math.max(prog.p, 0), 1)
    const swing = 0.5 + 0.5 * Math.sin(s.t * 8.2)
    const ease = 1 - Math.exp(-dt * 9)
    const home = camera.position.z > 1.4 && p < 0.235
    const riding = p > 0.255 && camera.position.z < 1
    // coming back to the page: he is standing by the car again
    if (s.visit !== prog.visit) { s.visit = prog.visit; s.enter = s.gone = s.go = s.end = s.bye = s.hi = 0; s.t = 0; if (f) f.pose('hiA', 1) }
    let look = 0, nod = 0

    // parked beside the screen, nose towards you; scrolling sends him round to the door, in, and off down the road
    if (home) {
      // follows the scroll but never faster than a person could move
      const want = Math.min(Math.max((p - 0.04) / 0.064, 0), 1)
      s.enter += Math.min(Math.max(want - s.enter, -dt / 1.5), dt / 2.9)
      const e = s.enter
      s.gone += Math.min(Math.max((e > 0.985 ? ss(0.104, 0.215, p) : 0) - s.gone, -dt / 0.7), dt / 0.9)
      const go = s.gone * s.gone * 18, d = go - s.go; s.go = go
      car.show(true)
      car.root.rotation.set(0, PARK, 0)
      car.root.position.set(portrait ? 0.95 : 1.6, ROAD_Y, portrait ? 1.6 : 3.1)
      // the car settles a little when he sits, and again when the door shuts
      car.root.position.y -= 0.03 * Math.exp(-(((e - 0.6) / 0.045) ** 2)) + 0.012 * Math.exp(-(((e - 0.925) / 0.012) ** 2))
      car.root.position.addScaledVector(AHEAD, go)
      if (Math.abs(d) < 3) car.roll(d)
      car.steer.rotation.z += ((go > 0.2 && go < 6 ? -0.2 : 0) - car.steer.rotation.z) * ease
      car.lights(0); car.door(ss(0.22, 0.37, e) * (1 - ss(0.81, 0.925, e)))
      shade.visible = !!f && e < 0.54
      if (f) {
        s.t += dt
        // one key per move, in the car's own space: x is out from the door, z is towards the tail
        let i = 0
        while (i < WAY.length - 2 && e > WAY[i + 1].e) i++
        const a = WAY[i], b = WAY[i + 1], k = ss(a.e, b.e, e), sit = SEAT.y + 0.11 - f.hipY
        A.set(mix(a.x, b.x, k), mix(a.y, b.y, k) * sit, mix(a.z, b.z, k))
        car.root.updateMatrixWorld(); f.root.position.copy(A).applyMatrix4(car.root.matrixWorld)
        f.root.rotation.set(0, PARK + mix(a.yaw, b.yaw, k), 0)
        shade.position.set(f.root.position.x, ROAD_Y + 0.012, f.root.position.z)
        // steps while he is walking, otherwise eases from one pose to the next
        const near = k < 0.5 ? a : b
        if (e < 0.004) {
          const greet = s.t % 9 < 5.5, sw = 0.5 + 0.5 * Math.sin(s.t * 8.2)
          if (greet) f.pose('hiA', ease, 'hiB', sw); else f.pose('stand', ease * 0.6)
          f.root.position.y += Math.sin(s.t * 1.8) * 0.004
          look = Math.sin(s.t * 0.6) * 0.1
        } else if (b.walk && k > 0.04 && k < 0.96) f.pose('walkA', ease, 'walkB', 0.5 - 0.5 * Math.cos(k * Math.PI * b.walk))
        else f.pose(near.pose, ease)
        // he shuts the door himself: his hand takes it, pulls it in, and only then goes to the wheel
        const grab = ss(0.725, 0.8, e) * (1 - ss(0.93, 0.975, e))
        f.hold(car.grip(spot), grab)
        nod = Math.sin(s.t * 1.9) * 0.02
      }
    }
    if (!f) { if (!home) car.show(false); return }
    if (!home) { s.t += dt; shade.visible = false; s.enter = p > 0.104 ? 1 : 0; s.gone = p > 0.2 ? 1 : 0; car.door(0) }

    // blinks every few seconds, and glances around
    const bl = s.t % 3.7
    f.blink?.(bl < 0.16 ? Math.sin((bl / 0.16) * Math.PI) : 0)
    f.night?.(ss(0.4, 0.8, sky.n))
    f.root.visible = home || riding
    if (!home) car.show(riding)
    s.hi += ((home && p < 0.035 && s.t > 0.9 ? 1 : 0) - s.hi) * ease
    if (home) spot.copy(f.root.position).setY(f.root.position.y + 1.98)
    place(hi, s.hi, spot, camera, size.width, size.height, 80)
    if (!told.current && prog.ready) { told.current = true; document.querySelector('.wd-canvas')?.setAttribute('data-ready', '') }

    if (!riding) { s.bye = 0; place(bye, 0, spot, camera, 1, 1, 26); if (f.face) f.face.rotation.set(nod, look, 0); return }

    // comes from behind, passes on the right, then keeps his distance until the last stretch
    const pass = ss(0.262, 0.345, p), open = ss(0.5, 0.58, p), park = ss(0.895, 0.965, p)
    s.end = p > 0.97 ? s.end + dt : p < 0.955 ? 0 : s.end
    const u = Math.min(Math.max((s.end - BYE) / LEAVE, 0), 1), pull = ss(0, 0.3, u)
    const lane = portrait ? 1.45 : 2.3
    const gap = mix(mix(mix(-6, 8.5, pass), portrait ? 19 : 15.5, open), portrait ? 21 : 18, park) + 170 * u * u
    const x = mix(mix(mix(1.15, lane, open), portrait ? 2.2 : 3.5, park), lane, pull)
    const z = camera.position.z - gap
    const yaw = -0.92 * park * (1 - pull)
    const dz = s.z - z, dx = x - s.x; s.z = z; s.x = x
    const moving = Math.min(1, Math.abs(dz) / dt / 6)
    car.root.position.set(x, ROAD_Y + Math.sin(s.t * 23) * 0.004 * moving, z)
    car.root.rotation.set(0, yaw, 0)
    if (Math.abs(dz) < 6) car.roll(dz)
    car.steer.rotation.z += (THREE.MathUtils.clamp(-dx / dt * 0.5, -0.5, 0.5) - car.steer.rotation.z) * ease
    car.lights(ss(0.3, 0.75, sky.n) * (1 - ss(0.75, 1, u)))
    if (u >= 1) { car.show(false); f.root.visible = false }

    seatAt(f, car.root, f.root.position, f.root.quaternion)
    const waving = park > 0.55 && u < 0.12
    if (waving) f.pose('byeA', ease, 'byeB', swing); else f.pose('drive', ease)
    s.bye += ((park > 0.9 && u < 0.1 ? 1 : 0) - s.bye) * ease
    spot.set(SEAT.x, 1.72, SEAT.z).applyQuaternion(car.root.quaternion).add(car.root.position)
    place(bye, s.bye, spot, camera, size.width, size.height, portrait ? 58 : 26)
    // turns to look at each project board as he comes up to it, left then right
    if (!waving) {
      const k = (BOARD_Z0 - z) / BOARD_STEP, i = Math.round(k + 0.35)
      if (i >= 0 && i < boards) look = (i % 2 ? -1 : 1) * 0.62 * (1 - ss(0.28, 0.5, Math.abs(k + 0.35 - i)))
      nod = -0.12 * Math.abs(look)
    }
    s.look += (look - s.look) * ease * 0.6; s.nod += (nod - s.nod) * ease * 0.6
    f.face?.rotation.set(s.nod, s.look, 0)
  })
  return <primitive object={world} />
}
const PARK = Math.PI + 0.62
const AHEAD = new THREE.Vector3(-Math.sin(PARK), 0, -Math.cos(PARK))
const A = new THREE.Vector3()
// yaw is measured from the car: PI looks at the nose, PI / 2 looks out of the door
type Key = { e: number; x: number; y: number; z: number; yaw: number; pose: PoseName; walk?: number }
const WAY: Key[] = [
  { e: 0,    x: 1.72, y: 0, z: 0.98, yaw: 2.42, pose: 'stand' },
  { e: 0.13, x: 1.36, y: 0, z: 0.78, yaw: 4.12, pose: 'stand', walk: 2 },
  { e: 0.21, x: 1.33, y: 0, z: 0.76, yaw: 4.12, pose: 'reach' },
  { e: 0.37, x: 1.5,  y: 0, z: 0.98, yaw: 3.9,  pose: 'pull' },
  { e: 0.49, x: 1.16, y: 0, z: 0.38, yaw: 2.2,  pose: 'stand', walk: 2 },
  { e: 0.6,  x: 0.6,  y: 1, z: 0.3,  yaw: 1.72, pose: 'sitOut' },
  { e: 0.68, x: 0.48, y: 0.92, z: 0.31, yaw: 2.4, pose: 'tuck' },
  { e: 0.79, x: 0.45, y: 1, z: 0.22, yaw: 3.08, pose: 'lean' },
  { e: 0.92, x: 0.4,  y: 1, z: 0.28, yaw: 3.12, pose: 'lean' },
  { e: 1,    x: 0.37, y: 1, z: 0.3,  yaw: Math.PI, pose: 'drive' },
]
// where he sits in the car, whichever way it is facing
const seatAt = (f: Figure, car: THREE.Object3D, pos: THREE.Vector3, q: THREE.Quaternion) => {
  q.copy(car.quaternion).multiply(TURN)
  pos.set(SEAT.x, SEAT.y + 0.11 - f.hipY, SEAT.z).applyQuaternion(car.quaternion).add(car.position)
}
const softShadow = () => {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(10,18,34,.5)'); r.addColorStop(0.5, 'rgba(10,18,34,.22)'); r.addColorStop(1, 'rgba(10,18,34,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.62), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }))
  m.rotation.x = -Math.PI / 2
  return m
}
const TURN = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)

export default Ride
