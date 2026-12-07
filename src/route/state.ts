// fx: 2 full effects, 1 no bloom, 0 plain render without shadows (lowered automatically on slow GPUs)
export const state = { target: 0, p: 0, weather: true, fx: 2 }

export const vis = (p: number, s: number, e: number, f = 0.02) => {
  const a = Math.min(Math.max((p - s) / f, 0), 1)
  const b = Math.min(Math.max((e - p) / f, 0), 1)
  const m = Math.min(a, b)
  return m * m * (3 - 2 * m)
}
