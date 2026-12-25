import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import ROADS from './route.json'
import { LOGOS } from './logos'
import { ORDER, type StopId } from './stops'

/* The table, live. Units and axes match the Blender scene it was modelled in: x right, y away from you, z up, 1 unit = 10 cm.
   `root` turns that into three's y-up world, so every number below can be read straight off the Blender file. */

type V3 = [number, number, number]
type Way = { ride: number[][]; night: number[][]; end: number[]; cruise: number }
type XY = [number, number]
type Lay = { way: Way; blocks: [number, number, number]; tyre: XY; coins: XY; phone: [number, number, number]; tank: XY; printer: XY; frame: V3; bill: V3; dusk: number }
type Mood = { el: number; sun: number; amb: number; tint: number }
type Stop = { from: V3; at: V3; shift: number; zoom?: number; tall?: { from: V3; at: V3; lift?: number }; mood: Mood }

const A = '/assets/table/'
const YW = 5.2, BW = 6.7, BL = 9.55, BT = 0.36, WALL = YW + 2.6
const FRONT = YW - BL
const rad = THREE.MathUtils.degToRad
const cl = (x: number) => Math.max(0, Math.min(1, x))
const io = (x: number) => { x = cl(x); return x * x * (3 - 2 * x) }
const io5 = (x: number) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10) }
const lerp = THREE.MathUtils.lerp

// one day at the table: every stop has its own sun
const DAY: Mood = { el: 33, sun: 4.7, amb: 0.45, tint: 0 }
export const STOPS: Record<StopId, Stop> = {
  home: { from: [0, -20.3, 8.5], at: [0, 0.1, 1.25], shift: 0, tall: { from: [0.2, -23.5, 18], at: [0, -1, 2.3] }, mood: DAY },
  // from here on it is one slow walk along the table, left to right
  blocks: { from: [-3.7, -10.9, 3.0], at: [-4.75, -2.8, 0.98], shift: 1, tall: { from: [-1.9, -15.4, 4.2], at: [-1.85, -5.3, 0.95] }, mood: { ...DAY, el: 36 } },
  tyre: { from: [-2.15, -4.15, 2.5], at: [-4.35, 1.9, 1.08], shift: 1, zoom: 1.06, tall: { from: [0.8, -9.0, 6.0], at: [-1.8, -0.4, 1.15] }, mood: { ...DAY, el: 36 } },
  coins: { from: [-2.5, -5.9, 2.9], at: [-1.46, -1.1, 0.15], shift: 1, tall: { from: [-3.1, -8.3, 4.0], at: [-2.42, -1.9, 0.1] }, mood: { ...DAY, el: 35 } },
  phone: { from: [-1.0, -4.3, 2.6], at: [-1.45, 2.75, 1.36], shift: 1, tall: { from: [0.9, -5.0, 4.2], at: [-2.15, 4.2, 1.3] }, mood: { ...DAY, el: 34 } },
  tank: { from: [2.4, -5.6, 3.0], at: [2.4, 3.05, 0.95], shift: 1, tall: { from: [-1.7, -9.6, 6.3], at: [1.15, 3.75, 0.95] }, mood: { ...DAY, el: 33 } },
  frame: { from: [3.3, -4.6, 3.5], at: [2.75, 7.7, 3.3], shift: 1, zoom: 0.76, tall: { from: [1.5, -2.6, 5.4], at: [1.15, 7.7, 2.2] }, mood: { ...DAY, el: 32 } },
  car: { from: [4.7, -9.0, 2.7], at: [1.5, -1.55, 0.5], shift: 1, tall: { from: [4.4, -15.0, 4.9], at: [1.3, -4.2, 0.45] }, mood: { el: 30, sun: 4.6, amb: 0.42, tint: 0.25 } },
  printer: { from: [4.7, -10.6, 3.2], at: [5.55, -2.4, 1.42], shift: 1, tall: { from: [-2.4, -11.8, 4.9], at: [2.0, -1.05, 1.42] }, mood: { el: 26, sun: 4.5, amb: 0.38, tint: 0.5 } },
  night: { from: [4.4, -11.4, 3.3], at: [5.2, -2.4, 1.5], shift: 0.9, tall: { from: [-2.6, -12.2, 4.7], at: [1.6, -1.05, 1.35], lift: -1.5 }, mood: { el: 9, sun: 0, amb: 0.17, tint: 2 } },
}

/** the client pages on the phone, as tall strips three screens long */
const PAGES = ['gowtham', 'pride', 'menovidhya', 'adx']

const OPEN_END = 10.2
/* the clock of the opening runs this much faster than the numbers below; the car waits at HOLD, lights on, until the rest of the table is there */
const PACE = 1.42, HOLD = 1.6
/* when things happen in the opening, in seconds */
const GO = 1.9, HALT = 7.7, OUT = 7.3

/** the car's place after s units of road: x, y, heading, how hard it turns */
const at = (s: number, col: number, R: number[][]) => {
  let a = 0, b = R.length - 1
  if (s <= 0) return R[0][col]
  if (s >= R[b][0]) return R[b][col]
  while (b - a > 1) { const m = (a + b) >> 1; if (R[m][0] <= s) a = m; else b = m }
  return lerp(R[a][col], R[b][col], (s - R[a][0]) / (R[b][0] - R[a][0]))
}
/** how far he has driven by time t: pull away, cruise, brake */
const UP = 1.9, DOWN = 1.8
const way = (ride: number[][], night: number[][]): Way => { const e = ride[ride.length - 1]; return { ride, night, end: [0, e[0], ...e.slice(1)], cruise: e[0] / (HALT - GO - (UP + DOWN) / 2) } } // end: [ , length, x, y, heading, turn]
/* where everything stands: on the wide table, and on the narrow, longer one a phone gets, so nothing is cut off */
const WIDE: Lay = { way: way(ROADS.ride, ROADS.night), blocks: [-4.75, -2.8, rad(10)], tyre: [-4.35, 1.9], coins: [-1.46, -1.13], phone: [-1.45, 2.75, rad(5)], tank: [2.35, 3.05], printer: [5.6, -2.35], frame: [2.75, 3.35, 1], bill: [5.45, -2.45, 1.95], dusk: 2.2 }
const TALL: Lay = { way: way(ROADS.rideTall, ROADS.nightTall), blocks: [-1.85, -5.3, rad(6)], tyre: [-1.8, -0.4], coins: [-2.42, -1.9], phone: [-2.15, 4.2, 0.2], tank: [1.15, 3.75], printer: [2.05, -1.0], frame: [1.15, 2.2, 0.7], bill: [1.95, -1.1, 1.45], dusk: 3.4 }
const ramp = (x: number) => { x = cl(x); return x * x * x - (x * x * x * x) / 2 }
const driven = (t: number, cruise: number) => { const u = t - GO; return cruise * (UP * ramp(u / UP) + Math.max(0, Math.min(HALT - GO - DOWN, u) - UP) + DOWN * (0.5 - ramp(cl((HALT - GO - u) / DOWN)))) }
/** a curve through points at given times, at rest at both ends, with no kink in speed or turn anywhere */
const flight = (T: number[], P: number[][]) => {
  const n = T.length, dims = P[0].length, M: number[][] = []
  for (let o = 0; o < dims; o++) {
    const a: number[] = [], b: number[] = [], c: number[] = [], d: number[] = []
    for (let i = 0; i < n; i++) {
      const h0 = i ? T[i] - T[i - 1] : 0, h1 = i < n - 1 ? T[i + 1] - T[i] : 0
      a[i] = h0; b[i] = 2 * (h0 + h1); c[i] = h1
      d[i] = 6 * ((h1 ? (P[i + 1][o] - P[i][o]) / h1 : 0) - (h0 ? (P[i][o] - P[i - 1][o]) / h0 : 0))
    }
    for (let i = 1; i < n; i++) { const w = a[i] / b[i - 1]; b[i] -= w * c[i - 1]; d[i] -= w * d[i - 1] }
    const m: number[] = []; for (let i = n - 1; i >= 0; i--) m[i] = (d[i] - (i < n - 1 ? c[i] * m[i + 1] : 0)) / b[i]
    M.push(m)
  }
  return (t: number, o: number) => {
    t = Math.max(T[0], Math.min(T[n - 1], t)); let i = 0; while (i < n - 2 && t > T[i + 1]) i++
    const h = T[i + 1] - T[i], u = (T[i + 1] - t) / h, v = 1 - u, m = M[o]
    return u * P[i][o] + v * P[i + 1][o] + (((u * u * u - u) * m[i] + (v * v * v - v) * m[i + 1]) * h * h) / 6
  }
}
/* the opening shot: he does the turning, the camera only drifts along behind and always looks towards the wall */
const shot = (tall: boolean) => {
  const H = (tall && STOPS.home.tall) || STOPS.home, k = 0
  if (tall) return flight([GO - 0.4, 4.4, 6.0, 7.65, OPEN_END], [
    [2.9, -9.7, 1.75, 1.5, -4.1, 0.62],
    [1.5, -11.8, 3.0, 0.2, -4.6, 0.8],
    [0.9, -13.8, 5.2, 0.2, -4.0, 1.1],
    [0.4, -18.4, 11, 0.05, -2.4, 1.7],
    [...H.from, ...H.at],
  ])
  return flight([GO - 0.4, 4.75, 5.6, 6.5, 7.65, OPEN_END], [
    [2.0, -6.1, 1.35, 0.5, -0.8, 0.55],
    [-1.3 - 0.6 * k, -6.9 - 3.1 * k, 1.95 + 1.05 * k, -2.1 + 0.1 * k, 2.4, 1.95 - 0.2 * k],
    [-1.2 - 0.4 * k, -6.1 - 2.7 * k, 2.05 + 0.8 * k, -0.9, 2.2, 1.35],
    [-0.9 - 0.1 * k, -6.1 - 2.4 * k, 2.1 + 1.0 * k, 0.75, 1.4, 0.95],
    [0.2, -8.2 - 2.4 * k, 2.6 + 1.4 * k, 1.25, -0.2, 0.75],
    [...H.from, ...H.at],
  ])
}

/** a smooth line through the stops, still moving as it passes each one */
const through = (P: number[][], p: number, k: number, o: number) => {
  const n = P.length - 1, i = Math.min(n - 1, Math.floor(p)), f = p - i
  const m = (j: number) => (j <= 0 || j >= n ? 0 : ((P[j + 1][o] - P[j - 1][o]) / 2) * k)
  const f2 = f * f, f3 = f2 * f
  return (2 * f3 - 3 * f2 + 1) * P[i][o] + (f3 - 2 * f2 + f) * m(i) + (3 * f2 - 2 * f3) * P[i + 1][o] + (f3 - f2) * m(i + 1)
}

