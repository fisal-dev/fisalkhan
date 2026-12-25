import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import ROADS from './route.json'
import { ORDER, type StopId } from './stops'

/* The table, live. Units and axes match the Blender scene it was modelled in: x right, y away from you, z up, 1 unit = 10 cm.
   `root` turns that into three's y-up world, so every number below can be read straight off the Blender file. */

type V3 = [number, number, number]
const ROUTE = ROADS.ride, TURN = ROADS.night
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
  home: { from: [0, -20.3, 8.5], at: [0, 0.1, 1.25], shift: 0, tall: { from: [1.1, -17.9, 11.7], at: [1.1, 0.9, 1.85] }, mood: DAY },
  // from here on it is one slow walk along the table, left to right
  tyre: { from: [-3.75, -5.68, 2.6], at: [-4.35, 1.9, 1.08], shift: 1, tall: { from: [-3.75, -8.28, 3.5], at: [-4.35, 1.9, 1.0] }, mood: { ...DAY, el: 36 } },
  coins: { from: [-2.5, -5.9, 2.9], at: [-1.46, -1.1, 0.15], shift: 1, tall: { from: [-2.4, -7.6, 4.0], at: [-1.46, -1.1, 0.1] }, mood: { ...DAY, el: 35 } },
  phone: { from: [-1.0, -4.3, 2.6], at: [-1.45, 2.75, 1.36], shift: 1, tall: { from: [-0.9, -7.2, 3.4], at: [-1.45, 2.75, 1.3] }, mood: { ...DAY, el: 34 } },
  tank: { from: [2.4, -5.6, 3.0], at: [2.4, 3.05, 0.95], shift: 1, tall: { from: [3.3, -10.6, 5.0], at: [2.35, 3.05, 0.95] }, mood: { ...DAY, el: 33 } },
  frame: { from: [3.3, -4.6, 3.5], at: [2.75, 7.7, 3.3], shift: 1, zoom: 0.76, tall: { from: [2.9, -1.6, 4.9], at: [2.5, 7.7, 1.35] }, mood: { ...DAY, el: 32 } },
  car: { from: [4.7, -9.0, 2.7], at: [1.5, -1.55, 0.5], shift: 1, tall: { from: [5.2, -12.4, 4.8], at: [1.45, -1.55, 0.45] }, mood: { el: 30, sun: 4.6, amb: 0.42, tint: 0.25 } },
  printer: { from: [4.7, -10.6, 3.2], at: [5.55, -2.4, 1.42], shift: 1, tall: { from: [4.4, -13.6, 4.6], at: [5.55, -2.4, 1.42] }, mood: { el: 26, sun: 4.5, amb: 0.38, tint: 0.5 } },
  night: { from: [4.4, -11.4, 3.3], at: [5.2, -2.4, 1.5], shift: 0.9, tall: { from: [4.0, -13.6, 4.4], at: [5.0, -2.4, 1.35], lift: -1.5 }, mood: { el: 9, sun: 0, amb: 0.17, tint: 2 } },
}

/** the client pages on the phone, as tall strips three screens long */
const PAGES = ['gowtham', 'pride', 'menovidhya', 'adx']

const OPEN_END = 10.2
/* when things happen in the opening, in seconds */
const GO = 1.9, HALT = 7.7, OUT = 7.3

