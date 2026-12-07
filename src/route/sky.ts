import * as THREE from 'three'

export type Look = {
  bg: THREE.Color; ground: THREE.Color; road: THREE.Color; amb: THREE.Color; dir: THREE.Color
  ambI: number; dirI: number; head: number; night: number; fogNear: number; sun: number; clouds: number
}

type Key = { p: number; bg: string; ground: string; road: string; amb: string; dir: string; ambI: number; dirI: number; head: number; night: number; fogNear: number; sun: number; clouds: number }

const K: Key[] = [
  { p: 0.0, bg: '#efb48c', ground: '#5b5a45', road: '#2c2d33', amb: '#ffd9b8', dir: '#ffc58a', ambI: 1.3, dirI: 1.4, head: 4, night: 0, fogNear: 16, sun: 0.9, clouds: 0.6 },
  { p: 0.2, bg: '#8fc3ea', ground: '#4a6a45', road: '#2c2d33', amb: '#e8f1ff', dir: '#fff2d8', ambI: 1.6, dirI: 1.8, head: 2, night: 0, fogNear: 28, sun: 1, clouds: 1 },
  { p: 0.42, bg: '#6f8799', ground: '#3d5546', road: '#25272d', amb: '#b9c8d6', dir: '#c3d0dc', ambI: 1.2, dirI: 0.9, head: 8, night: 0.05, fogNear: 14, sun: 0.2, clouds: 1 },
  { p: 0.6, bg: '#e8995a', ground: '#4b4a3a', road: '#25272d', amb: '#ffc08a', dir: '#ffb070', ambI: 1.1, dirI: 1.3, head: 14, night: 0.35, fogNear: 20, sun: 0.9, clouds: 0.7 },
  { p: 0.76, bg: '#2b3550', ground: '#1c2230', road: '#1b1d24', amb: '#7a8fc0', dir: '#8da0d8', ambI: 0.7, dirI: 0.4, head: 30, night: 0.8, fogNear: 12, sun: 0, clouds: 0.3 },
  { p: 0.9, bg: '#07080c', ground: '#10131a', road: '#1b1d24', amb: '#8aa0d0', dir: '#a8b8ff', ambI: 1.0, dirI: 0.45, head: 40, night: 1, fogNear: 12, sun: 0, clouds: 0 },
  { p: 1.0, bg: '#07080c', ground: '#10131a', road: '#1b1d24', amb: '#8aa0d0', dir: '#a8b8ff', ambI: 1.0, dirI: 0.45, head: 40, night: 1, fogNear: 12, sun: 0, clouds: 0 },
]

const c = (h: string) => new THREE.Color(h)
const cache = K.map((k) => ({ ...k, bg: c(k.bg), ground: c(k.ground), road: c(k.road), amb: c(k.amb), dir: c(k.dir) }))

export const look: Look = {
  bg: new THREE.Color(), ground: new THREE.Color(), road: new THREE.Color(), amb: new THREE.Color(), dir: new THREE.Color(),
  ambI: 1, dirI: 1, head: 10, night: 0, fogNear: 10, sun: 1, clouds: 1,
}

export const updateLook = (p: number) => {
  let i = 0
  while (i < cache.length - 2 && p > cache[i + 1].p) i++
  const a = cache[i], b = cache[i + 1]
  const t = Math.min(Math.max((p - a.p) / (b.p - a.p), 0), 1)
  look.bg.copy(a.bg).lerp(b.bg, t)
  look.ground.copy(a.ground).lerp(b.ground, t)
  look.road.copy(a.road).lerp(b.road, t)
  look.amb.copy(a.amb).lerp(b.amb, t)
  look.dir.copy(a.dir).lerp(b.dir, t)
  const l = (x: number, y: number) => x + (y - x) * t
  look.ambI = l(a.ambI, b.ambI); look.dirI = l(a.dirI, b.dirI); look.head = l(a.head, b.head)
  look.night = l(a.night, b.night); look.fogNear = l(a.fogNear, b.fogNear)
  look.sun = l(a.sun, b.sun); look.clouds = l(a.clouds, b.clouds)
}

export const winAmber = new THREE.MeshBasicMaterial({ color: '#ffb347' })
export const winBlue = new THREE.MeshBasicMaterial({ color: '#7fd6ff' })