export class Stage {
  private gl: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private root = new THREE.Group()
  private cam = new THREE.PerspectiveCamera(27, 1, 0.5, 160)
  private sun = new THREE.DirectionalLight(0xffffff, 0)
  private amb = new THREE.AmbientLight(0xffffff, 0)
  private beam = new THREE.SpotLight(0xffe9c4, 0, 0, rad(36), 0.8, 2)
  private glow: THREE.Sprite[] = []
  private fill = new THREE.PointLight(0xffb45e, 0, 9, 1.6)
  private car = new THREE.Group()
  private wheels: { o: THREE.Object3D; steer: boolean }[] = []
  private lamps: THREE.MeshStandardMaterial[] = []
  private brakes: THREE.MeshStandardMaterial[] = []
  private frame = new THREE.Group()
  private fish: { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion; turn: number }[] = []
  private screen: THREE.Mesh[] = []
  private strips: (THREE.Texture | null)[] = []
  private page = 0
  private held = -1
  private lit = 1
  private clock = 0
  private runway!: THREE.Mesh
  private cone!: THREE.Mesh
  /** which page the stage is showing, and the drive between the two */
  private place: 'home' | 'work' = 'home'
  private trip: { to: 'home' | 'work'; t: number; eye: THREE.Vector3; look: THREE.Vector3; shift: number; up: number; zoom: number; mood: Mood; swapped: boolean; from: number; back: number; start: number[]; done: () => void; swap: () => void; soon: (() => void) | null } | null = null
  private lane = 80
  private carPx = 90
  private down = 0
  private sy = 0.3
  private syV = 0
  private rolled = 0
  private seen = 0
  private film: { tall: boolean; at: (t: number, o: number) => number } | null = null
  private receipt!: THREE.Mesh
  private receiptTex!: THREE.CanvasTexture
  private title: THREE.Mesh | null = null
  private hits: { id: StopId; box: THREE.Mesh; i?: number }[] = []
  private raf = 0
  private last = 0
  private t = 0
  private rate = PACE
  /** everything is on the table */
  private full = false
  private rain = -1
  private phase: 'wait' | 'opening' | 'live' = 'wait'
  private pos = 0
  private want = 0
  private vel = 0
  private zoom = 1
  private near = 0
  private shown = 0
  private fly: { t: number; eye: THREE.Vector3; look: THREE.Vector3; shift: number; up: number; zoom: number; mood: Mood } | null = null
  private mood: Mood = DAY
  private wide = 0
  /** the screen's own beat in ms, how many beats one picture gets, and how late the last ones were */
  private beat = 16.7
  private every = 1
  private pace = 1
  private late = 0
  private dirty = true
  private queue: (() => void)[] = []
  private acts: Partial<Record<StopId, number>> = {}
  private due = { i: -1, t: 0, done: false }
  private tyre!: THREE.Group
  private tank!: THREE.Group
  private printer!: THREE.Group
  private pile = new THREE.Group()
  private stand = new THREE.Group()
  private tops: THREE.Mesh[][] = []
  private lay: Lay = WIDE
  private money: { o: THREE.Object3D; z: number; x: number; lift: number }[] = []
  private bubbles: THREE.Mesh[] = []
  private toys = new THREE.Group()
  private cubes: { o: THREE.Object3D; z: number; turn: number; lift: number }[] = []
  private names: string[] = []
  private said = ''
  private strip = 0
  private idle = 0
  private dim = 1
  private fed = -1
  private night = 0
  private hover: { id: StopId; i?: number } | null = null
  private eye = new THREE.Vector3()
  private look = new THREE.Vector3()
  private shift = 0
  private up = 0
  private W = 1
  private H = 1
  private fonts = false
  private hidden = false
  private gone = false
  onOpened: (() => void) | null = null
  /** the graphics card took its memory back, as phones do */
  onLost: (() => void) | null = null
  /** nearest stop, and the one whose card is up (-1 while travelling) */
  onAt: ((near: number, shown: number) => void) | null = null
  onHover: ((h: { id: StopId; i?: number; x: number; y: number } | null) => void) | null = null

  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const small = innerWidth < 700
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.gl.setPixelRatio(this.sharp())
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!this.gone) this.onLost?.() })
    this.gl.toneMapping = THREE.NeutralToneMapping
    this.gl.shadowMap.enabled = true
    this.gl.shadowMap.type = THREE.PCFShadowMap
    this.gl.setClearColor(0x000000, 1)
    this.root.rotation.x = -Math.PI / 2
    this.scene.add(this.root, this.amb)
    this.root.add(this.fill, this.sun, this.sun.target, this.beam, this.beam.target)
    this.sun.castShadow = true
    this.sun.target.position.set(0, 1, 0)
    const s = this.sun.shadow; s.mapSize.set(2048, 2048); s.radius = small ? 4.5 : 2.6; s.bias = -0.0006; s.normalBias = 0.03
    Object.assign(s.camera, { left: -14, right: 14, top: 13, bottom: -11, near: 2, far: 62 })
    this.beam.castShadow = true
    const b = this.beam.shadow; b.mapSize.set(1024, 1024); b.radius = 3; b.bias = -0.002; b.camera.near = 0.25; b.camera.far = 30
    this.room()
  }

  /* a hand-held screen is dense and close: it always gets most of its own pixels, whatever a speed test says */
  private hand() { return matchMedia('(pointer: coarse)').matches || devicePixelRatio >= 2 }
  private sharp() { return this.hand() ? Math.min(devicePixelRatio, Math.min(innerWidth, innerHeight) < 500 ? 2.6 : 2) : Math.min(devicePixelRatio, 1.35) }

  /* what the shiny things reflect: a dim room with a tall window and two soft panels */
  private room() {
    const env = new THREE.Scene(), pm = new THREE.PMREMGenerator(this.gl)
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x3a3733, side: THREE.BackSide })))
    const panel = (x: number, y: number, z: number, w: number, h: number, v: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v * 0.96, v * 0.9), side: THREE.DoubleSide }))
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m)
    }
    panel(-9, 9, 5, 9, 3.4, 9); panel(9, 6, 9, 2.4, 9, 5); panel(-12, 3, 9, 3, 8, 4); panel(0, 2, -14, 26, 10, 0.6)
    this.scene.environment = pm.fromScene(env, 0.02).texture
    pm.dispose()
  }

  private get = (step: () => void) => {
    const man = new THREE.LoadingManager(); man.onProgress = step; this.stop.push(() => man.abort())
    const gltf = new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder), tex = new THREE.TextureLoader(man)
    const pic = async (src: string, srgb = true) => { const t = await tex.loadAsync(src); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
    const G = async (n: string) => { const g = new THREE.Group(); const m = (await gltf.loadAsync(A + n + '.glb')).scene; m.rotation.x = Math.PI / 2; g.add(m); return g }
    return { pic, G }
  }

  private wood!: THREE.Texture
  /** the car, the table and the wall: enough to begin in the dark */
  async load(step: () => void) {
    const { pic, G } = this.get(step), late = new Promise((r) => setTimeout(r, 4000))
    const fonts = Promise.race([late, Promise.all([document.fonts.load('80px Gloock'), document.fonts.load('600 20px Hanken')])]).catch(() => {}).then(() => { this.fonts = true })
    const [car, aoC, wood, aoT, aoN, aoW] = await Promise.all([G('car'), pic(A + 'ao-car.webp', false), pic(A + (innerWidth < 900 && this.hand() ? 'wood-md.webp' : 'wood-hd.webp')), pic(A + 'ao-table.webp', false), pic(A + 'ao-table-tall.webp', false), pic(A + 'ao-wall.webp', false)])
    await fonts; if (this.gone) return
    this.wood = wood; this.table(wood, aoT, aoN, aoW); this.placeCar(car, aoC); this.size()
    this.pose(HOLD); this.lens(); await this.gl.compileAsync(this.scene, this.cam); step()
    this.shade(); this.gl.render(this.scene, this.cam)
  }

  /** everything else, while the car waits with its lights on */
  async furnish(step: () => void) {
    const { pic, G } = this.get(step), wood = this.wood
    const [tyre, tank, fish, printer, gold, silver, wonk, strip] = await Promise.all([
      G('tyre'), G('tank'), G('fish'), G('printer'), G('coin-gold'), G('coin-silver'), pic('/assets/work/wonkproof.webp'), pic(A + `phone-${PAGES[0]}.webp`),
    ])
    // let the headlights finish switching on: from here the work comes in lumps, and only a still picture hides that
    while (this.phase === 'opening' && this.t < 0.6 && !this.hidden && !this.gone) await new Promise((r) => setTimeout(r, 30))
    if (this.gone) return
    this.dress(tyre, { rubber: ['#141518', 0.62, 0], letter: ['#ffffff', 0.6, 0], alloy: ['#dfe2e5', 0.24, 1], yel: ['#d99a2b', 0.5, 0], dark: ['#141518', 0.6, 0], dksteel: ['#5c6066', 0.3, 1] })
    tyre.matrixAutoUpdate = false
    this.fuse(tyre); this.tyre = tyre; this.roll(0)
    this.placeTank(tank, fish)
    this.dress(printer, { pbody: ['#1b1d21', 0.38, 0], pslot: ['#07080a', 0.6, 0], pgreen: ['#28d070', 0.3, 0], yel: ['#d99a2b', 0.5, 0] })
    printer.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.name === 'pgreen') { m.emissive.set('#28d070'); m.emissiveIntensity = 0; this.led = m } })
    printer.updateMatrixWorld(true); const old: THREE.Mesh[] = []; printer.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).name === 'pbody') old.push(m) })
    for (const m of old) { const b = new THREE.Box3().setFromObject(m), q = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), n = new THREE.Mesh(new RoundedBoxGeometry(q.x, q.y, q.z, 8, Math.min(q.x, q.y, q.z) * 0.17), m.material); n.position.copy(c); n.castShadow = n.receiveShadow = true; printer.add(n); m.visible = false }
    printer.position.z = 0.012; printer.rotation.z = rad(-16)
    this.makeReceipt(printer)
    this.coins(gold, silver)
    this.air(tank); this.blocks()
    this.root.add(tyre, tank, printer)
    this.phone(strip)
    this.hang(wonk, wood)
    this.window()
    const hit = (id: StopId, at: V3, size: V3, i?: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ visible: false })); b.position.set(...at); this.root.add(b); this.hits.push({ id, box: b, i }) }
    this.tank = tank; this.printer = printer
    hit('blocks', [0, 0, 1], [2.2, 0.9, 2]); hit('car', [0, 0, 0.5], [2.4, 3.1, 1.1]); hit('tyre', [0, 0, 1.15], [2.3, 1.3, 2.3]); hit('tank', [0, 0, 1.15], [3.4, 1.9, 2.3])
    hit('frame', [2.75, WALL - 0.1, 3.35], [3.5, 0.3, 2.4]); hit('coins', [0, 0, 0.2], [1.5, 1.1, 0.5]); hit('printer', [0, 0, 1.3], [1.6, 1.6, 2.8]); hit('phone', [0, 0, 1.35], [1.3, 0.9, 2.5])
    this.full = true; this.arrange(this.lay)
    // compile every set of lights now (dark, sunrise, day) and draw it all once, so nothing is prepared mid-ride.
    // each time the waiting car is drawn again before the screen can show anything else
    const back = () => { this.pose(Math.min(this.t, HOLD)); this.lens(); this.shade(); this.gl.render(this.scene, this.cam) }
    const extra = (on: boolean) => { for (const o of [this.runway, this.cone, ...this.bubbles, ...this.cubes.map((c) => c.o)]) o.visible = on }
    for (const t of [4.6, 9, OPEN_END]) { this.pose(t); extra(true); this.lens(); const done = this.gl.compileAsync(this.scene, this.cam); extra(false); back(); await done; step(); if (this.gone) return }
    for (const t of [2.4, 4.7, 5.9, 7.8, 9, OPEN_END]) { this.pose(t); extra(t > 9 || t < 3); this.lens(); this.shade(); this.gl.render(this.scene, this.cam); extra(false); back(); await new Promise((r) => setTimeout(r)); step(); if (this.gone) return }
    await this.tune(back); step()
    void this.rest(); this.ready = true
  }
  private ready = false
  private led?: THREE.MeshStandardMaterial
  private stop: (() => void)[] = []

  /* one sharpness for the whole visit, chosen here for this device: changing it on the way is a visible hitch */
  private async tune(back: () => void) {
    const b: number[] = []; let l = 0
    await new Promise<void>((r) => { const f = (n: number) => { if (l) b.push(n - l); l = n; if (b.length < 14) requestAnimationFrame(f); else r() }; requestAnimationFrame(f); setTimeout(r, 600) })
    b.sort((x, y) => x - y); if (b.length > 4) this.beat = Math.max(4, Math.min(34, b[b.length >> 1]))
    if (this.hand()) { this.every = this.pace = Math.max(1, Math.round(13 / this.beat)); return }
    this.pose(OPEN_END); this.lens(); this.shade()
    const c = this.gl.getContext(), px = new Uint8Array(4), top = Math.min(2, Math.max(1.5, devicePixelRatio)), low = devicePixelRatio >= 1.5 ? 1.5 : 1.1
    const cost = (r: number) => {
      this.gl.setPixelRatio(r); this.gl.setSize(this.W, this.H, false); const a: number[] = []
      for (let i = 0; i < 11; i++) { const t = performance.now(); this.gl.render(this.scene, this.cam); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); if (i > 3) a.push(performance.now() - t) }
      return a.sort((x, y) => x - y)[3]
    }
    const least = Math.max(1, Math.round(13 / this.beat)), room = this.beat * least * 0.7; cost(1)
    const one = cost(1), two = cost(top), per = Math.max(0.01, (two - one) / (top * top - 1)), r = Math.sqrt(Math.max(0, (room - one) / per + 1))
    const ratio = Math.max(low, Math.min(top, Math.floor(r * 20) / 20)), need = one + per * (ratio * ratio - 1)
    this.every = this.pace = Math.max(least, Math.min(4, Math.round((need * 0.9) / this.beat)))
    this.gl.setPixelRatio(ratio); this.gl.setSize(this.W, this.H, false); back()
  }

  private mat(c: string, rough: number, metal = 0, more: THREE.MeshStandardMaterialParameters = {}) { return new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, envMapIntensity: 1, ...more }) }

  /* join the still pieces of a model that share a material: far fewer things to draw, same picture */
  private fuse(g: THREE.Object3D, apart: THREE.Object3D[] = []) {
    g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), sets = new Map<string, { like: THREE.Mesh; geo: THREE.BufferGeometry[]; old: THREE.Mesh[] }>()
    const walk = (o: THREE.Object3D) => {
      if (apart.includes(o) || !o.visible) return
      const m = o as THREE.Mesh, mt = m.material as THREE.MeshStandardMaterial
      if (m.isMesh && !mt.transparent && !mt.map && !mt.vertexColors) {
        const src = m.geometry.index ? m.geometry : null, p = m.geometry.attributes.position, n = m.geometry.attributes.normal
        if (src && n) {
          const q = new THREE.BufferGeometry(), P = new Float32Array(p.count * 3), N = new Float32Array(p.count * 3)
          for (let i = 0; i < p.count; i++) { P[i * 3] = p.getX(i); P[i * 3 + 1] = p.getY(i); P[i * 3 + 2] = p.getZ(i); N[i * 3] = n.getX(i); N[i * 3 + 1] = n.getY(i); N[i * 3 + 2] = n.getZ(i) }
          q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); q.setIndex(src.index!.clone())
          const M = inv.clone().multiply(m.matrixWorld); q.applyMatrix4(M); if (M.determinant() < 0) { const a = q.index!; for (let i = 0; i < a.count; i += 3) { const t = a.getX(i); a.setX(i, a.getX(i + 2)); a.setX(i + 2, t) } }
          const k = `${mt.uuid}${m.castShadow}${m.receiveShadow}`, e = sets.get(k) ?? { like: m, geo: [], old: [] }; e.geo.push(q); e.old.push(m); sets.set(k, e)
        }
      }
      for (const c of o.children) walk(c)
    }
    walk(g)
    for (const { like, geo, old } of sets.values()) {
      if (geo.length < 2) continue
      const one = mergeGeometries(geo); if (!one) continue
      const m = new THREE.Mesh(one, like.material); m.castShadow = like.castShadow; m.receiveShadow = like.receiveShadow; m.renderOrder = like.renderOrder
      for (const o of old) { if (o.children.length) { o.layers.disableAll() } else o.removeFromParent(); o.geometry.dispose() } g.add(m)
    }
  }

  private dress(g: THREE.Object3D, set: Record<string, [string, number, number]>, cast = true) {
    const made: Record<string, THREE.MeshStandardMaterial> = {}
    g.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return
      const n = (m.material as THREE.Material).name, s = set[n]
      if (s) { made[n] ??= Object.assign(this.mat(s[0], s[1], s[2]), { name: n }); m.material = made[n] }
      m.castShadow = cast; m.receiveShadow = true
    })
  }

  private table(wood: THREE.Texture, aoT: THREE.Texture, aoN: THREE.Texture, aoW: THREE.Texture) {
    // the wood lies the same way on both, so the drive to the long table shows no seam
    const mirror = wood.clone(); mirror.wrapS = mirror.wrapT = THREE.MirroredRepeatWrapping; mirror.needsUpdate = true; aoN.channel = 1
    this.tops = [this.build(wood, this.mat('#ffffff', 0.46, 0, { map: wood, aoMap: aoT, envMapIntensity: 0.55 }), BW, FRONT), this.build(wood, this.mat('#ffffff', 0.46, 0, { map: mirror, aoMap: aoN, envMapIntensity: 0.55 }), 3.35, -7.8)]
    this.room2(wood, aoW)
  }
  private build(wood: THREE.Texture, top: THREE.Material, hw: number, front: number) {
    const board = (inset: number) => { const w = hw - inset, a = front + inset, b = YW - inset, q = 0.62 - inset, o = new THREE.Shape(); o.moveTo(-w + q, a); o.lineTo(w - q, a); o.absarc(w - q, a + q, q, -Math.PI / 2, 0, false); o.lineTo(w, b - q); o.absarc(w - q, b - q, q, 0, Math.PI / 2, false); o.lineTo(-w + q, b); o.absarc(-w + q, b - q, q, Math.PI / 2, Math.PI, false); o.lineTo(-w, a + q); o.absarc(-w + q, a + q, q, Math.PI, Math.PI * 1.5, false); return o }
    const wrap = (g: THREE.BufferGeometry, flat: boolean) => { const a = g.attributes.position, u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); u.setXY(i, (x + BW + (flat ? 0 : (y - FRONT) * 0.6)) / (2 * BW), flat ? (y - FRONT) / BL : 0.42 + z * 0.1) } return g }
    const slab = new THREE.Mesh(wrap(new THREE.ShapeGeometry(board(0.07), 20), true), top); slab.receiveShadow = true
    { const p = slab.geometry.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = (p.getX(i) + hw) / (2 * hw); u[i * 2 + 1] = (p.getY(i) - front) / (YW - front) } slab.geometry.setAttribute('uv1', new THREE.BufferAttribute(u, 2)) }
    const grain = (rx: number, ry: number, turn: boolean) => { const t = wood.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (turn) t.rotation = Math.PI / 2; t.needsUpdate = true; return this.mat('#ffffff', 0.5, 0, { map: t, envMapIntensity: 0.5 }) }
    const edge = grain(1, 0.05, false), post = grain(0.62, 0.06, true)
    const side0 = this.mat('#ffffff', 0.46, 0, { map: (() => { const t = wood.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t })(), envMapIntensity: 0.5 })
    const body = new THREE.Mesh(wrap(new THREE.ExtrudeGeometry(board(0.07), { depth: BT - 0.14, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 20 }), false), side0); body.position.z = -BT + 0.07 - 0.003
    const parts: THREE.Mesh[] = [body]
    const apron = new THREE.Mesh(new THREE.BoxGeometry(2 * hw - 1.6, 0.16, 0.62), edge); apron.position.set(0, front + 0.75, -BT - 0.31); parts.push(apron)
    for (const sx of [-1, 1]) for (const y of [YW - 0.9, front + 0.75]) {
      const l = new THREE.CylinderGeometry(0.27, 0.16, 7, 28, 1); l.rotateX(Math.PI / 2)
      const m = new THREE.Mesh(l, post); m.position.set(sx * (hw - 0.6), y, -BT - 3.5); parts.push(m)
    }
    parts.forEach((p) => { p.castShadow = p.receiveShadow = true }); this.root.add(slab, ...parts)
    return [slab, ...parts]
  }
  private room2(wood: THREE.Texture, aoW: THREE.Texture) {
    // the wall: soft shade from the table baked in, everything else is live
    const wg = new THREE.PlaneGeometry(90, 40), uv = wg.attributes.uv as THREE.BufferAttribute, wp = wg.attributes.position
    const zc = -7.4 + 20
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (wp.getX(i) + 14) / 28, (wp.getY(i) + zc + 7.4) / 17.4)
    const plain = (c: string, more: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color: c, ...more }) // half the screen is wall: nothing there needs reflections
    const wall = new THREE.Mesh(wg, plain('#d3cec5', { aoMap: aoW })); wall.rotation.x = Math.PI / 2; wall.position.set(0, WALL, zc); wall.receiveShadow = true
    // a darker floor and a painted skirting board, so the room has a ground
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), plain('#7f8c79')); floor.position.set(0, WALL - 30, -7.4); floor.receiveShadow = true
    const skirt = new THREE.Mesh(new RoundedBoxGeometry(60, 0.16, 0.95, 3, 0.05), plain('#f6efe2')); skirt.position.set(0, WALL - 0.08, -6.95); skirt.receiveShadow = true; this.root.add(skirt)
    // the rest of the room, only ever seen from the car
    const side = plain('#d3cec5', { side: THREE.DoubleSide })
    for (const x of [-26, 26]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), side); w.rotation.set(Math.PI / 2, Math.PI / 2, 0); w.position.set(x, WALL - 30, zc); this.root.add(w) }
    const far = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), side); far.rotation.x = Math.PI / 2; far.position.set(0, -36, zc); this.root.add(far)
    // the long table for all the work: the same wood carried on, seen only from straight above
    const run = this.mat('#ffffff', 0.44, 0, { map: (() => { const t = wood.clone(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; return t })(), envMapIntensity: 0.55, transparent: true })
    const rg = new THREE.PlaneGeometry(130, 130), rp = rg.attributes.position, ru = rg.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < rp.count; i++) ru.setXY(i, (rp.getX(i) + BW) / (2 * BW), (rp.getY(i) - FRONT) / BL)
    this.runway = new THREE.Mesh(rg, run); this.runway.receiveShadow = true; this.runway.visible = false; this.root.add(this.runway)
    this.root.add(wall, floor)
  }

  private placeCar(m: THREE.Group, ao: THREE.Texture) {
    m.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(m), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3())
    const k = 2.95 / size.y
    m.position.set(-c.x, -c.y, -box.min.z)
    const body = new THREE.Group(); body.scale.setScalar(k); body.add(m)
    const dark = this.mat('#050506', 0.5)
    m.traverse((o) => {
      if (/^Wheel(Front|Rear)[LR]$/.test(o.name)) this.wheels.push({ o, steer: o.name.includes('Front') })
      const q = o as THREE.Mesh; if (!q.isMesh) return
      q.castShadow = true; q.receiveShadow = true
      const n = (q.material as THREE.Material).name
      if (n.startsWith('Paint 1')) q.material = new THREE.MeshPhysicalMaterial({ color: '#f59a0a', metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02 })
      else if (/^(Interior|Paint 2|Floormat|Dashboard|Panel)/.test(n)) q.material = dark
      else if (n === 'Glass') { q.material = this.mat('#05070a', 0.03, 0, { transparent: true, opacity: 0.62, envMapIntensity: 1.6 }); q.castShadow = false }
      else if (n === 'Headlight') { const h = this.mat('#ffffff', 0.3); h.emissive.set('#ffe0ad'); q.material = h; this.lamps.push(h) }
      else if (n === 'Brakelight') { const h = this.mat('#400000', 0.4); h.emissive.set('#ff0a04'); q.material = h; this.brakes.push(h) }
      else if (n === 'Tiretread' || n === 'Tireside') q.material = this.mat('#0d0d0f', 0.75)
      else if (n === 'Rim2' || n === 'Rim1') q.material = this.mat(n === 'Rim1' ? '#1a1b1e' : '#c8ccd2', 0.3, 0.9)
      else if (n === 'Brake') q.material = this.mat('#d99a2b', 0.5)
    })
    const turn = this.wheels.map((w) => w.o); this.fuse(m, turn); for (const w of turn) this.fuse(w)
    // its own soft shade, which travels with it
    const sc = document.createElement('canvas'), im = ao.image as HTMLImageElement; sc.width = im.width; sc.height = im.height; const sx = sc.getContext('2d')!; sx.drawImage(im, 0, 0)
    const px = sx.getImageData(0, 0, sc.width, sc.height); for (let i = 0; i < px.data.length; i += 4) { const v = 255 - px.data[i]; px.data[i] = px.data[i + 1] = px.data[i + 2] = v; px.data[i + 3] = 255 } sx.putImageData(px, 0, 0)
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, toneMapped: false })); shade.position.z = 0.006; shade.renderOrder = 1
    // light on the wood ahead of him, for the long table
    const lc = document.createElement('canvas'); lc.width = 96; lc.height = 160; const lx = lc.getContext('2d')!, li = lx.createImageData(96, 160)
    for (let j = 0; j < 160; j++) for (let i = 0; i < 96; i++) { const d = j / 159, w = 0.16 + 0.3 * d, u = (i / 95 - 0.5) / w, a = Math.exp(-u * u * 2.6) * (1 - d) ** 1.5 * Math.min(1, j / 5) * Math.min(1, i / 6, (95 - i) / 6), k = (j * 96 + i) * 4; li.data[k] = 255; li.data[k + 1] = 222; li.data[k + 2] = 165; li.data[k + 3] = 235 * a } lx.putImageData(li, 0, 0)
    this.cone = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 5.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lc), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); this.cone.position.set(0, -4.1, 0.03); this.cone.visible = false; this.cone.renderOrder = 1
    this.car.add(this.cone)
    this.car.add(body, shade)
    const cv = document.createElement('canvas'); cv.width = cv.height = 128
    const x = cv.getContext('2d')!, r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,236,205,1)'); r.addColorStop(0.12, 'rgba(255,214,150,.55)'); r.addColorStop(0.4, 'rgba(255,180,90,.12)'); r.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128)
    for (const sx of [-1, 1]) {
      const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, depthTest: false })); g.renderOrder = 9; g.position.set(sx * 0.44, -1.4, 0.55); this.car.add(g); this.glow.push(g)
    }
    this.root.add(this.car)
  }

  private placeTank(tank: THREE.Group, fish: THREE.Group) {
    this.dress(tank, { edge: ['#17181b', 0.4, 0], gv0: ['#2b2c2f', 0.7, 0], gv1: ['#45464a', 0.7, 0], gv2: ['#1b1c1f', 0.7, 0], gv3: ['#77736b', 0.7, 0], stone: ['#5a5f63', 0.8, 0], p1: ['#2c6a2a', 0.45, 0], p2: ['#4f8f2c', 0.45, 0], p3: ['#7a9a35', 0.5, 0] })
    tank.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return
      const n = (m.material as THREE.Material).name
      if (n.startsWith('gv')) m.castShadow = false // the glass box already shades the table; thousands of pebbles need not
      if (n.startsWith('p')) (m.material as THREE.Material).side = THREE.DoubleSide
      if (n === 'glass') { m.material = this.mat('#b9d8cf', 0.02, 0, { transparent: true, opacity: 0.1, envMapIntensity: 1.6, depthWrite: false }); m.castShadow = false; m.renderOrder = 6 }
      if (n === 'water') { m.material = this.mat('#4f8a7c', 0.04, 0, { transparent: true, opacity: 0.13, envMapIntensity: 0.8, depthWrite: false, side: THREE.DoubleSide }); m.castShadow = false; m.renderOrder = 5 }
    })
    const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide, envMapIntensity: 0.8, emissive: '#ffffff', emissiveIntensity: 0 })
    fish.traverse((o) => {
      if (/^fish\d$/.test(o.name)) this.fish.push({ o, p: o.position.clone(), q: o.quaternion.clone(), turn: 0 })
      const m = o as THREE.Mesh; if (!m.isMesh) return
      const n = (m.material as THREE.Material).name
      m.material = n === 'fishskin' ? skin : this.mat(n === 'eyeb' ? '#050505' : '#e9e2cf', 0.1)
    })
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 2.14), this.mat('#17181b', 0.4)); e.position.set(x * 1.64, y * 0.868, 1.15); e.castShadow = true; tank.add(e) }
    // which way each one looks, from where its eyes are, and how far that is from looking at you
    fish.updateMatrixWorld(true)
    for (const f of this.fish) {
      const all = new THREE.Box3().setFromObject(f.o).getCenter(new THREE.Vector3()), eyes = new THREE.Box3(); f.o.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.material !== skin) eyes.expandByObject(m) })
      if (eyes.isEmpty()) continue
      const d = eyes.getCenter(new THREE.Vector3()).sub(all); f.turn = -Math.atan2(d.x, -d.y) * 0.84
    }
    this.fuse(tank); for (const f of this.fish) this.fuse(f.o)
    tank.add(fish); tank.position.z = 0.012; tank.rotation.z = rad(-4)
  }

  private air(tank: THREE.Group) {
    const g = new THREE.SphereGeometry(1, 12, 8), m = new THREE.MeshBasicMaterial({ color: 0xf2fffb, transparent: true, opacity: 0.8, depthWrite: false })
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(g, m); b.scale.setScalar(0.024 + 0.026 * ((i * 7) % 5) / 4); b.visible = false; b.renderOrder = 4; tank.add(b); this.bubbles.push(b) }
  }

  /* six painted blocks, one tool on each: what everything else on the table is built with */
  private blocks() {
    const A = 0.645, N = 512, cv = document.createElement('canvas'); cv.width = N * 3; cv.height = N * 2; const c = cv.getContext('2d')!
    // the marks in their own colours, a touch deeper so they sit on cream paint
    const ink: Record<string, string> = { React: '#0f86b3', Vite: '#7d4fe0', TypeScript: '#2f74c0', 'Tailwind CSS': '#0e97c4', 'Node.js': '#4f9a35', MongoDB: '#2f8a3b' }
    LOGOS.forEach((l, i) => { const k = l.name === 'TypeScript' ? 270 : 320; c.save(); c.translate((i % 3) * N + (N - k) / 2, Math.floor(i / 3) * N + (N - k) / 2); c.scale(k / 24, k / 24); c.fillStyle = ink[l.name] ?? l.color; c.fill(new Path2D(l.d)); c.restore() })
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    const paint = this.mat('#f6ecda', 0.55, 0, { envMapIntensity: 0.5 }), green = this.mat('#5f7a63', 0.5, 0, { envMapIntensity: 0.5 }), mark = this.mat('#ffffff', 0.55, 0, { map: t, transparent: true, depthWrite: false, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2 })
    const cube = new RoundedBoxGeometry(A, A, A, 3, 0.055), face = new RoundedBoxGeometry(A * 0.86, 0.02, A * 0.86, 1, 0.008)
    // two rows and a top: the page's side on top, what it stands on below
    const at: [string, number, number][] = [['Node.js', -1, 0], ['MongoDB', 0, 0], ['Vite', 1, 0], ['TypeScript', -0.5, 1], ['Tailwind CSS', 0.5, 1], ['React', 0, 2]]
    at.forEach(([name, x, k], n) => {
      const o = new THREE.Group(), i = LOGOS.findIndex((l) => l.name === name), body = new THREE.Mesh(cube, green), front = new THREE.Mesh(face, paint)
      body.castShadow = body.receiveShadow = front.receiveShadow = true; front.position.y = -A / 2 - 0.004
      const g = new THREE.PlaneGeometry(A * 0.84, A * 0.84), u = g.attributes.uv as THREE.BufferAttribute; for (let q = 0; q < 4; q++) u.setXY(q, ((i % 3) + u.getX(q)) / 3, (1 - Math.floor(i / 3) + u.getY(q)) / 2)
      const m = new THREE.Mesh(g, mark); m.rotation.x = Math.PI / 2; m.position.y = -A / 2 - 0.016; m.receiveShadow = true
      o.add(body, front, m); const turn = rad([4, -3, 3.5, -3.5, 4.5, -4][n]), z = A / 2 + 0.004 + k * (A + 0.002)
      o.position.set(x * (A + 0.05), 0, z); o.rotation.z = turn; this.toys.add(o); this.cubes.push({ o, z, turn, lift: 0.14 + k * 0.24 + (n % 3) * 0.03 })
    })
    this.toys.position.z = 0.01; this.root.add(this.toys)
  }

  /* they drop out of the sunrise and stack themselves, lowest first */
  private tumble(t: number) {
    this.cubes.forEach((b, n) => {
      const u = (t - 8.5 - n * 0.13) / 0.46, e = cl((u - 1) / 0.45)
      b.o.visible = u > 0; b.o.position.z = b.z + (u < 1 ? 5.2 * (1 - u * u) : 0.07 * 4 * e * (1 - e)); b.o.rotation.z = b.turn + (u < 1 ? (1 - Math.max(0, u)) * (n % 2 ? 1.1 : -1.1) : 0)
    })
  }

  /* the tyre, turned a little along the way it rolls */
  private roll(a: number) {
    const d = rad(24), M = () => new THREE.Matrix4()
    this.tyre.matrix.makeTranslation(this.lay.tyre[0] + Math.cos(d) * a * 1.12, this.lay.tyre[1] + Math.sin(d) * a * 1.12, 1.15).multiply(M().makeRotationZ(d)).multiply(M().makeRotationX(rad(-95))).multiply(M().makeRotationZ(Math.PI + a)); this.tyre.matrixWorldNeedsUpdate = true
  }

  private coins(gold: THREE.Group, silver: THREE.Group) {
    const set: Record<string, [string, number, number]> = { gold: ['#d99a2b', 0.26, 1], silver: ['#d7dade', 0.25, 1], coinink: ['#141518', 0.4, 0] }
    this.dress(gold, set); this.dress(silver, set)
    this.root.add(this.pile)
    const put = (g: THREE.Group, x: number, y: number, z: number, r: number, s = 1) => { const c = g.clone(); c.position.set((x - 3.6) * 0.78, (y + 2.9) * 0.78, z * 0.78); c.rotation.z = r; c.scale.setScalar(0.78 * s); this.pile.add(c); this.money.push({ o: c, z: c.position.z, x: 0, lift: 0.3 + z * 1.5 }) }
    for (let i = 0; i < 6; i++) put(i % 2 === 0 || i === 5 ? gold : silver, 3.35 + Math.sin(i * 9) * 0.02, -2.9 + Math.cos(i * 7) * 0.02, 0.035 + i * 0.066, i === 5 ? 0.12 : i)
    for (let i = 0; i < 3; i++) put(i === 1 ? gold : silver, 4.03, -2.68, 0.035 + i * 0.066, i === 2 ? -0.2 : i)
    put(gold, 3.77, -3.32, 0.035, 0.25); put(silver, 2.83, -3.02, 0.035, -0.15, 0.87)
  }

  /* a phone on an oak block, showing the client pages the way people really open them */
  private phone(first: THREE.Texture) {
    const W = 1.06, H = 2.2, D = 0.085, g = new THREE.Group(), lean = new THREE.Group()
    const slab = (w: number, h: number, q: number) => { const o = new THREE.Shape(), x = w / 2, y = h / 2; o.moveTo(-x + q, -y); o.lineTo(x - q, -y); o.absarc(x - q, -y + q, q, -Math.PI / 2, 0, false); o.lineTo(x, y - q); o.absarc(x - q, y - q, q, 0, Math.PI / 2, false); o.lineTo(-x + q, y); o.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI, false); o.lineTo(-x, -y + q); o.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5, false); return o }
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(slab(W, H, 0.15), { depth: D, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 14 }), this.mat('#8e9096', 0.28, 0.95)); body.castShadow = body.receiveShadow = true
    const face = new THREE.Mesh(new THREE.ShapeGeometry(slab(W - 0.01, H - 0.01, 0.146), 14), this.mat('#050506', 0.12)); face.position.z = D + 0.0155
    lean.add(body, face)
    const w = W - 0.075, h = H - 0.075
    for (let i = 0; i < 2; i++) {
      const q = new THREE.ShapeGeometry(slab(w, h, 0.115), 14), a = q.attributes.position, uv = q.attributes.uv as THREE.BufferAttribute
      for (let k = 0; k < a.count; k++) uv.setXY(k, a.getX(k) / w + 0.5, a.getY(k) / h + 0.5)
      const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, opacity: i ? 0 : 1 })); m.position.z = D + 0.018 + i * 0.002; m.renderOrder = 2 + i; this.screen.push(m); lean.add(m)
    }
    const isle = new THREE.Mesh(new THREE.ShapeGeometry(slab(0.25, 0.066, 0.033), 10), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true })); isle.position.set(0, h / 2 - 0.075, D + 0.023); isle.renderOrder = 5; lean.add(isle)
    lean.rotation.x = Math.PI / 2 - rad(11); lean.position.set(0, 0, 0.33 + (H / 2) * Math.cos(rad(11)))
    // a slim black stand: round-cornered foot, one arm up the back, a small lip to rest on
    const metal = this.mat('#1c1d20', 0.34, 0.75), add = (o: THREE.Mesh) => { o.castShadow = o.receiveShadow = true; g.add(o) }
    const foot = new THREE.Mesh(new THREE.ExtrudeGeometry(slab(0.92, 0.8, 0.2), { depth: 0.03, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.016, bevelSegments: 4, curveSegments: 16 }), metal); foot.position.set(0, 0.16, 0.016); add(foot)
    const path = new THREE.CatmullRomCurve3([[0.36, 0.05], [0.4, 0.3], [0.3, 0.8], [0.23, 1.25]].map(([y, z]) => new THREE.Vector3(0, y, z))), arm = new THREE.Shape(), aw = 0.15, at2 = 0.022
    arm.moveTo(-at2, -aw); arm.absarc(0, -aw, at2, Math.PI, Math.PI * 2, false); arm.lineTo(at2, aw); arm.absarc(0, aw, at2, 0, Math.PI, false); arm.lineTo(-at2, -aw)
    add(new THREE.Mesh(new THREE.ExtrudeGeometry(arm, { steps: 40, extrudePath: path, curveSegments: 8 }), metal))
    const rest = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.34, 0.045, 4, 0.02), metal), lip = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.045, 0.13, 4, 0.02), metal), link = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.36, 0.045, 4, 0.02), metal)
    rest.position.set(0, -0.24, 0.29); lip.position.set(0, -0.4, 0.34); link.position.set(0, 0.12, 0.3); add(rest); add(lip); add(link)
    g.add(lean); g.position.z = 0.006; this.stand = g; this.root.add(g)
    this.strips = PAGES.map(() => null); this.strips[0] = this.dressStrip(first); this.put(0, 0)
  }
  private dressStrip(t: THREE.Texture) { t.repeat.set(1, 1 / 3); t.anisotropy = 4; return t }
  private put(slot: number, i: number) { const m = this.screen[slot].material as THREE.MeshBasicMaterial; m.map = this.strips[i]; m.needsUpdate = true }
  /* the other pages arrive once the table is up */
  private async rest() {
    // unpacked away from the main thread, and handed to the graphics card only while nothing moves
    for (let i = 1; i < PAGES.length; i++) try {
      const b = await createImageBitmap(await (await fetch(A + `phone-${PAGES[i]}.webp`)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (this.gone) return
      const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; this.dressStrip(t); this.queue.push(() => { this.gl.initTexture(t); this.strips[i] = t })
    } catch { /* that page is skipped */ }
  }
  private thumb(dt: number) {
    // read down the page, rest, then the next one
    const T = 7; this.clock += dt
    if (this.held < 0 && this.clock > T) { let n = (this.page + 1) % PAGES.length; while (!this.strips[n]) n = (n + 1) % PAGES.length; if (n !== this.page) this.turn(n); else this.clock = 0 }
    const s = this.strips[this.page]!, q = this.held < 0 ? io((this.clock - 1.1) / (T - 2)) : 0.5 - 0.5 * Math.cos(Math.max(0, this.clock - 1.2) * 0.55)
    s.offset.y = (2 / 3) * (1 - q)
    const over = this.screen[1].material as THREE.MeshBasicMaterial
    if (over.opacity > 0) { over.opacity = Math.max(0, over.opacity - dt * 2.6) }
    this.screen[1].visible = over.opacity > 0; for (const m of this.screen) (m.material as THREE.MeshBasicMaterial).color.setScalar(0.97 * this.lit)
  }
  private turn(n: number) { if (n === this.page || !this.strips[n]) return; this.put(1, this.page); (this.screen[1].material as THREE.MeshBasicMaterial).opacity = 1; this.page = n; this.clock = 0; this.put(0, n) }

  private hang(t: THREE.Texture, wood: THREE.Texture) {
    const w = 3, h = 1.875, inner = new THREE.Group()
    const mount = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.44, h + 0.44), this.mat('#fbfaf6', 0.8, 0, { envMapIntensity: 0.3 })); mount.receiveShadow = true
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.mat('#ffffff', 0.7, 0, { map: t, envMapIntensity: 0.3 })); pic.position.z = 0.01; pic.receiveShadow = true
    // one piece of walnut with soft corners
    const ring = (x: number, y: number, q: number, o: THREE.Shape | THREE.Path) => { o.moveTo(-x + q, -y); o.lineTo(x - q, -y); o.absarc(x - q, -y + q, q, -Math.PI / 2, 0, false); o.lineTo(x, y - q); o.absarc(x - q, y - q, q, 0, Math.PI / 2, false); o.lineTo(-x + q, y); o.absarc(-x + q, y - q, q, Math.PI / 2, Math.PI, false); o.lineTo(-x, -y + q); o.absarc(-x + q, -y + q, q, Math.PI, Math.PI * 1.5, false); return o }
    const outline = ring(w / 2 + 0.4, h / 2 + 0.4, 0.14, new THREE.Shape()) as THREE.Shape; outline.holes.push(ring(w / 2 + 0.23, h / 2 + 0.23, 0.05, new THREE.Path()))
    const fg = new THREE.ExtrudeGeometry(outline, { depth: 0.17, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 14 }), fp = fg.attributes.position, fu = fg.attributes.uv as THREE.BufferAttribute
    for (let n = 0; n < fp.count; n++) { const x = fp.getX(n), y = fp.getY(n), up = Math.abs(x) - w / 2 > Math.abs(y) - h / 2; fu.setXY(n, (up ? y : x) / 9 + 0.4, (up ? x : y) / 7 + 0.5 + fp.getZ(n) * 0.1) } // the grain follows each side
    const ft = wood.clone(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.needsUpdate = true
    const rim = new THREE.Mesh(fg, this.mat('#ffffff', 0.42, 0, { map: ft, envMapIntensity: 0.6 })); rim.position.z = -0.01; rim.castShadow = rim.receiveShadow = true
    inner.add(mount, pic, rim)
    inner.rotation.x = Math.PI / 2; inner.scale.setScalar(0.88)
    this.frame.add(inner); this.root.add(this.frame)
  }

  /* only its shadow exists: the window the sun comes through */
  private window() {
    const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }); m.shadowSide = THREE.DoubleSide
    const ax = 0.8, ay = 0.6, ox = 0.2 - ax * 15, oy = 1.2 - ay * 15
    const rect = (a0: number, a1: number, z0: number, z1: number) => {
      const p = (a: number, z: number) => [ox - ay * a, oy + ax * a, z], g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute([...p(a0, z0), ...p(a1, z0), ...p(a1, z1), ...p(a0, z0), ...p(a1, z1), ...p(a0, z1)], 3)); g.computeVertexNormals()
      const o = new THREE.Mesh(g, m); o.castShadow = true; o.frustumCulled = false; this.root.add(o)
    }
    const W0 = -6.8, W1 = 11.6, Z0 = 6, Z1 = 21.5
    rect(-60, W0, -20, 60); rect(W1, 60, -20, 60); rect(W0, W1, -20, Z0); rect(W0, W1, Z1, 60)
    const a = W0 + (W1 - W0) * 0.25, z = Z0 + (Z1 - Z0) * 0.2
    rect(a - 0.17, a + 0.17, Z0, Z1); rect(W0, W1, z - 0.17, z + 0.17)
  }

  private rows: [number, number][] = []
  private makeReceipt(printer: THREE.Group) {
    const cv = document.createElement('canvas'); cv.width = 540; cv.height = 1170
    this.receiptTex = new THREE.CanvasTexture(cv); this.receiptTex.colorSpace = THREE.SRGBColorSpace; this.receiptTex.anisotropy = 8
    let ang = rad(93), y = -0.33, z = 0.9; const ds = (1560 / 720) / 80; this.rows.push([y, z])
    for (let k = 0; k < 80; k++) { ang -= rad(k < 30 ? 0.05 : k < 62 ? 0.75 : 2.6); y += Math.cos(ang) * ds; z += Math.sin(ang) * ds; this.rows.push([y, z]) }
    const g = new THREE.PlaneGeometry(1, 1, 6, 80)
    this.receipt = new THREE.Mesh(g, this.mat('#ffffff', 0.75, 0, { map: this.receiptTex, side: THREE.DoubleSide, envMapIntensity: 0.3 })); this.receipt.castShadow = this.receipt.receiveShadow = true; this.receipt.frustumCulled = false
    printer.add(this.receipt); this.print([]); this.feed(1)
  }

  /** what the receipt says: the projects this visitor opened. Written while nothing moves */
  list(names: string[]) { this.names = names }
  private print(names: string[]) {
    const cv = this.receiptTex.image as HTMLCanvasElement, c = cv.getContext('2d')!, W = 720, H = 1560
    this.said = names.join(); c.setTransform(0.75, 0, 0, 0.75, 0, 0)
    c.fillStyle = '#f6f5f1'; c.fillRect(0, 0, W, H); c.fillStyle = '#121219'; c.strokeStyle = '#121219'
    const t = (s: string, y: number, z: number, al: 'l' | 'c' | 'r' = 'l') => { c.font = `700 ${z}px "DejaVu Sans Mono", ui-monospace, Menlo, Consolas, monospace`; c.textAlign = al === 'l' ? 'left' : al === 'c' ? 'center' : 'right'; c.fillText(s, al === 'l' ? 50 : al === 'c' ? W / 2 : W - 50, y) }
    const line = (y: number) => { c.setLineDash([14, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(50, y); c.lineTo(W - 50, y); c.stroke(); c.setLineDash([]) }
    t('FISAL KHAN', 125, 84, 'c'); line(175)
    const list = names.length ? names.slice(0, 7) : ['Websites', 'Web apps']
    t(names.length ? 'You opened' : 'Made here', 250, 44); let y = 335
    for (const n of list) { t(n, y, 52); t('1', y, 52, 'r'); y += 76 }
    line(y - 10); t('Next', y + 75, 60); t('yours?', y + 75, 60, 'r'); line(y + 115)
    t('WhatsApp', y + 190, 44, 'c'); t('90543 44299', y + 270, 74, 'c')
    let x = 110, k = 7; while (x < W - 110) { k = (k * 73 + 11) % 97; const w = [4, 4, 7, 11][k % 4]; c.fillRect(x, y + 310, w, 110); x += w + [4, 6, 9][k % 3] }
    this.receiptTex.needsUpdate = true
  }

  private feed(p: number) {
    if (Math.abs(p - this.fed) < 0.0005) return
    this.fed = p
    const g = this.receipt.geometry, a = g.attributes.position, R = this.rows, K = 80, ds = (1560 / 720) / 80
    for (let k = 0; k <= K; k++) {
      const s = k - (1 - p) * K; let y: number, z: number
      if (s <= 0) { y = R[0][0]; z = Math.max(0.3, R[0][1] + s * ds) } else { const i = Math.min(K - 1, Math.floor(s)), f = s - i; y = lerp(R[i][0], R[i + 1][0], f); z = lerp(R[i][1], R[i + 1][1], f) }
      // row 0 of the plane is the top edge, which is the end that comes out first
      for (let j = 0; j < 7; j++) { const c = 0.02 * (1 - ((j - 3) / 3) ** 2); a.setXYZ((K - k) * 7 + j, j / 6 - 0.5, y - c * 0.3, z + c) }
    }
    a.needsUpdate = true; g.computeVertexNormals()
  }

  /* the headline is painted on the wall, so the headlights and the sun light it */
  private headline() {
    if (!this.fonts) return
    const tall = this.tall(), lines = ['I built everything', 'on this table.']
    const cv = document.createElement('canvas'), c = cv.getContext('2d')!, F = 200, lh = 1.05
    c.font = `${F}px Gloock`; const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 20, h = F * (lh * lines.length + 0.25)
    cv.width = Math.ceil(w); cv.height = Math.ceil(h); c.font = `${F}px Gloock`; c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'
    lines.forEach((l, i) => c.fillText(l, 4, F * (0.82 + lh * i)))
    const px = tall ? Math.min(((this.W - 40) * F) / w, this.H * (this.H < 600 ? 0.047 : this.H < 720 ? 0.05 : 0.054)) : Math.min(this.W * 0.0556, this.H * (this.H < 560 ? 0.074 : 0.087)), left = Math.max(20, Math.min(72, this.W * 0.05)), top = Math.max(tall && this.H < 600 ? 70 : tall || this.H < 560 ? 76 : 102, this.H * (tall ? 0.105 : 0.128))
    document.documentElement.style.setProperty('--said', `${Math.round(top + (h * px) / F)}px`)
    // where those pixels fall on the wall, seen from the home camera
    const cam = this.cam.clone(); this.aim(cam, 'home'); cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true)
    const on = (x: number, y: number) => { const p = new THREE.Vector3((x / this.W) * 2 - 1, 1 - (y / this.H) * 2, 0.5).unproject(cam).sub(cam.position).normalize(), k = (-WALL - cam.position.z) / p.z; return cam.position.clone().addScaledVector(p, k) }
    // a fine grid, each point set where its pixel falls, so the lines read level from the front
    const g = new THREE.PlaneGeometry(1, 1, 16, 8), gp = g.attributes.position
    for (let i = 0; i < gp.count; i++) { const p = on(left + (gp.getX(i) + 0.5) * ((w * px) / F), top + (0.5 - gp.getY(i)) * ((h * px) / F)); gp.setXYZ(i, p.x, p.y, 0) }
    g.computeVertexNormals()
    this.title?.removeFromParent()
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 16
    const m = new THREE.Mesh(g, this.mat('#1d140e', 0.85, 0, { alphaMap: tx, transparent: true, depthWrite: false, envMapIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -2 }))
    // alphaMap reads green; the canvas is white on nothing, so draw it on black
    const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const kc = k.getContext('2d')!; kc.fillStyle = '#000'; kc.fillRect(0, 0, k.width, k.height); kc.drawImage(cv, 0, 0); tx.image = k; tx.needsUpdate = true
    m.position.set(0, WALL - 0.012, 0); m.rotation.x = Math.PI / 2; m.receiveShadow = true; m.renderOrder = 1
    this.title = m; this.root.add(m)
  }

  private tall() { return this.W / this.H < 0.8 }

  private aim(cam: THREE.PerspectiveCamera, id: StopId) {
    const s = STOPS[id], v = (this.tall() && s.tall) || s
    cam.fov = this.fov(); cam.aspect = this.W / this.H
    cam.position.set(v.from[0], v.from[2], -v.from[1]); cam.lookAt(v.at[0], v.at[2], -v.at[1])
  }
  private fov() { const r = this.W / this.H; if (this.tall()) return r < 0.462 ? THREE.MathUtils.radToDeg(2 * Math.atan((Math.tan(rad(17.25)) * 0.462) / r)) : 34.5; return Math.max(26.9, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(rad(20.95)) / r))) }

  size() {
    // a phone hides its address bar while you scroll; that is not a new size
    const w = innerWidth, tall = this.strip ? this.H : this.canvas.clientHeight || innerHeight; if (w === this.W && tall === this.H) return
    this.W = w; this.H = tall; this.dirty = true
    this.gl.setSize(this.W, this.H, false); this.cam.aspect = this.W / this.H; this.cam.fov = this.fov(); this.cam.updateProjectionMatrix()
    this.narrow(this.place === 'work' && !this.trip)
    this.arrange(this.tall() ? TALL : WIDE)
    this.headline()
  }

  /* set the table for this screen */
  private arrange(L: Lay) {
    this.lay = L; this.film = null; this.dirty = true
    const put = (o: THREE.Object3D, p: number[], id: StopId) => { o.position.x = p[0]; o.position.y = p[1]; const h = this.hits.find((q) => q.id === id); if (h) { h.box.position.x = p[0]; h.box.position.y = p[1] } }
    if (this.full) {
    put(this.tank, L.tank, 'tank'); put(this.printer, L.printer, 'printer'); put(this.pile, L.coins, 'coins'); put(this.stand, L.phone, 'phone'); put(this.toys, L.blocks, 'blocks'); this.toys.rotation.z = L.blocks[2]; this.stand.rotation.z = L.phone[2]; this.pile.scale.setScalar(L === TALL ? 0.9 : 1)
    this.roll(0)
    }
    this.frame.position.set(L.frame[0], WALL - 0.04, L.frame[1]); this.frame.scale.setScalar(L.frame[2])
    for (const h of this.hits) { if (h.id === 'frame') { h.box.position.copy(this.frame.position); h.box.scale.setScalar(L.frame[2]) } if (h.id === 'tyre') { h.box.position.x = L.tyre[0]; h.box.position.y = L.tyre[1] } if (h.id === 'car') { h.box.position.x = L.way.end[2]; h.box.position.y = L.way.end[3] } }
    this.tables(this.place === 'home' && !this.trip?.swapped)
  }
  private tables(on: boolean) { this.tops.forEach((t, i) => t.forEach((m) => { m.visible = on && i === (this.lay === TALL ? 1 : 0) })) }

  /* beside the work only his lane is drawn, so a phone has almost nothing to do */
  private narrow(on: boolean) {
    this.strip = on ? Math.min(this.W, Math.ceil(this.lane + this.carPx * 1.25)) : 0; this.canvas.style.width = on ? `${this.strip}px` : ''
    this.gl.setSize(this.strip || this.W, this.H, false); if (on) this.gl.setClearAlpha(0); this.idle = 0
  }

  /* by day the sun stands still and only its colour changes, so its shadows need no redrawing while you scroll */
  private sky(m: Mood, on = 1, high = 33) {
    const d = rad(high), s = this.sun
    s.position.set(-0.8 * Math.cos(d) * 30, 1 - 0.6 * Math.cos(d) * 30, Math.sin(d) * 30); s.intensity = m.sun * on
    const L: [number, string][] = [[9, '#ff9257'], [15, '#ff9c5c'], [23, '#ffbf85'], [33, '#ffefdc']], K: [number, string][] = [[9, '#4a6cc4'], [15, '#8f93c0'], [23, '#c3c4d8'], [33, '#e9e6e2']]
    const ramp = (R: [number, string][], c: THREE.Color) => { let i = 0; while (i < R.length - 2 && m.el > R[i + 1][0]) i++; const f = cl((m.el - R[i][0]) / (R[i + 1][0] - R[i][0])); c.set(R[i][1]).lerp(new THREE.Color(R[i + 1][1]), f) }
    ramp(L, s.color); ramp(K, this.amb.color)
    this.amb.intensity = m.amb * Math.PI
    this.scene.environmentIntensity = Math.min(0.12, m.amb * 0.8) + Math.max(0, m.amb - 0.15) * 1.7
    s.visible = s.intensity > 0.01
  }

  private lights(power: number, lamp: number, brake: number) {
    // switched off by day: every light costs time on every pixel (both sets were compiled while loading)
    this.beam.intensity = power; this.beam.visible = this.fill.visible = power > 0.01
    for (const m of this.lamps) m.emissiveIntensity = lamp
    for (const m of this.brakes) m.emissiveIntensity = brake
    const p = new THREE.Vector3(0, -1.42, 0.42).applyMatrix4(this.car.matrix), q = new THREE.Vector3(0, -8, 0.05).applyMatrix4(this.car.matrix)
    this.beam.position.copy(p); this.beam.target.position.copy(q)
    // glare only when the lamps look at you
    const f = new THREE.Vector3(0, -1, 0).transformDirection(this.car.matrixWorld), e = this.cam.position.clone().sub(this.car.getWorldPosition(new THREE.Vector3())).normalize(), g = Math.max(0, f.dot(e))
    for (const s of this.glow) { s.material.opacity = cl(lamp / 14) * g ** (this.phase === 'live' ? 3 : 1.4); s.scale.setScalar(0.5 + 1.5 * g ** 4); s.visible = s.material.opacity > 0.01 }
  }

  private drive(x: number, y: number, a: number, turn: number, dist: number, pitch = 0, roll = 0) {
    this.car.matrixAutoUpdate = true; this.car.position.set(x, y, 0.012); this.car.rotation.set(0, 0, a)
    this.car.children[0].rotation.set(pitch, roll, 0)
    this.car.updateMatrix(); this.car.updateMatrixWorld(true)
    const st = Math.max(-0.6, Math.min(0.6, Math.atan(1.9 * turn)))
    for (const w of this.wheels) w.o.rotation.set(dist / 0.257, 0, w.steer ? st : 0, 'ZXY')
  }

  /* one frame of the opening: ride behind him in the dark, then find out how small he is */
  private pose(t: number) {
    const tall = this.tall(), on = io((t - 0.35) / 0.22), rise = io((t - HOLD) / 1.7)
    const Y = this.lay.way, R = Y.ride, go = (q: number) => driven(q, Y.cruise)
    const s = go(t), h = 0.03, v = (go(t + h) - go(t - h)) / (2 * h), ac = (go(t + 2 * h) - 2 * s + go(t - 2 * h)) / (4 * h * h), k = at(s, 4, R)
    const x = at(s, 1, R), y = at(s, 2, R)
    this.drive(x, y, at(s, 3, R), k, s, Math.max(-0.03, Math.min(0.03, ac * 0.0016)), Math.max(-0.05, Math.min(0.05, -k * v * v * 0.0022)))
    if (this.film?.tall !== tall) this.film = { tall, at: shot(tall) }
    const f = this.film.at; this.eye.set(f(t, 0), f(t, 1), f(t, 2)); this.look.set(f(t, 3), f(t, 4), f(t, 5))
    this.shift = 0; this.zoom = 1; this.wide = 1 - io((t - OUT) / (OPEN_END - OUT))
    const up = io((t - 8.15) / 1.95), off = 1 - io((t - 8.75) / 0.65)
    this.sky({ el: 9 + 24 * up, sun: 4.7 * io((t - 8.05) / 1) * (0.55 + 0.45 * up), amb: 0.001 + 0.05 * rise + 0.12 * io((t - 1.7) / 2) + 0.31 * up, tint: 0 }, 1, 9 + 24 * up)
    // a little shine from the dark window, so his paint and the coins still read
    this.scene.environmentIntensity = Math.max(this.scene.environmentIntensity, (0.1 * rise + 0.12 * io((s - 0.4) / 2.5)) * (1 - up))
    this.lights(t > 9.42 ? 0 : 0.02 + (70 + 160 * io((s - 0.5) / 1.6)) * on * off, (14 * off + 1) * on, (0.7 + 1.5 * cl(-ac / 3)) * on * (1 - io((t - 8.85) / 0.55)))
    // only his headlights in the black while the rest loads; as he drives off this lamp comes up as the moon over him
    const moon = rise * (1 - up); if (this.led) this.led.emissiveIntensity = 3 * rise
    this.fill.color.set('#a9c0ff'); this.fill.intensity = 90 * moon
    this.fill.position.set(x + 1.5, y - 2.1, 3.1)
    this.lit = io((t - 8.3) / 0.9) // the phone sleeps until the sun is up
    const d = t - 8.95; this.frame.rotation.y = rad(d < 0 ? -7 : -7 * Math.exp(-d * 5.5) * Math.cos(d * 9))
    if (!this.full) return
    const g = cl((t - 8.8) / 1.3) * 13; this.feed(0.12 + 0.88 * (Math.floor(g) + io((g - Math.floor(g)) * 1.6)) / 13)
    this.tumble(t)
  }

  /* after the opening: the scroll position says where we are in the day */
  private live(dt: number) {
    // a weight on a spring, so a wheel click never jerks the camera
    const W = 7; for (let i = 0; i < 2; i++) { const h = dt / 2; this.vel += (W * W * (this.want - this.pos) - 2 * W * this.vel) * h; this.pos += this.vel * h }
    this.pos = Math.max(0, Math.min(ORDER.length - 1, this.pos))
    const T = this.tall(), S = ORDER.map((id) => STOPS[id]), V = S.map((q) => (T && q.tall) || q)
    // slower near an object, but never standing still
    const p = this.pos - (0.5 * Math.sin(2 * Math.PI * this.pos)) / (2 * Math.PI), i = Math.min(ORDER.length - 2, Math.floor(p)), e = io(p - i)
    const E = V.map((q) => q.from), L = V.map((q) => q.at), K = 0.75
    this.eye.set(through(E, p, K, 0), through(E, p, K, 1), through(E, p, K, 2)); this.look.set(through(L, p, K, 0), through(L, p, K, 1), through(L, p, K, 2))
    this.eye.lerp(this.look, 0.035 * Math.sin(2 * Math.PI * this.pos)) // still closing in as you arrive, easing off as you leave
    const a = S[i], b = S[i + 1]
    this.shift = lerp(a.shift, b.shift, e); this.up = lerp(a.tall?.lift ?? Math.abs(a.shift), b.tall?.lift ?? Math.abs(b.shift), e); this.zoom = T ? 1 : lerp(a.zoom ?? 1, b.zoom ?? 1, e); this.wide = 0
    const m = (k: keyof Mood) => lerp(a.mood[k], b.mood[k], e); let mood: Mood = { el: m('el'), sun: m('sun'), amb: m('amb'), tint: 0 }
    if (this.fly) {
      // a tap goes straight there instead of running past everything in between
      const F = this.fly; F.t += dt / 1.35; const g = io5(F.t)
      this.eye.lerpVectors(F.eye, this.eye, g); this.look.lerpVectors(F.look, this.look, g); this.shift = lerp(F.shift, this.shift, g); this.up = lerp(F.up, this.up, g); this.zoom = lerp(F.zoom, this.zoom, g)
      mood = { el: lerp(F.mood.el, mood.el, g), sun: lerp(F.mood.sun, mood.sun, g), amb: lerp(F.mood.amb, mood.amb, g), tint: 0 }
      if (F.t >= 1) this.fly = null
    }
    this.mood = mood; this.sky(mood); this.fill.intensity = 0
    const near = Math.round(this.pos), d = Math.abs(this.pos - near), shown = this.fly && this.fly.t < 0.62 ? -1 : d < (this.shown === near ? 0.4 : 0.34) ? near : -1
    if (near !== this.near || shown !== this.shown) { this.near = near; this.shown = shown; if (ORDER[shown] === 'phone' && this.held < 0) this.clock = 0; this.onAt?.(near, shown) }
    // each thing does its one trick when you stop at it, not when you race past
    if (this.due.i !== shown) this.due = { i: shown, t: 0, done: false }; else this.due.t += dt
    if (shown > 0 && !this.due.done && this.due.t > 0.12 && Math.abs(this.vel) < 1) { this.due.done = true; this.act(ORDER[shown]) }
    const flash = this.play1(dt)
    // on the phone's table he needs their place to turn round at night; in the morning they drop back in
    if (this.lay === TALL) { if (this.night > 0) { this.toys.visible = false; this.rain = 8.4 } else if (this.rain > 0) this.toys.visible = true }
    if (this.rain > 0 && !(this.night > 0)) { this.rain += dt * PACE; this.dirty = true; this.tumble(this.rain); if (this.rain > OPEN_END) { this.rain = -1; this.tumble(99) } }
    const nx = this.pos > ORDER.length - 1.62 && !(this.fly && this.fly.t < (this.lay === TALL ? 0.7 : 0.35)) ? 1 : 0; this.night = cl(this.night + (nx ? dt : -dt * 1.5) / this.lay.dusk); const TURN = this.lay.way.night, END = this.lay.way.end
    if (this.night > 0) {
      // after dark he turns round and lights up your receipt
      const n = this.night, d = io((n - 0.12) / 0.88) * TURN[TURN.length - 1][0]
      this.drive(at(d, 1, TURN), at(d, 2, TURN), at(d, 3, TURN), at(d, 4, TURN), END[1] + d)
      this.beam.angle = lerp(rad(36), rad(this.lay === TALL ? 17 : 36), io((n - 0.55) / 0.4)) // on the phone the wall behind the words stays dark
      const l = io(n / 0.18); this.lights(0.02 + 120 * l, 14 * l, n > 0.75 ? 1.6 : 0.8)
      const y = io((n - 0.6) / 0.4); this.beam.target.position.lerp(new THREE.Vector3(...this.lay.bill), y); this.beam.position.z = lerp(this.beam.position.z, 1, y)
    } else { this.beam.angle = rad(36); this.drive(END[2], END[3], END[4], -0.12 + flash[1], END[1]); this.lights(0, 1 + 15 * flash[0], 0); if (flash[0] > 0) for (const s of this.glow) { s.visible = true; s.material.opacity = Math.max(s.material.opacity, 0.95 * flash[0]); s.scale.setScalar(1.5) } }
    this.lit = 1
    // the painted words belong to the first view; close up they would only be cut-off letters
    if (this.title) { const t = this.title.material as THREE.MeshStandardMaterial; t.opacity = 1 - io((this.eye.distanceTo(new THREE.Vector3(...V[0].from)) - 0.25) / 2.2); this.title.visible = t.opacity > 0.01 }
  }

  /** let a thing do its trick */
  act(id: StopId) { this.acts[id] = 0 }
  private play1(dt: number): [number, number] {
    const A = this.acts, L: Partial<Record<StopId, number>> = { blocks: 1.35, tyre: 2, coins: 1.35, tank: 3, frame: 1.7, car: 1.5, printer: 1.75 }; let lamp = 0, steer = 0
    for (const id of Object.keys(A) as StopId[]) {
      const n = L[id]; if (!n) { delete A[id]; continue }
      const u = (A[id]! += dt), over = u >= n
      if (id === 'tyre') this.roll(over ? 0 : 0.34 * io(u / 0.35) * Math.exp(-1.1 * u) * Math.sin((2 * Math.PI * u) / 1.5) * (1 - io((u - 1.3) / 0.7)))
      if (id === 'blocks') for (const b of this.cubes) {
        // up they go with a spin, and down again into the same stack, lowest first
        const T = 2 * Math.sqrt((2 * b.lift) / 8), k = cl((u - 0.05) / T), e = cl((u - 0.05 - T) / 0.16)
        b.o.position.z = b.z + (over ? 0 : 4 * b.lift * k * (1 - k) + (k < 1 ? 0 : 0.03 * 4 * e * (1 - e))); b.o.rotation.z = b.turn + (over ? 0 : Math.PI * 2 * io(k) * (b.lift > 0.6 ? 1 : 0)) // only the top one has room to spin
      }
      if (id === 'coins') for (const c of this.money) {
        // tossed together, landing one on the other from the bottom up
        const T = 2 * Math.sqrt((2 * c.lift) / 9), k = cl((u - 0.05) / T), z = over ? 0 : 4 * c.lift * k * (1 - k), e = cl((u - 0.05 - T) / 0.2)
        c.o.position.z = c.z + z + (over || k < 1 ? 0 : 0.05 * 4 * e * (1 - e)); c.o.rotation.x = over ? 0 : 2 * Math.PI * k
      }
      if (id === 'tank') {
        this.gaze = over ? 0 : io(u / 0.55) * (1 - io((u - 1.9) / 1.05))
        this.bubbles.forEach((b, i) => { const v = u - 0.1 - i * 0.085, r = v * (0.95 + 0.25 * ((i * 3) % 4) / 3), zz = 0.5 + r + r * r * 0.15; b.visible = !over && v > 0 && zz < 1.86; b.position.set(-1.05 + ((i * 5) % 3) * 1.0 + 0.09 * Math.sin(i * 4) + 0.03 * Math.sin(v * 9 + i), -0.45 + 0.12 * ((i * 3) % 5), zz) })
      }
      if (id === 'frame') this.frame.rotation.y = over ? 0 : rad(-7) * io(u / 0.12) * Math.exp(-2.9 * u) * Math.sin(8.5 * u)
      if (id === 'car') { const p = (c: number) => io(1 - Math.abs(u - c) / 0.15); lamp = over ? 0 : Math.max(p(0.2), p(0.58)); steer = over ? 0 : 0.42 * Math.sin((Math.PI * 2 * (u - 0.1)) / 1.3) * io((u - 0.1) / 0.2) * (1 - io((u - 1.1) / 0.3)) }
      if (id === 'printer') { const g = cl((u - 0.38) / 1.25) * 13; this.feed(over ? 1 : u < 0.34 ? 1 - 0.88 * io(u / 0.34) : 0.12 + (0.88 * (Math.floor(g) + io((g - Math.floor(g)) * 1.6))) / 13) }
      if (id !== 'tank') this.dirty = true
      if (over) delete A[id]
    }
    return [lamp, steer]
  }
  private gaze = 0

  /* where the camera stands and how wide it sees */
  private lens() {
    const T = this.tall(), sh = this.shift, c = this.cam
    c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(rad(lerp(this.fov(), T ? 64 : 45, this.wide)) / 2) * this.zoom))
    c.position.set(this.eye.x, this.eye.z, -this.eye.y); c.lookAt(this.look.x, this.look.z, -this.look.y)
    if (this.strip) c.setViewOffset(this.W, this.H, 0, 0, this.strip, this.H)
    else if (Math.abs(sh) > 0.001) c.setViewOffset(this.W, this.H, T ? 0 : -this.W * 0.16 * sh, T ? this.H * 0.2 * this.up : 0, this.W, this.H); else { c.clearViewOffset(); c.updateProjectionMatrix() }
    c.updateMatrixWorld(true)
  }

  /* the long table: world units per pixel, so he fits his lane; and where the camera must be for him to sit at that height */
  private above(sy: number, x: number, y: number) {
    const u = 1.85 / this.carPx, tan = Math.tan(rad(this.fov()) / 2)
    return { x: x + (this.W / 2 - this.lane) * u, y: y - (0.5 - sy) * this.H * u, z: (this.H * u) / 2 / tan }
  }
  private props(on: boolean) { for (const o of this.root.children) if (o !== this.car && o !== this.runway && !(o as THREE.Light).isLight && o !== this.sun.target && o !== this.beam.target) o.visible = on; if (on) { this.tables(true); for (const h of this.hits) h.box.visible = true } }
  private spot() { const top = Math.max(0.24, (92 + this.carPx * 0.8) / this.H); return top + (Math.max(top, 0.8) - top) * this.down } // never under the logo
  private rider(dt: number) { const w = 6; for (let i = 0; i < 2; i++) { const h = dt / 2; this.syV += (w * w * (this.spot() - this.sy) - 2 * w * this.syV) * h; this.sy += this.syV * h } }

  /* home to the long table, and back: he drives, the camera goes up over him, the wood fills the view, and the pages change underneath */
  private travel(dt: number) {
    const R = this.trip!, HALF = 0.5; R.t = Math.min(1, R.t + dt / 1.65)
    const out = R.to === 'work', q = out ? R.t : 1 - R.t // q runs from the table (0) to the long table (1)
    const TURN = this.lay.way.night, E0 = this.lay.way.end, END = out && this.lay === TALL ? [0, E0[1], ...R.start] : E0
    const far = 7 * io((q - 0.44) / 0.56) * (out ? 1 : -1), x = END[2], y = END[3] - far // away from us going out, coming in from above going home
    const straight = io((q - 0.22) / 0.4), a0 = END[4] - Math.round(END[4] / (Math.PI * 2)) * Math.PI * 2
    if (!R.swapped && (out ? q >= HALF : q <= HALF)) { R.swapped = true; this.props(!out); if (out) this.runway.visible = true; else this.runway.visible = false }
    const wood = this.runway.material as THREE.MeshStandardMaterial
    if (out && R.t > 0.74 && this.place !== 'work') { this.place = 'work'; R.swap() }
    if (!out && R.t > 0.2 && this.place !== 'home') { this.place = 'home'; R.swap() }
    if (R.t > 0.8 && R.soon) { R.soon(); R.soon = null } // nearly there: the bar may come back
    wood.opacity = out ? 1 - io((R.t - 0.76) / 0.22) : io(R.t / 0.17); this.gl.setClearAlpha(this.runway.visible && wood.opacity < 1 ? 0 : 1)
    const d = R.back * (1 - io(q / 0.4)) // if he had gone to light the receipt, he backs out first
    if (d > 0.01) this.drive(at(d, 1, TURN), at(d, 2, TURN), at(d, 3, TURN), at(d, 4, TURN), END[1] + d)
    else this.drive(x, y, a0 * (1 - straight), 0.35 * Math.sin(Math.PI * cl((q - 0.22) / 0.4)), END[1] + far)
    const l = io(q / 0.12); this.lights(q > 0.93 ? 0 : 0.02 + 90 * l * (1 - io((q - 0.72) / 0.2)), 6 * l + 0.6, 0.8)
    this.cone.visible = q > 0.6; (this.cone.material as THREE.MeshBasicMaterial).opacity = 0.8 * io((q - 0.66) / 0.3)
    // straight above him, close enough that there is nothing but wood around
    const near = this.tall() ? 7.5 : 7.4, w = this.above(this.sy, x, y), up = io5(q / HALF), away = io5((q - HALF) / (1 - HALF))
    const tz = near * (w.z / near) ** away, px = (2 * tz * Math.tan(rad(this.fov()) / 2)) / this.H // his place on the screen slides to the lane, whatever the height
    const tx = x + (this.W / 2 - this.lane) * px * away, ty = y - (0.5 - this.sy) * this.H * px * away - 0.25 * (1 - away)
    const A = out ? R : this.homeView(R.from)
    this.eye.set(lerp(A.eye.x, tx, up), lerp(A.eye.y, ty - 0.02, up), lerp(A.eye.z, tz, up)); this.look.set(lerp(A.look.x, tx, up), lerp(A.look.y, ty, up), lerp(A.look.z, 0, up))
    this.shift = A.shift * (1 - up); this.up = A.up; this.zoom = lerp(A.zoom, 1, up); this.wide = 0
    const M = A.mood, D: Mood = { el: 52, sun: 3.6, amb: 0.5, tint: 0 }; this.mood = { el: lerp(M.el, D.el, up), sun: lerp(M.sun, D.sun, up), amb: lerp(M.amb, D.amb, up), tint: 0 }; this.sky(this.mood); this.fill.intensity = 0; this.dirty ||= q < 0.45
    this.sun.shadow.intensity = 1 - io((q - 0.12) / 0.3); if (this.title) (this.title.material as THREE.Material).opacity = 1 - io(up * 7)
    this.rolled = y
    if (R.t >= 1) { this.trip = null; if (out) { this.runway.visible = false; this.narrow(true) } else { this.pos = this.want = R.from; this.vel = 0; this.dirty = true; this.cone.visible = false; this.sun.shadow.intensity = 1 } R.done() }
  }
  private homeView(p: number) { const V = STOPS[ORDER[p]], v = (this.tall() && V.tall) || V; return { eye: new THREE.Vector3(...v.from), look: new THREE.Vector3(...v.at), shift: V.shift, up: V.tall?.lift ?? Math.abs(V.shift), zoom: this.tall() ? 1 : V.zoom ?? 1, mood: V.mood } }
  /* he keeps you company down the page */
  private along(dt: number) {
    const before = this.sy; this.rider(dt)
    const u = 1.85 / this.carPx, y = 0, w = this.above(this.sy, 0, y)
    this.rolled -= (this.seen + (this.sy - before) * this.H) * u; this.seen = 0
    this.drive(0, y, Math.max(-0.12, Math.min(0.12, -this.syV * 0.05)), 0, -this.rolled); this.lights(0, 5, 0.7)
    this.cone.visible = true; (this.cone.material as THREE.MeshBasicMaterial).opacity = 0.8
    this.eye.set(w.x, w.y - 0.02, w.z); this.look.set(w.x, w.y, 0); this.shift = 0; this.zoom = 1; this.wide = 0
    this.sky({ el: 52, sun: 3.6, amb: 0.5, tint: 0 }, 1, 52); this.fill.intensity = 0
  }

  private swim(t: number) {
    const e = new THREE.Euler(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), g = this.gaze
    this.fish.forEach((f, i) => { f.o.position.set(f.p.x + 0.16 * Math.sin(t * 0.7 + i * 1.9), f.p.y + 0.05 * Math.sin(t * 1.3 + i), f.p.z + 0.12 * g); f.o.quaternion.setFromAxisAngle(Y, f.turn * g).multiply(f.q).multiply(q.setFromEuler(e.set(0, 0.13 * Math.sin(t * 6 + i * 2), 0))) })
  }

  /* redraw only the shadows that changed */
  private shade() {
    this.sun.shadow.autoUpdate = this.beam.shadow.autoUpdate = false
    this.sun.shadow.needsUpdate = this.sun.visible; this.beam.shadow.needsUpdate = this.beam.visible
  }

  private frameLoop = (now: number) => {
    this.raf = requestAnimationFrame(this.frameLoop)
    // parked beside the page: nothing to redraw
    if (this.place === 'work' && !this.trip && this.idle > 100) { this.last = now; return }
    // an even step: a steady 72 looks smoother than a rate that jumps about
    const raw = now - this.last; if (raw < (this.every - 0.5) * this.beat) return
    this.idle++; this.last = now
    if (this.hidden || this.phase === 'wait') return
    this.keepUp(raw)
    const dt = Math.min(0.05, raw / 1000), sun = this.sun.visible, dark = this.phase === 'opening' && this.t < HALT + 0.1
    if (this.trip) this.travel(Math.min(0.12, raw / 1000)); else if (this.place === 'work') this.along(dt); else if (this.phase === 'opening') { this.t = this.ready ? this.t + dt * this.rate : Math.min(HOLD, this.t + dt * this.rate); this.pose(this.t); this.dirty ||= this.sun.visible; if (this.t >= OPEN_END) this.finish() } else this.live(dt)
    if (this.full) this.swim(now / 1000)
    if (this.dim < 1) { this.dim = Math.min(1, this.dim + dt * 3); this.gl.toneMappingExposure = this.dim }
    this.lens(); if (this.full) this.thumb(dt)
    const turning = this.night > 0 && this.night < 1
    this.sun.shadow.autoUpdate = this.beam.shadow.autoUpdate = false
    if (this.sun.visible && (this.dirty || turning || !sun)) { this.sun.shadow.needsUpdate = true; this.dirty = false }
    if (this.beam.visible && (dark || turning || !!this.trip)) this.beam.shadow.needsUpdate = true
    // small chores wait for a moment when nothing moves
    if (this.phase === 'live' && this.place === 'home' ? !this.trip && !this.fly && Math.abs(this.vel) < 0.002 && !Object.keys(this.acts).length : this.phase === 'opening' && this.t < 0.3) {
      const job = this.queue.shift(); if (job) job(); else if (this.names.length && this.names.join() !== this.said) this.print(this.names)
    }
    this.gl.render(this.scene, this.cam)
    if (this.hover) this.label()
  }

  /* if this device cannot hold the step it was given, it gets a longer, still even one */
  private keepUp(raw: number) {
    const step = this.every * this.beat; this.late += ((raw > step * 1.4 && raw < 200 ? 1 : 0) - this.late) * 0.03
    if (this.late > 0.55 && this.hand() && this.gl.getPixelRatio() > 2) { this.gl.setPixelRatio(2); this.gl.setSize(this.strip || this.W, this.H, false); this.late = 0 } else if (this.late > 0.55 && step < 30) { this.every++; this.late = 0 }
  }
  private finish() { this.phase = 'live'; this.tumble(99); this.every = this.pace; this.late = 0; this.pos = this.want; this.vel = 0; this.dirty = true; this.onOpened?.() }

  /** start the opening, or go straight to the table */
  play(skip: boolean) { this.phase = 'opening'; this.t = skip ? OPEN_END : 0.25; this.last = performance.now(); if (!this.raf) this.raf = requestAnimationFrame(this.frameLoop); if (skip) { this.pose(OPEN_END); this.finish() } }
  /** run out the rest of the opening quickly */
  skip() { if (this.phase !== 'opening' || !this.ready || this.rate > PACE) return; if (this.t < 8) { this.t = 8; this.dim = 0 } this.rate = 2 }
  go(p: number) { this.want = p }
  /** straight to a stop, from wherever the camera is */
  /** drive to the page with all the work */
  toWork(swap: () => void, soon: () => void, done: () => void) { if (this.phase !== 'live') { this.pose(OPEN_END); this.finish() } this.down = 0; this.sy = this.spot(); this.syV = 0; this.onHover?.(null); this.hover = null; this.trip = { to: 'work', t: 0, eye: this.eye.clone(), look: this.look.clone(), shift: this.shift, up: this.up, zoom: this.zoom, mood: this.mood, swapped: false, from: 0, back: this.lay === TALL ? 0 : io((this.night - 0.12) / 0.88) * this.lay.way.night[this.lay.way.night.length - 1][0], start: [this.car.position.x, this.car.position.y, this.car.rotation.z], swap, soon, done }; this.night = 0; this.near = this.shown = -1; this.onAt?.(0, -1) }
  /** and home again, to any stop */
  toHome(p: number, swap: () => void, soon: () => void, done: () => void) { this.narrow(false); this.phase = 'live'; this.runway.visible = true; this.near = this.shown = -1; this.trip = { to: 'home', t: 0, eye: this.eye.clone(), look: this.look.clone(), shift: 0, up: 0, zoom: 1, mood: this.mood, swapped: false, from: p, back: 0, start: [], swap, soon, done } }
  /** the visitor came straight to that page */
  startWork() { if (this.phase !== 'live') { this.pose(OPEN_END); this.finish() } this.phase = 'live'; this.place = 'work'; this.sy = this.spot(); this.props(false); this.runway.visible = false; this.narrow(true); this.last = performance.now(); if (!this.raf) this.raf = requestAnimationFrame(this.frameLoop) }
  /** the lane he drives in: its middle and his width, in pixels */
  road(mid: number, width: number) { this.lane = mid; this.carPx = width; if (this.strip) this.narrow(true) }
  /** how far down that page we are, 0 to 1, and how many pixels it just moved */
  ride(down: number, moved: number) { this.down = cl(down); this.seen += moved; this.idle = 0 }
  jump(p: number) { if (this.phase !== 'live' || this.trip || this.place === 'work') return; this.fly = { t: 0, eye: this.eye.clone(), look: this.look.clone(), shift: this.shift, up: this.up, zoom: this.zoom, mood: this.mood }; this.want = this.pos = p; this.vel = 0 }
  /** hold the phone on one page, or let it go round again (-1) */
  pick(i: number) { this.held = i; if (i >= 0) { this.turn(i); this.clock = 0 } }
  pause(on: boolean) { this.hidden = on; this.last = performance.now() }

  private ray = new THREE.Raycaster()
  point(x: number, y: number): { id: StopId; i?: number } | null {
    if (this.phase !== 'live' || this.trip || this.place === 'work') return null
    this.ray.setFromCamera(new THREE.Vector2((x / this.W) * 2 - 1, 1 - (y / this.H) * 2), this.cam)
    const h = this.ray.intersectObjects(this.hits.map((q) => q.box))[0], f = h && this.hits.find((q) => q.box === h.object)
    return f ? { id: f.id, i: f.i } : null
  }
  over(h: { id: StopId; i?: number } | null) { const same = h?.id === this.hover?.id && h?.i === this.hover?.i; this.hover = h; if (!h) this.onHover?.(null); else if (!same) this.label() }
  private label() {
    const h = this.hover!, b = this.hits.find((q) => q.id === h.id && q.i === h.i)!.box, g = b.geometry as THREE.BoxGeometry
    const p = b.position.clone(); p.z += g.parameters.depth / 2 + 0.12; this.root.localToWorld(p); p.project(this.cam)
    this.onHover?.({ ...h, x: ((p.x + 1) / 2) * this.W, y: ((1 - p.y) / 2) * this.H })
  }
  /** where a thing is on the screen, in pixels: the picture of its site starts from here */
  spotOf(id: StopId) {
    const b = this.hits.find((q) => q.id === id)?.box; if (!b) return null
    const s = (b.geometry as THREE.BoxGeometry).parameters, f = (dx: number) => { const p = b.position.clone(); p.x += dx; this.root.localToWorld(p); p.project(this.cam); return [((p.x + 1) / 2) * this.W, ((1 - p.y) / 2) * this.H] }
    const c = f(0), w = Math.max(90, Math.min(this.W * 0.6, Math.abs(f(s.width / 2)[0] - f(-s.width / 2)[0]) * 0.86)); return { x: c[0] - w / 2, y: c[1] - w / 3.2, w }
  }
  /** for tests: draw one exact moment */
  still(t: number) { this.phase = 'wait'; this.pose(t); this.shade(); this.swim(t); this.thumb(0); this.lens(); this.gl.render(this.scene, this.cam) }
  dispose() { this.gone = true; for (const f of this.stop) f(); cancelAnimationFrame(this.raf); this.gl.dispose(); this.gl.forceContextLoss() }
}
