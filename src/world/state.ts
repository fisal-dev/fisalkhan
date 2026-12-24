import { HOME_CLIENT, HOME_OWN } from './data'

/* Shared by the page text and the 3D scene. Kept free of three.js, so the text can show before the 3D has loaded. */

// ready: everything along the road has been drawn once behind the scenes, so nothing stalls later
export const prog = { target: 0, p: 0, z: 0, ready: false, cast: false, visit: 0 }

// the journey runs from morning to night: 0 is day, 1 is full night
export const sstep = (a: number, b: number, x: number) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }
export const nightAt = (p: number) => (p < 0.3 ? 0.55 * sstep(0, 0.2, p) : 0.55 + 0.45 * sstep(0.3, 0.5, p))

// one highway sign per project, an even gap apart; the road grows with the list
export const ALL = [...HOME_CLIENT, ...HOME_OWN]
// and one more after them, across the whole road, pointing to the rest of the work; it gets a longer gap so it stands alone
export const SIGNS = ALL.length + 1.7
export const GANTRY_Z0 = -86
export const GANTRY_STEP = 14.5

// getting into the car needs more scrolling than its share of the road, so that stretch is wound out
// the screen and the stack pass quickly, the projects get the long, slow part
const PACE: [scroll: number, p: number][] = [[0, 0], [35, 0.04], [190, 0.115], [425, 0.56], [425 + SIGNS * 30, 0.88], [515 + SIGNS * 30, 1]]
export const TRAVEL = PACE[PACE.length - 1][0]
export const paced = (s: number) => {
  const v = s * TRAVEL
  let i = 0
  while (i < PACE.length - 2 && v > PACE[i + 1][0]) i++
  const [a, pa] = PACE[i], [b, pb] = PACE[i + 1]
  return pa + (pb - pa) * ((v - a) / (b - a))
}
