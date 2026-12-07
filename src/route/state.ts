export const state = { target: 0, p: 0, weather: true }

export const vis = (p: number, s: number, e: number, f = 0.02) => {
  const a = Math.min(Math.max((p - s) / f, 0), 1)
  const b = Math.min(Math.max((e - p) / f, 0), 1)
  const m = Math.min(a, b)
  return m * m * (3 - 2 * m)
}
