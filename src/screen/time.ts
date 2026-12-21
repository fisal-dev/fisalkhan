export type Mode = 'auto' | 'night'
export type Phase = { sky: string; top: string; ground: string; fog: string; amb: number; sun: number; sunColor: string; windows: number }

const KEYS: [number, Phase][] = [
  [0,    { sky: '#1a2a55', top: '#0a1332', ground: '#05060f', fog: '#1a2a55', amb: 0.35, sun: 0.15, sunColor: '#6f8cff', windows: 1 }],
  [5,    { sky: '#1a2a55', top: '#0a1332', ground: '#05060f', fog: '#1a2a55', amb: 0.35, sun: 0.15, sunColor: '#6f8cff', windows: 1 }],
  [6.5,  { sky: '#f0a27a', top: '#6f7fc4', ground: '#4a3f4f', fog: '#f0a27a', amb: 0.7,  sun: 0.9,  sunColor: '#ffc59a', windows: 0.6 }],
  [9,    { sky: '#bfdcf5', top: '#5aa0e6', ground: '#7d8798', fog: '#bfdcf5', amb: 1.1,  sun: 1.6,  sunColor: '#fff4e0', windows: 0.12 }],
  [16.5, { sky: '#bfdcf5', top: '#5aa0e6', ground: '#7d8798', fog: '#bfdcf5', amb: 1.1,  sun: 1.6,  sunColor: '#fff4e0', windows: 0.12 }],
  [18,   { sky: '#e8814f', top: '#3a3f86', ground: '#4b3a4d', fog: '#e8814f', amb: 0.7,  sun: 0.9,  sunColor: '#ff9a5a', windows: 0.6 }],
  [19.5, { sky: '#1a2a55', top: '#0a1332', ground: '#05060f', fog: '#1a2a55', amb: 0.35, sun: 0.15, sunColor: '#6f8cff', windows: 1 }],
  [24,   { sky: '#1a2a55', top: '#0a1332', ground: '#05060f', fog: '#1a2a55', amb: 0.35, sun: 0.15, sunColor: '#6f8cff', windows: 1 }],
]

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mixHex = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

export const NIGHT: Phase = KEYS[0][1]

export const phaseAt = (hour: number): Phase => {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [h0, a] = KEYS[i], [h1, b] = KEYS[i + 1]
    if (hour >= h0 && hour <= h1) {
      const t = (hour - h0) / (h1 - h0)
      return {
        sky: mixHex(a.sky, b.sky, t), top: mixHex(a.top, b.top, t), ground: mixHex(a.ground, b.ground, t), fog: mixHex(a.fog, b.fog, t),
        amb: a.amb + (b.amb - a.amb) * t, sun: a.sun + (b.sun - a.sun) * t,
        sunColor: mixHex(a.sunColor, b.sunColor, t), windows: a.windows + (b.windows - a.windows) * t,
      }
    }
  }
  return NIGHT
}

export const nowHour = () => { const o = Number(new URLSearchParams(location.search).get('h')); if (o >= 0 && o < 24 && new URLSearchParams(location.search).has('h')) return o; const d = new Date(); return d.getHours() + d.getMinutes() / 60 }