const END = [0, ROUTE[ROUTE.length - 1][0], ...ROUTE[ROUTE.length - 1].slice(1)] // [ , length, x, y, heading, turn]
/** the car's place after s units of road: x, y, heading, how hard it turns */
const at = (s: number, col: number, R = ROUTE) => {
  let a = 0, b = R.length - 1
  if (s <= 0) return R[0][col]
  if (s >= R[b][0]) return R[b][col]
  while (b - a > 1) { const m = (a + b) >> 1; if (R[m][0] <= s) a = m; else b = m }
  return lerp(R[a][col], R[b][col], (s - R[a][0]) / (R[b][0] - R[a][0]))
}
/** how far he has driven by time t: pull away, cruise, brake */
const UP = 1.9, DOWN = 1.8, CRUISE = END[1] / (HALT - GO - (UP + DOWN) / 2)
const ramp = (x: number) => { x = cl(x); return x * x * x - (x * x * x * x) / 2 }
const driven = (t: number) => { const u = t - GO; return CRUISE * (UP * ramp(u / UP) + Math.max(0, Math.min(HALT - GO - DOWN, u) - UP) + DOWN * (0.5 - ramp(cl((HALT - GO - u) / DOWN)))) }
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
  const H = (tall && STOPS.home.tall) || STOPS.home, k = tall ? 1 : 0
  return flight([GO - 0.4, 4.75, 5.6, 6.5, 7.65, OPEN_END], [
    [0.41, -7.0 - 2.2 * k, 0.8 + 0.5 * k, 0.41, -0.8, 0.55],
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
  private fish: { o: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion }[] = []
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
  private trip: { to: 'home' | 'work'; t: number; eye: THREE.Vector3; look: THREE.Vector3; shift: number; up: number; zoom: number; mood: Mood; swapped: boolean; from: number; back: number; done: () => void; swap: () => void } | null = null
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
  private rate = 1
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
  private tick = 0
  private took = 12
  private calm = 0
  private ratio = 1
  private base = 1
  private still0 = 0
  private tired = false
  private pos0 = -1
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
  /** nearest stop, and the one whose card is up (-1 while travelling) */
  onAt: ((near: number, shown: number) => void) | null = null
  onHover: ((h: { id: StopId; i?: number; x: number; y: number } | null) => void) | null = null

  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const small = innerWidth < 700
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
    this.base = this.ratio = Math.min(Math.max(devicePixelRatio, small ? 1 : 1.35), 2); this.gl.setPixelRatio(this.ratio)
    this.gl.toneMapping = THREE.NeutralToneMapping
    this.gl.shadowMap.enabled = true
    this.gl.shadowMap.type = THREE.PCFShadowMap
    this.gl.setClearColor(0x000000, 1)
    this.root.rotation.x = -Math.PI / 2
    this.scene.add(this.root, this.amb)
    this.root.add(this.fill, this.sun, this.sun.target, this.beam, this.beam.target)
    this.sun.castShadow = true
    this.sun.target.position.set(0, 1, 0)
    const s = this.sun.shadow; s.mapSize.set(small ? 2048 : 3584, small ? 2048 : 3584); s.radius = 4.5; s.bias = -0.0006; s.normalBias = 0.03
    Object.assign(s.camera, { left: -14, right: 14, top: 13, bottom: -11, near: 2, far: 62 })
    this.beam.castShadow = true
    const b = this.beam.shadow; b.mapSize.set(1024, 1024); b.radius = 3; b.bias = -0.002; b.camera.near = 0.25; b.camera.far = 30
    this.room()
  }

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

  async load(progress: (n: number) => void) {
    const man = new THREE.LoadingManager(); man.onProgress = (_, a, b) => progress(a / b)
    const gltf = new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder), tex = new THREE.TextureLoader(man)
    const pic = async (src: string, srgb = true) => { const t = await tex.loadAsync(src); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t }
    const G = async (n: string) => { const g = new THREE.Group(); const m = (await gltf.loadAsync(A + n + '.glb')).scene; m.rotation.x = Math.PI / 2; g.add(m); return g }
    const fonts = Promise.all([document.fonts.load('80px Gloock'), document.fonts.load('600 20px Hanken')]).catch(() => {}).then(() => { this.fonts = true })
    const [wood, aoT, aoW, aoC, car, tyre, tank, fish, printer, gold, silver, wonk, strip] = await Promise.all([
      pic(A + 'wood-hd.webp'), pic(A + 'ao-table.webp', false), pic(A + 'ao-wall.webp', false), pic(A + 'ao-car.webp', false),
      G('car'), G('tyre'), G('tank'), G('fish'), G('printer'), G('coin-gold'), G('coin-silver'), pic('/assets/work/wonkproof.webp'), pic(A + `phone-${PAGES[0]}.webp`),
    ])
    await fonts
    this.table(wood, aoT, aoW)
    this.placeCar(car, aoC)
    this.dress(tyre, { rubber: ['#141518', 0.62, 0], letter: ['#ffffff', 0.6, 0], alloy: ['#dfe2e5', 0.24, 1], yel: ['#d99a2b', 0.5, 0], dark: ['#141518', 0.6, 0], dksteel: ['#5c6066', 0.3, 1] })
    tyre.matrixAutoUpdate = false
    tyre.matrix.makeTranslation(-4.35, 1.9, 1.15).multiply(new THREE.Matrix4().makeRotationZ(rad(24))).multiply(new THREE.Matrix4().makeRotationX(rad(-95))).multiply(new THREE.Matrix4().makeRotationZ(Math.PI))
    this.placeTank(tank, fish)
    this.dress(printer, { pbody: ['#1b1d21', 0.38, 0], pslot: ['#07080a', 0.6, 0], pgreen: ['#28d070', 0.3, 0], yel: ['#d99a2b', 0.5, 0] })
    printer.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m?.name === 'pgreen') { m.emissive.set('#28d070'); m.emissiveIntensity = 3 } })
    printer.updateMatrixWorld(true); const old: THREE.Mesh[] = []; printer.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).name === 'pbody') old.push(m) })
    for (const m of old) { const b = new THREE.Box3().setFromObject(m), q = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), n = new THREE.Mesh(new RoundedBoxGeometry(q.x, q.y, q.z, 8, Math.min(q.x, q.y, q.z) * 0.17), m.material); n.position.copy(c); n.castShadow = n.receiveShadow = true; printer.add(n); m.visible = false }
    printer.position.set(5.6, -2.35, 0.012); printer.rotation.z = rad(-16)
    this.makeReceipt(printer)
    this.coins(gold, silver)
    this.root.add(tyre, tank, printer)
    this.phone(strip)
    this.hang(wonk, wood)
    this.window()
    const hit = (id: StopId, at: V3, size: V3, i?: number) => { const b = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ visible: false })); b.position.set(...at); this.root.add(b); this.hits.push({ id, box: b, i }) }
    hit('car', [END[2], END[3], 0.5], [2.4, 3.1, 1.1]); hit('tyre', [-4.35, 1.9, 1.15], [2.3, 1.3, 2.3]); hit('tank', [2.35, 3.05, 1.15], [3.4, 1.9, 2.3])
    hit('frame', [2.75, WALL - 0.1, 3.35], [3.5, 0.3, 2.4]); hit('coins', [-1.46, -1.13, 0.2], [1.5, 1.1, 0.5]); hit('printer', [5.6, -2.35, 1.3], [1.6, 1.6, 2.8]); hit('phone', [-1.45, 2.75, 1.35], [1.3, 0.9, 2.5])
    this.gl.shadowMap.needsUpdate = true
    this.size()
    // compile everything now, so the first turn of the car does not stutter
