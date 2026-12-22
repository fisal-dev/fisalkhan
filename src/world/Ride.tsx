import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { SEAT, buildCar } from './car'
import { buildFigure, rig, type Figure } from './driver'

/* He waves on the home screen, drives ahead of you down the road, pulls over at the end, waves bye and leaves. */

const ROAD_Y = -2.15
const ss = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const BYE = 4.4   // seconds of waving before he sets off
const LEAVE = 5.5 // seconds until he is out of sight

const bubble = (text: string) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 176
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace
  const draw = () => {
    const g = c.getContext('2d')!
    g.clearRect(0, 0, 512, 176); g.font = '700 48px "Schibsted Grotesk Variable", system-ui, sans-serif'
    const w = g.measureText(text).width + 84, x = (512 - w) / 2
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x, 8, w, 118, 34); g.fill()
    g.beginPath(); g.moveTo(226, 120); g.lineTo(250, 168); g.lineTo(284, 120); g.fill()
    g.fillStyle = '#0b1230'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 70)
    tex.needsUpdate = true
  }
  draw(); void document.fonts.load('700 48px "Schibsted Grotesk Variable"').then(draw)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false, fog: false }))
  s.center.set(0.5, 0.05); s.renderOrder = 10
  return s
}

const Ride = ({ prog, sky }: { prog: { p: number }; sky: { n: number } }) => {
  const size = useThree((s) => s.size)
  const portrait = size.width / size.height < 1
  const car = useMemo(() => buildCar(), [])
  const hi = useMemo(() => bubble("Hi, let's go!"), [])
  const bye = useMemo(() => bubble('Bye, see you soon'), [])
  const world = useMemo(() => new THREE.Group(), [])
  const fig = useRef<Figure | null>(null)
  const st = useRef({ t: 0, end: 0, z: 0, x: 0, hi: 0, bye: 0 })

  useEffect(() => {
    const use = (f: Figure) => { if (fig.current) world.remove(fig.current.root); fig.current = f; world.add(f.root) }
    world.add(car.root, hi, bye)
    use(buildFigure())
    // local test only: localhost/?me loads the avatar from the git-ignored incoming folder; it is not part of the build
    if (import.meta.env.DEV && new URLSearchParams(location.search).has('me')) {
      void Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'), import('three/examples/jsm/libs/meshopt_decoder.module.js')])
        .then(([l, m]) => new l.GLTFLoader().setMeshoptDecoder(m.MeshoptDecoder).loadAsync('/incoming/avatar.glb'))
        .then((g) => { g.scene.traverse((o) => { o.frustumCulled = false }); use(rig(g.scene)) })
    }
    return () => { world.clear(); fig.current = null }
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

    f.root.visible = home || riding
    car.root.visible = riding
    if (home) {
      f.root.position.set(portrait ? 0.92 : Math.min(1.9, (size.width / size.height) * 1.07), ROAD_Y, portrait ? 1.0 : 0.45); f.root.rotation.set(0, portrait ? -0.12 : -0.3, 0)
      const greet = s.t % 9 < 4
      f.pose(greet ? (wave ? 'hiA' : 'hiB') : 'stand', ease)
    }
    s.hi += ((home && p < 0.06 && s.t > 0.7 ? 1 : 0) - s.hi) * ease
    hi.visible = s.hi > 0.02
    if (hi.visible) { hi.position.copy(f.root.position); hi.position.y += 1.9; const k = (portrait ? 0.34 : 0.3) * s.hi; hi.scale.set(k * 2.91, k, 1) }

    if (!riding) { s.bye = 0; bye.visible = false; return }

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
    bye.visible = s.bye > 0.02
    if (bye.visible) { bye.position.set(SEAT.x, 1.62, SEAT.z).applyQuaternion(car.root.quaternion).add(car.root.position); const k = (portrait ? 1.35 : 1.05) * s.bye; bye.scale.set(k * 2.91, k, 1) }
  })
  return <primitive object={world} />
}
const TURN = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI)

export default Ride
