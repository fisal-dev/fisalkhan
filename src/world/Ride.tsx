import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { SEAT, buildCar } from './car'
import { buildFigure, type Figure } from './driver'

/* He waves on the home screen, drives ahead of you down the road, pulls over at the end, waves bye and leaves. */

const ROAD_Y = -2.15
const ss = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const BYE = 4.4   // seconds of waving before he sets off
const LEAVE = 5.5 // seconds until he is out of sight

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
  // a small overshoot on the way in
  const s = k < 1 ? k * (1 + 0.35 * Math.sin(k * Math.PI)) : 1
  el.style.visibility = 'visible'
  el.style.setProperty('--tail', `${tail}%`)
  el.style.opacity = String(Math.min(1, k * 1.6))
  el.style.transform = `translate(${((V0.x + 1) / 2) * w}px, ${((1 - V0.y) / 2) * h}px) translate(-${tail}%, -100%) scale(${s.toFixed(3)})`
}

type Props = { prog: { p: number }; sky: { n: number }; boardZ: number; boardStep: number; boards: number }

const Ride = ({ prog, sky, boardZ: BOARD_Z0, boardStep: BOARD_STEP, boards }: Props) => {
  const size = useThree((s) => s.size)
  const portrait = size.width / size.height < 1
  const car = useMemo(() => buildCar(), [])
  const hi = useMemo(() => bubble("Hi! Hop in, let's go.", 80), [])
  const bye = useMemo(() => bubble('Your website next?\nSee you soon!', 26), [])
  const spot = useMemo(() => new THREE.Vector3(), [])
  const world = useMemo(() => new THREE.Group(), [])
  const fig = useRef<Figure | null>(null)
  const st = useRef({ look: 0, nod: 0, t: 0, end: 0, z: 0, x: 0, hi: 0, bye: 0 })

  useEffect(() => {
    const f = buildFigure()
    fig.current = f
    world.add(car.root, f.root)
    const page = document.querySelector('.wd')
    page?.append(hi, bye)
    return () => { world.clear(); hi.remove(); bye.remove(); fig.current = null }
  }, [world, car, hi, bye])

  useFrame(({ camera }, delta) => {
    const f = fig.current
    if (!f) return
    const dt = Math.min(delta, 0.1), s = st.current, p = Math.min(Math.max(prog.p, 0), 1)
    s.t += dt
    const wave = Math.sin(s.t * 7.5) > 0
    const ease = 1 - Math.exp(-dt * 9)
    const home = camera.position.z > 1.4
    const riding = p > 0.255 && camera.position.z < 1

    // blinks every few seconds, and glances around
    const bl = s.t % 3.7
    f.blink?.(bl < 0.16 ? Math.sin((bl / 0.16) * Math.PI) : 0)
    let look = 0, nod = 0
    f.root.visible = home || riding
    car.root.visible = riding
    if (home) {
      f.root.position.set(portrait ? 0.92 : Math.min(1.9, (size.width / size.height) * 1.07), ROAD_Y, portrait ? 1.0 : 0.45); f.root.rotation.set(0, portrait ? -0.12 : -0.3, 0)
      const greet = s.t % 9 < 4
      f.pose(greet ? (wave ? 'hiA' : 'hiB') : 'stand', ease)
    }
    s.hi += ((home && p < 0.05 && s.t > 0.7 ? 1 : 0) - s.hi) * ease
    if (home) spot.copy(f.root.position).setY(ROAD_Y + 1.9)
    place(hi, s.hi, spot, camera, size.width, size.height, 80)
    if (home) { look = Math.sin(s.t * 0.6) * 0.12 - 0.05; nod = Math.sin(s.t * 1.9) * 0.02 }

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
    if (u >= 1) { car.root.visible = f.root.visible = false }

    f.root.quaternion.copy(car.root.quaternion).multiply(TURN)
    f.root.position.set(SEAT.x, SEAT.y + 0.11 - f.hipY, SEAT.z).applyQuaternion(car.root.quaternion).add(car.root.position)
    const waving = park > 0.55 && u < 0.12
    f.pose(waving ? (wave ? 'byeA' : 'byeB') : 'drive', ease)
    s.bye += ((park > 0.9 && u < 0.1 ? 1 : 0) - s.bye) * ease
    spot.set(SEAT.x, 1.68, SEAT.z).applyQuaternion(car.root.quaternion).add(car.root.position)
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
const TURN = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)

export default Ride