// and draw it once from the car, the edge and the front, so nothing is sent to the graphics card mid-ride
    this.pose(4.6); this.lens(); await this.gl.compileAsync(this.scene, this.cam)
    this.runway.visible = this.cone.visible = true; this.gl.render(this.scene, this.cam); this.runway.visible = this.cone.visible = false
    for (const t of [2.4, 4.7, 5.9, 7.8, 9, OPEN_END]) { this.beam.shadow.needsUpdate = this.sun.shadow.needsUpdate = true; this.pose(t); this.lens(); this.gl.render(this.scene, this.cam); await new Promise((r) => setTimeout(r)) }
  }

  private mat(c: string, rough: number, metal = 0, more: THREE.MeshStandardMaterialParameters = {}) { return new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, envMapIntensity: 1, ...more }) }

  private dress(g: THREE.Object3D, set: Record<string, [string, number, number]>, cast = true) {
    const made: Record<string, THREE.MeshStandardMaterial> = {}
    g.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh) return
      const n = (m.material as THREE.Material).name, s = set[n]
      if (s) { made[n] ??= Object.assign(this.mat(s[0], s[1], s[2]), { name: n }); m.material = made[n] }
      m.castShadow = cast; m.receiveShadow = true
    })
  }

  private table(wood: THREE.Texture, aoT: THREE.Texture, aoW: THREE.Texture) {
    const top = this.mat('#ffffff', 0.46, 0, { map: wood, aoMap: aoT, envMapIntensity: 0.55, bumpMap: wood, bumpScale: 1.1 })
    const board = (inset: number) => { const w = BW - inset, a = FRONT + inset, b = YW - inset, q = 0.62 - inset, o = new THREE.Shape(); o.moveTo(-w + q, a); o.lineTo(w - q, a); o.absarc(w - q, a + q, q, -Math.PI / 2, 0, false); o.lineTo(w, b - q); o.absarc(w - q, b - q, q, 0, Math.PI / 2, false); o.lineTo(-w + q, b); o.absarc(-w + q, b - q, q, Math.PI / 2, Math.PI, false); o.lineTo(-w, a + q); o.absarc(-w + q, a + q, q, Math.PI, Math.PI * 1.5, false); return o }
    const wrap = (g: THREE.BufferGeometry, flat: boolean) => { const a = g.attributes.position, u = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); u.setXY(i, (x + BW + (flat ? 0 : (y - FRONT) * 0.6)) / (2 * BW), flat ? (y - FRONT) / BL : 0.42 + z * 0.1) } return g }
    const slab = new THREE.Mesh(wrap(new THREE.ShapeGeometry(board(0.07), 20), true), top); slab.receiveShadow = true
    const grain = (rx: number, ry: number, turn: boolean) => { const t = wood.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (turn) t.rotation = Math.PI / 2; t.needsUpdate = true; return this.mat('#ffffff', 0.5, 0, { map: t, envMapIntensity: 0.5 }) }
    const edge = grain(1, 0.05, false), post = grain(0.62, 0.06, true)
    const side0 = this.mat('#ffffff', 0.46, 0, { map: (() => { const t = wood.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t })(), envMapIntensity: 0.5 })
    const body = new THREE.Mesh(wrap(new THREE.ExtrudeGeometry(board(0.07), { depth: BT - 0.14, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 20 }), false), side0); body.position.z = -BT + 0.07 - 0.003
    const parts: THREE.Mesh[] = [body]
    const apron = new THREE.Mesh(new THREE.BoxGeometry(2 * BW - 1.6, 0.16, 0.62), edge); apron.position.set(0, FRONT + 0.75, -BT - 0.31); parts.push(apron)
    for (const sx of [-1, 1]) for (const y of [YW - 0.9, FRONT + 0.75]) {
      const l = new THREE.CylinderGeometry(0.27, 0.16, 7, 28, 1); l.rotateX(Math.PI / 2)
      const m = new THREE.Mesh(l, post); m.position.set(sx * (BW - 0.6), y, -BT - 3.5); parts.push(m)
    }
    parts.forEach((p) => { p.castShadow = p.receiveShadow = true })
    // the wall: soft shade from the table baked in, everything else is live
    const wg = new THREE.PlaneGeometry(90, 40), uv = wg.attributes.uv as THREE.BufferAttribute, wp = wg.attributes.position
    const zc = -7.4 + 20
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (wp.getX(i) + 14) / 28, (wp.getY(i) + zc + 7.4) / 17.4)
    const wall = new THREE.Mesh(wg, this.mat('#d3cec5', 0.9, 0, { aoMap: aoW, envMapIntensity: 0.25 })); wall.rotation.x = Math.PI / 2; wall.position.set(0, WALL, zc); wall.receiveShadow = true
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), this.mat('#b9b2a6', 0.9, 0, { envMapIntensity: 0.2 })); floor.position.set(0, WALL - 30, -7.4); floor.receiveShadow = true
    // the rest of the room, only ever seen from the car
    const side = this.mat('#d3cec5', 0.9, 0, { envMapIntensity: 0.25, side: THREE.DoubleSide })
    for (const x of [-26, 26]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), side); w.rotation.set(Math.PI / 2, Math.PI / 2, 0); w.position.set(x, WALL - 30, zc); this.root.add(w) }
    const far = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), side); far.rotation.x = Math.PI / 2; far.position.set(0, -36, zc); this.root.add(far)
    // the long table for all the work: the same wood carried on, seen only from straight above
    const run = this.mat('#ffffff', 0.44, 0, { map: (() => { const t = wood.clone(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.needsUpdate = true; return t })(), envMapIntensity: 0.55, transparent: true })
    const rg = new THREE.PlaneGeometry(130, 130), rp = rg.attributes.position, ru = rg.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < rp.count; i++) ru.setXY(i, (rp.getX(i) + BW) / (2 * BW), (rp.getY(i) - FRONT) / BL)
    this.runway = new THREE.Mesh(rg, run); this.runway.receiveShadow = true; this.runway.visible = false; this.root.add(this.runway)
    this.root.add(slab, ...parts, wall, floor)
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
      const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, depthTest: false })); g.renderOrder = 9; g.position.set(sx * 0.6, -1.36, 0.42); this.car.add(g); this.glow.push(g)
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
      if (/^fish\d$/.test(o.name)) this.fish.push({ o, p: o.position.clone(), q: o.quaternion.clone() })
      const m = o as THREE.Mesh; if (!m.isMesh) return
      m.castShadow = true
      const n = (m.material as THREE.Material).name
      m.material = n === 'fishskin' ? skin : this.mat(n === 'eyeb' ? '#050505' : '#e9e2cf', 0.1)
    })
    for (const x of [-1, 1]) for (const y of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 2.14), this.mat('#17181b', 0.4)); e.position.set(x * 1.64, y * 0.868, 1.15); e.castShadow = true; tank.add(e) }
    tank.add(fish); tank.position.set(2.35, 3.05, 0.012); tank.rotation.z = rad(-4)
  }

  private coins(gold: THREE.Group, silver: THREE.Group) {
    const set: Record<string, [string, number, number]> = { gold: ['#d99a2b', 0.26, 1], silver: ['#d7dade', 0.25, 1], coinink: ['#141518', 0.4, 0] }
    this.dress(gold, set); this.dress(silver, set)
    const put = (g: THREE.Group, x: number, y: number, z: number, r: number, s = 1) => { const c = g.clone(); c.position.set(-1.46 + (x - 3.6) * 0.78, -1.13 + (y + 2.9) * 0.78, z * 0.78); c.rotation.z = r; c.scale.setScalar(0.78 * s); this.root.add(c) }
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
    g.add(lean); g.position.set(-1.45, 2.75, 0.006); g.rotation.z = rad(5); this.root.add(g)
    this.strips = PAGES.map(() => null); this.strips[0] = this.dressStrip(first); this.put(0, 0)
  }
  private dressStrip(t: THREE.Texture) { t.repeat.set(1, 1 / 3); t.anisotropy = 16; return t }
  private put(slot: number, i: number) { const m = this.screen[slot].material as THREE.MeshBasicMaterial; m.map = this.strips[i]; m.needsUpdate = true }
  /* the other pages arrive once the table is up */
  private async rest() {
    const tex = new THREE.TextureLoader()
    for (let i = 1; i < PAGES.length; i++) try { const t = await tex.loadAsync(A + `phone-${PAGES[i]}.webp`); if (this.gone) return; t.colorSpace = THREE.SRGBColorSpace; this.strips[i] = this.dressStrip(t); this.gl.initTexture(t) } catch { /* that page is skipped */ }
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
    this.frame.add(inner); this.frame.position.set(2.75, WALL - 0.04, 3.35); this.root.add(this.frame)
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
    const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1560
    this.receiptTex = new THREE.CanvasTexture(cv); this.receiptTex.colorSpace = THREE.SRGBColorSpace; this.receiptTex.anisotropy = 8
    let ang = rad(93), y = -0.33, z = 0.9; const ds = (1560 / 720) / 80; this.rows.push([y, z])
    for (let k = 0; k < 80; k++) { ang -= rad(k < 30 ? 0.05 : k < 62 ? 0.75 : 2.6); y += Math.cos(ang) * ds; z += Math.sin(ang) * ds; this.rows.push([y, z]) }
    const g = new THREE.PlaneGeometry(1, 1, 6, 80)
    this.receipt = new THREE.Mesh(g, this.mat('#ffffff', 0.75, 0, { map: this.receiptTex, side: THREE.DoubleSide, envMapIntensity: 0.3 })); this.receipt.castShadow = this.receipt.receiveShadow = true; this.receipt.frustumCulled = false
    printer.add(this.receipt); this.print([]); this.feed(1)
  }

  /** what the receipt says: the projects this visitor opened */
  print(names: string[]) {
    const cv = this.receiptTex.image as HTMLCanvasElement, c = cv.getContext('2d')!, W = 720, H = 1560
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
    const tall = this.tall(), lines = tall ? ['I built', 'everything', 'on this table.'] : ['I built everything', 'on this table.']
    const cv = document.createElement('canvas'), c = cv.getContext('2d')!, F = 200, lh = tall ? 1.02 : 1.05
    c.font = `${F}px Gloock`; const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 20, h = F * (lh * lines.length + 0.25)
    cv.width = Math.ceil(w); cv.height = Math.ceil(h); c.font = `${F}px Gloock`; c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'
    lines.forEach((l, i) => c.fillText(l, 4, F * (0.82 + lh * i)))
    const px = tall ? Math.min(this.W * 0.138, this.H * (this.H < 640 ? 0.058 : 0.068)) : Math.min(this.W * 0.0556, this.H * (this.H < 560 ? 0.074 : 0.087)), left = Math.max(20, Math.min(72, this.W * 0.05)), top = Math.max(tall || this.H < 560 ? 76 : 102, this.H * (tall ? 0.1 : 0.128))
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
  private fov() { const r = this.W / this.H; if (this.tall()) return 34.5; return Math.max(26.9, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(rad(20.95)) / r))) }

  size() {
    this.W = innerWidth; this.H = this.canvas.clientHeight || innerHeight
    this.gl.setSize(this.W, this.H, false); this.cam.aspect = this.W / this.H; this.cam.fov = this.fov(); this.cam.updateProjectionMatrix()
    // a phone has no room beside the headline, so the frame hangs below it
    this.narrow(this.place === 'work' && !this.trip)
    const T = this.tall(); this.frame.position.set(T ? 2.5 + Math.max(0, this.W / this.H - 0.5) * 3 : 2.75, WALL - 0.04, T ? 1.3 : 3.35); this.frame.scale.setScalar(T ? 0.55 : 1)
    const h = this.hits.find((q) => q.id === 'frame'); if (h) h.box.position.copy(this.frame.position)
    this.headline()
  }

  /* beside the work only his lane is drawn, so a phone has almost nothing to do */
  private narrow(on: boolean) {
    this.strip = on ? Math.min(this.W, Math.ceil(this.lane + this.carPx * 1.25)) : 0; this.canvas.style.width = on ? `${this.strip}px` : ''
    this.gl.setSize(this.strip || this.W, this.H, false); if (on) this.gl.setClearAlpha(0); this.idle = 0
  }

  private sky(m: Mood, on = 1) {
    const d = rad(m.el), s = this.sun
    s.position.set(-0.8 * Math.cos(d) * 30, 1 - 0.6 * Math.cos(d) * 30, Math.sin(d) * 30); s.intensity = m.sun * on
    const L: [number, string][] = [[9, '#ff9257'], [15, '#ff9c5c'], [23, '#ffbf85'], [33, '#ffefdc']], K: [number, string][] = [[9, '#4a6cc4'], [15, '#8f93c0'], [23, '#c3c4d8'], [33, '#e9e6e2']]
    const ramp = (R: [number, string][], c: THREE.Color) => { let i = 0; while (i < R.length - 2 && m.el > R[i + 1][0]) i++; const f = cl((m.el - R[i][0]) / (R[i + 1][0] - R[i][0])); c.set(R[i][1]).lerp(new THREE.Color(R[i + 1][1]), f) }
    ramp(L, s.color); ramp(K, this.amb.color)
    this.amb.intensity = m.amb * Math.PI
    this.scene.environmentIntensity = Math.min(0.12, m.amb * 0.8) + Math.max(0, m.amb - 0.15) * 1.7
    s.visible = s.intensity > 0.01
  }

  private lights(power: number, lamp: number, brake: number) {
    // never switched off outright: a change in the number of lights rebuilds every material and the picture hitches
    this.beam.intensity = power; this.beam.shadow.autoUpdate = power > 0.5
    for (const m of this.lamps) m.emissiveIntensity = lamp
    for (const m of this.brakes) m.emissiveIntensity = brake
    const p = new THREE.Vector3(0, -1.42, 0.42).applyMatrix4(this.car.matrix), q = new THREE.Vector3(0, -8, 0.05).applyMatrix4(this.car.matrix)
    this.beam.position.copy(p); this.beam.target.position.copy(q)
    // glare only when the lamps look at you
    const f = new THREE.Vector3(0, -1, 0).transformDirection(this.car.matrixWorld), e = this.cam.position.clone().sub(this.car.getWorldPosition(new THREE.Vector3())).normalize(), g = Math.max(0, f.dot(e))
    for (const s of this.glow) { s.material.opacity = cl(lamp / 14) * g ** 3; s.scale.setScalar(0.5 + 1.5 * g ** 4); s.visible = s.material.opacity > 0.01 }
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
    const tall = this.tall(), on = io((t - 0.35) / 1.25)
    const s = driven(t), h = 0.03, v = (driven(t + h) - driven(t - h)) / (2 * h), ac = (driven(t + 2 * h) - 2 * s + driven(t - 2 * h)) / (4 * h * h), k = at(s, 5 - 1)
    const x = at(s, 1), y = at(s, 2)
    this.drive(x, y, at(s, 3), k, s, Math.max(-0.03, Math.min(0.03, ac * 0.0016)), Math.max(-0.05, Math.min(0.05, -k * v * v * 0.0022)))
    if (this.film?.tall !== tall) this.film = { tall, at: shot(tall) }
    const f = this.film.at; this.eye.set(f(t, 0), f(t, 1), f(t, 2)); this.look.set(f(t, 3), f(t, 4), f(t, 5))
    this.shift = 0; this.zoom = 1; this.wide = 1 - io((t - OUT) / (OPEN_END - OUT))
    const up = io((t - 8.15) / 1.95), off = 1 - io((t - 9.1) / 0.7)
    this.sky({ el: 9 + 24 * up, sun: 4.7 * io((t - 8.05) / 1) * (0.55 + 0.45 * up), amb: 0.001 + 0.1 * io((t - 0.9) / 2.2) + 0.38 * up, tint: 0 })
    // a little shine from the dark window, so his paint and the coins still read
    this.scene.environmentIntensity = Math.max(this.scene.environmentIntensity, 0.15 * io((s - 0.4) / 2.5) * (1 - up))
    this.lights(230 * io((s - 0.5) / 1.6) * on * off, (14 * off + 1) * on, (0.7 + 1.5 * cl(-ac / 3)) * on * (1 - io((t - 9.3) / 0.6)))
    // behind the fish tank the lamps light up the water
    this.fill.intensity = 15 * io((s - 7.6) / 1.6) * (1 - io((s - 10.6) / 1.6)); this.fill.position.set(2.35, 3.05, 1.55)
    this.lit = io((t - 8.3) / 0.9) // the phone sleeps until the sun is up
    const d = t - 8.95; this.frame.rotation.y = rad(d < 0 ? -7 : -7 * Math.exp(-d * 5.5) * Math.cos(d * 9))
    const g = cl((t - 8.8) / 1.3) * 13; this.feed(0.12 + 0.88 * (Math.floor(g) + io((g - Math.floor(g)) * 1.6)) / 13)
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
    const nx = this.pos > ORDER.length - 1.62 && !(this.fly && this.fly.t < 0.35) ? 1 : 0; this.night = cl(this.night + (nx ? dt : -dt * 1.5) / 2.2)
    if (this.night > 0) {
      // after dark he turns round and lights up your receipt
      const n = this.night, d = io((n - 0.12) / 0.88) * TURN[TURN.length - 1][0]
      this.drive(at(d, 1, TURN), at(d, 2, TURN), at(d, 3, TURN), at(d, 4, TURN), END[1] + d)
      const l = io(n / 0.18); this.lights(120 * l, 14 * l, n > 0.75 ? 1.6 : 0.8)
      const y = io((n - 0.6) / 0.4); this.beam.target.position.lerp(new THREE.Vector3(5.45, -2.45, 1.95), y); this.beam.position.z = lerp(this.beam.position.z, 1, y)
    } else { this.drive(END[2], END[3], END[4], -0.12, END[1]); this.lights(0, 1, 0) }
    this.lit = 1; this.frame.rotation.y *= Math.exp(-dt * 6); this.feed(1)
    // the painted words belong to the first view; close up they would only be cut-off letters
    if (this.title) { const t = this.title.material as THREE.MeshStandardMaterial; t.opacity = 1 - io((this.eye.distanceTo(new THREE.Vector3(...V[0].from)) - 0.25) / 2.2); this.title.visible = t.opacity > 0.01 }
  }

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
  private props(on: boolean) { for (const o of this.root.children) if (o !== this.car && o !== this.runway && !(o as THREE.Light).isLight && o !== this.sun.target && o !== this.beam.target) o.visible = on }
  private spot() { const top = Math.max(0.24, (92 + this.carPx * 0.8) / this.H); return top + (Math.max(top, 0.8) - top) * this.down } // never under the logo
  private rider(dt: number) { const w = 6; for (let i = 0; i < 2; i++) { const h = dt / 2; this.syV += (w * w * (this.spot() - this.sy) - 2 * w * this.syV) * h; this.sy += this.syV * h } }

  /* home to the long table, and back: he drives, the camera goes up over him, the wood fills the view, and the pages change underneath */
  private travel(dt: number) {
    const R = this.trip!, HALF = 0.5; R.t = Math.min(1, R.t + dt / 1.65)
    const out = R.to === 'work', q = out ? R.t : 1 - R.t // q runs from the table (0) to the long table (1)
    const far = 7 * io((q - 0.44) / 0.56) * (out ? 1 : -1), x = END[2], y = END[3] - far // away from us going out, coming in from above going home
    const straight = io((q - 0.22) / 0.4), a0 = END[4] + Math.PI * 2
    if (!R.swapped && (out ? q >= HALF : q <= HALF)) { R.swapped = true; this.props(!out); if (out) this.runway.visible = true; else this.runway.visible = false }
    const wood = this.runway.material as THREE.MeshStandardMaterial
    if (out && R.t > 0.74 && this.place !== 'work') { this.place = 'work'; R.swap() }
    if (!out && R.t > 0.2 && this.place !== 'home') { this.place = 'home'; R.swap() }
    wood.opacity = out ? 1 - io((R.t - 0.76) / 0.22) : io(R.t / 0.17); this.gl.setClearAlpha(this.runway.visible && wood.opacity < 1 ? 0 : 1)
    const d = R.back * (1 - io(q / 0.4)) // if he had gone to light the receipt, he backs out first
    if (d > 0.01) this.drive(at(d, 1, TURN), at(d, 2, TURN), at(d, 3, TURN), at(d, 4, TURN), END[1] + d)
    else this.drive(x, y, a0 * (1 - straight), 0.35 * Math.sin(Math.PI * cl((q - 0.22) / 0.4)), END[1] + far)
    const l = io(q / 0.12); this.lights(90 * l * (1 - io((q - 0.72) / 0.2)), 6 * l + 0.6, 0.8)
    this.cone.visible = q > 0.6; (this.cone.material as THREE.MeshBasicMaterial).opacity = 0.8 * io((q - 0.66) / 0.3)
    // straight above him, close enough that there is nothing but wood around
    const near = this.tall() ? 7.5 : 7.4, w = this.above(this.sy, x, y), up = io5(q / HALF), away = io5((q - HALF) / (1 - HALF))
    const tz = near * (w.z / near) ** away, px = (2 * tz * Math.tan(rad(this.fov()) / 2)) / this.H // his place on the screen slides to the lane, whatever the height
    const tx = x + (this.W / 2 - this.lane) * px * away, ty = y - (0.5 - this.sy) * this.H * px * away - 0.25 * (1 - away)
    const A = out ? R : this.homeView(R.from)
    this.eye.set(lerp(A.eye.x, tx, up), lerp(A.eye.y, ty - 0.02, up), lerp(A.eye.z, tz, up)); this.look.set(lerp(A.look.x, tx, up), lerp(A.look.y, ty, up), lerp(A.look.z, 0, up))
    this.shift = A.shift * (1 - up); this.up = A.up; this.zoom = lerp(A.zoom, 1, up); this.wide = 0
    const M = A.mood, D: Mood = { el: 52, sun: 3.6, amb: 0.5, tint: 0 }; this.mood = { el: lerp(M.el, D.el, up), sun: lerp(M.sun, D.sun, up), amb: lerp(M.amb, D.amb, up), tint: 0 }; this.sky(this.mood); this.fill.intensity = 0
    this.sun.shadow.intensity = 1 - io((q - 0.12) / 0.3); if (this.title) (this.title.material as THREE.Material).opacity = 1 - io(up * 7)
    this.rolled = y
    if (R.t >= 1) { this.trip = null; if (out) { this.runway.visible = false; this.narrow(true) } else { this.pos = this.want = R.from; this.vel = 0; this.cone.visible = false; this.sun.shadow.intensity = 1 } R.done() }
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
    this.sky({ el: 52, sun: 3.6, amb: 0.5, tint: 0 }); this.fill.intensity = 0
  }

  private swim(t: number) {
    const e = new THREE.Euler(), q = new THREE.Quaternion()
    this.fish.forEach((f, i) => { f.o.position.set(f.p.x + 0.16 * Math.sin(t * 0.7 + i * 1.9), f.p.y + 0.05 * Math.sin(t * 1.3 + i), f.p.z); f.o.quaternion.copy(f.q).multiply(q.setFromEuler(e.set(0, 0.13 * Math.sin(t * 6 + i * 2), 0))) })
  }

  private frameLoop = (now: number) => {
    this.raf = requestAnimationFrame(this.frameLoop)
    // parked beside the page: nothing to redraw
    if (this.place === 'work' && !this.trip && this.idle > 100) { this.last = now; return }
    this.idle++
    // the sharp picture is drawn at half pace: only the fish and the phone are moving
    if (this.ratio > this.base + 0.05 && now - this.last < 26 && this.want === this.pos0 && !this.fly && !this.trip) return
    this.pos0 = this.want
    const raw = now - this.last, dt = Math.min(0.05, raw / 1000); this.last = now
    if (this.hidden || this.phase === 'wait') return
    if (this.trip) this.travel(Math.min(0.12, raw / 1000)); else if (this.place === 'work') this.along(dt); else if (this.phase === 'opening') { this.t += dt * this.rate; this.pose(this.t); if (this.t >= OPEN_END) this.finish() } else this.live(dt)
    this.swim(now / 1000)
    if (this.dim < 1) { this.dim = Math.min(1, this.dim + dt * 3); this.gl.toneMappingExposure = this.dim }
    this.lens(); this.thumb(dt)
    // shadows only every third frame while nothing but the fish is moving
    const moving = this.phase === 'opening' || !!this.fly || !!this.trip || Math.abs(this.vel) > 0.004 || (this.night > 0 && this.night < 1)
    this.sharpen(raw, now, moving)
    this.sun.shadow.autoUpdate = false; if (!(this.place === 'work' && !this.trip) && (this.phase === 'opening' || !!this.trip || (this.night > 0 && this.night < 1) || ++this.tick % 3 === 0)) this.sun.shadow.needsUpdate = true
    this.gl.render(this.scene, this.cam)
    if (this.hover) this.label()
  }

  /* extra sharp once the camera has settled; on a slow device a little less while it moves, never below the screen's own pixels */
  private sharpen(raw: number, now: number, moving: boolean) {
    this.took += (Math.min(100, raw) - this.took) * 0.04
    if (moving) { this.still0 = now; if (this.took > 24 && now > this.calm && this.base > Math.min(devicePixelRatio, 1.5)) { this.base = Math.max(Math.min(devicePixelRatio, 1.5), this.base - 0.2); this.calm = now + 2000; this.took = 14 } }
    if (this.ratio > this.base + 0.05 && this.took > 48) this.tired = true // tried it, too heavy here
    const rest = !this.tired && now - this.still0 > 320 && this.phase === 'live' && this.place === 'home', want = rest ? Math.max(this.base, Math.min(2, devicePixelRatio * 2)) : this.base
    if (Math.abs(want - this.ratio) > 0.01) { this.ratio = want; this.took = 14; this.gl.setPixelRatio(want); this.gl.setSize(this.W, this.H, false) }
  }
  private finish() { this.phase = 'live'; this.pos = this.want; this.vel = 0; void this.rest(); this.onOpened?.() }

  /** start the opening, or go straight to the table */
  play(skip: boolean) { this.phase = 'opening'; this.t = skip ? OPEN_END : 0; this.last = performance.now(); if (!this.raf) this.raf = requestAnimationFrame(this.frameLoop); if (skip) { this.pose(OPEN_END); this.finish() } }
  /** run out the rest of the opening quickly */
  skip() { if (this.phase !== 'opening' || this.rate > 1) return; if (this.t < 8) { this.t = 8; this.dim = 0 } this.rate = 1.7 }
  go(p: number) { this.want = p }
  /** straight to a stop, from wherever the camera is */
  /** drive to the page with all the work */
  toWork(swap: () => void, done: () => void) { if (this.phase !== 'live') { this.pose(OPEN_END); this.finish() } this.down = 0; this.sy = this.spot(); this.syV = 0; this.onHover?.(null); this.hover = null; this.trip = { to: 'work', t: 0, eye: this.eye.clone(), look: this.look.clone(), shift: this.shift, up: this.up, zoom: this.zoom, mood: this.mood, swapped: false, from: 0, back: io((this.night - 0.12) / 0.88) * TURN[TURN.length - 1][0], swap, done }; this.night = 0; this.near = this.shown = -1; this.onAt?.(0, -1) }
  /** and home again, to any stop */
  toHome(p: number, swap: () => void, done: () => void) { this.narrow(false); this.phase = 'live'; this.runway.visible = true; this.near = this.shown = -1; this.trip = { to: 'home', t: 0, eye: this.eye.clone(), look: this.look.clone(), shift: 0, up: 0, zoom: 1, mood: this.mood, swapped: false, from: p, back: 0, swap, done } }
  /** the visitor came straight to that page */
  startWork() { this.phase = 'live'; this.place = 'work'; this.sy = this.spot(); this.props(false); this.runway.visible = false; this.narrow(true); this.last = performance.now(); if (!this.raf) this.raf = requestAnimationFrame(this.frameLoop) }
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
  /** for tests: draw one exact moment */
  still(t: number) { this.phase = 'wait'; this.sun.shadow.needsUpdate = true; this.pose(t); this.swim(t); this.thumb(0); this.lens(); this.gl.render(this.scene, this.cam) }
  dispose() { this.gone = true; cancelAnimationFrame(this.raf); this.gl.dispose() }
}
