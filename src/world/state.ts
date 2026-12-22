import { CLIENT_WORK, OWN_WORK } from './data'

/* Shared by the page text and the 3D scene. Kept free of three.js, so the text can show before the 3D has loaded. */

export const prog = { target: 0, p: 0, z: 0 }

// the journey runs from morning to night: 0 is day, 1 is full night
export const sstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }
export const nightAt = (p: number) => (p < 0.3 ? 0.55 * sstep(0, 0.2, p) : 0.55 + 0.45 * sstep(0.3, 0.5, p))

// one highway sign per project, an even gap apart; the road grows with the list
export const ALL = [...CLIENT_WORK, ...OWN_WORK]
export const GANTRY_Z0 = -86
export const GANTRY_STEP = 14.5
