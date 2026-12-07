/* Procedural PBR textures drawn on canvas (no external assets). Seeded so they are stable. */
import * as THREE from 'three'

const rng = (seed: number) => {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}
const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return c
}
const tex = (c: HTMLCanvasElement, srgb: boolean, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  t.anisotropy = 8
  return t
}

const speckle = (g: CanvasRenderingContext2D, w: number, h: number, n: number, r: () => number, lo: number, hi: number) => {
  for (let i = 0; i < n; i++) {
    const v = Math.floor(lo + r() * (hi - lo))
    g.fillStyle = `rgba(${v},${v},${v},${0.25 + r() * 0.5})`
    const s = 0.6 + r() * 1.6
    g.fillRect(r() * w, r() * h, s, s)
  }
}

export const makeAsphalt = () => {
  const W = 512, r = rng(11)
  const c = canvas(W, W), g = c.getContext('2d')!
  g.fillStyle = '#34353a'; g.fillRect(0, 0, W, W)
  for (let i = 0; i < 70; i++) { // soft patches
    const x = r() * W, y = r() * W, rad = 20 + r() * 70, v = 40 + Math.floor(r() * 24)
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, `rgba(${v},${v},${v + 3},0.35)`); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  speckle(g, W, W, 14000, r, 20, 150)
  g.strokeStyle = 'rgba(12,12,14,0.55)'; g.lineWidth = 0.9 // hairline cracks
  for (let i = 0; i < 9; i++) {
    let x = 20 + r() * (W - 40), y = r() * W
    g.beginPath(); g.moveTo(x, y)
    for (let k = 0; k < 8; k++) { x += (r() - 0.5) * 30; y += 8 + r() * 18; g.lineTo(x, y) }
    g.stroke()
  }
  // worn white edge lines (road is one texture across its width)
  for (const x of [20, W - 24]) {
    g.fillStyle = 'rgba(226,226,222,0.78)'; g.fillRect(x, 0, 5, W)
    for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(52,53,58,0.7)'; g.fillRect(x + r() * 5, r() * W, 1 + r() * 2, 1 + r() * 4) }
  }
  const rc = canvas(W, W), rg = rc.getContext('2d')!
  rg.fillStyle = '#d8d8d8'; rg.fillRect(0, 0, W, W)
  speckle(rg, W, W, 9000, rng(5), 150, 255)
  return { map: tex(c, true), rough: tex(rc, false) }
}

export const makeGround = () => {
  const W = 512, r = rng(23)
  const c = canvas(W, W), g = c.getContext('2d')!
  g.fillStyle = '#7a7a66'; g.fillRect(0, 0, W, W)
  for (let i = 0; i < 160; i++) {
    const x = r() * W, y = r() * W, rad = 12 + r() * 50, v = 90 + Math.floor(r() * 80)
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, `rgba(${v - 10},${v},${v - 30},0.4)`); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  speckle(g, W, W, 20000, r, 60, 230)
  return tex(c, true, 70, 70)
}

/* A tile of building facade: 8 columns x 4 floors. Returns colour map + emissive (lit windows). */
export const makeFacade = (seed: number, tint: string) => {
  const COLS = 8, ROWS = 4, CW = 64, CH = 160
  const W = COLS * CW, H = ROWS * CH, r = rng(seed)
  const c = canvas(W, H), g = c.getContext('2d')!
  g.fillStyle = tint; g.fillRect(0, 0, W, H)
  speckle(g, W, H, 9000, r, 20, 160)
  for (let i = 0; i < 40; i++) { // weathering streaks
    const x = r() * W, y = r() * H
    const gr = g.createLinearGradient(0, y, 0, y + 120)
    gr.addColorStop(0, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(x, y, 5 + r() * 12, 120)
  }
  const e = canvas(W, H), eg = e.getContext('2d')!
  eg.fillStyle = '#000'; eg.fillRect(0, 0, W, H)
  const warm = ['#ffcf8a', '#ffb347', '#ffe3b0', '#ffd27a'], cool = ['#bfe6ff', '#8fd0ff']
  for (let row = 0; row < ROWS; row++) for (let col = 0; col < COLS; col++) {
    const x = col * CW + 12, y = row * CH + 30, w = CW - 24, h = CH - 64
    g.fillStyle = '#0b0f16'; g.fillRect(x - 3, y - 3, w + 6, h + 6) // frame
    const gl = g.createLinearGradient(x, y, x + w, y + h) // glass with sky reflection
    gl.addColorStop(0, '#5f7da0'); gl.addColorStop(0.5, '#2a3d58'); gl.addColorStop(1, '#16202e')
    g.fillStyle = gl; g.fillRect(x, y, w, h)
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, y, w, 5)
    g.fillStyle = '#0b0f16'; g.fillRect(x + w / 2 - 1, y, 2, h) // mullion
    if (r() < 0.5) {
      const lit = (r() < 0.8 ? warm : cool)[Math.floor(r() * 4) % (r() < 0.8 ? 4 : 2)] || '#ffcf8a'
      eg.fillStyle = lit; eg.fillRect(x, y, w, h)
    }
  }
  return { map: tex(c, true), emissive: tex(e, true) }
}

export const makeConcrete = () => {
  const W = 256, r = rng(41)
  const c = canvas(W, W), g = c.getContext('2d')!
  g.fillStyle = '#8c8b86'; g.fillRect(0, 0, W, W)
  speckle(g, W, W, 8000, r, 90, 200)
  g.strokeStyle = 'rgba(40,40,40,0.5)'; g.lineWidth = 1
  g.strokeRect(0, 0, W, W)
  return tex(c, true, 1, 1)
}

export const makeGlow = () => {
  const c = canvas(256, 256), g = c.getContext('2d')!
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.55)')
  gr.addColorStop(0.5, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256)
  return tex(c, true)
}

export const makeCloud = (seed: number) => {
  const r = rng(seed), c = canvas(512, 256), g = c.getContext('2d')!
  for (let i = 0; i < 26; i++) {
    const x = 110 + r() * 290, y = 110 + r() * 50 - Math.abs(x - 256) * 0.12, rad = 34 + r() * 56
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  return tex(c, true)
}

export const makeWaves = () => {
  const W = 256, r = rng(77), c = canvas(W, W), g = c.getContext('2d')!
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, W)
  for (let i = 0; i < 500; i++) {
    const x = r() * W, y = r() * W, w = 8 + r() * 30, v = 90 + Math.floor(r() * 90)
    g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(x, y, w, 1.5 + r() * 2)
  }
  return tex(c, false, 6, 10)
}
