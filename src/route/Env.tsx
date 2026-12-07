/* eslint-disable react-hooks/immutability -- scene.environment is swapped imperatively */
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { state } from './state'
import { NAMES, skies, type Name } from './skies'


const pick = (p: number): Name => (p < 0.1 ? 'dawn' : p < 0.5 ? 'sky' : p < 0.74 ? 'sunset' : 'night')
const BASE: Record<Name, number> = { dawn: 0.7, sky: 0.8, sunset: 0.65, night: 0.35 }
const EDGES = [0.1, 0.5, 0.74]

/* Image-based lighting + reflections from real HDRI skies (self-hosted, CC0), swapped along the route. */
export const Env = ({ mobile }: { mobile: boolean }) => {
  const { gl, scene } = useThree()
  const envs = useRef<Partial<Record<Name, THREE.Texture>>>({})
  const cur = useRef<Name | null>(null)
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl)
    const loader = new EXRLoader()
    NAMES.forEach((n) => loader.load(`/assets/env/${n}.exr`, (t) => {
      t.mapping = THREE.EquirectangularReflectionMapping
      envs.current[n] = pm.fromEquirectangular(t).texture
      t.generateMipmaps = false
      t.minFilter = THREE.LinearFilter
      t.magFilter = THREE.LinearFilter
      t.wrapS = THREE.RepeatWrapping
      skies[n] = t
      cur.current = null
    }))
    const e = envs.current
    return () => { pm.dispose(); Object.values(e).forEach((t) => t?.dispose()); NAMES.forEach((n) => { skies[n]?.dispose(); delete skies[n] }) }
  }, [gl])
  useFrame(() => {
    const p = state.p
    const n = pick(p)
    if (cur.current !== n && envs.current[n]) { scene.environment = envs.current[n]!; cur.current = n }
    const edge = Math.min(...EDGES.map((e) => Math.abs(p - e)))
    scene.environmentIntensity = BASE[n] * (mobile ? 0.9 : 1) * (0.55 + 0.45 * Math.min(1, edge / 0.03))
  })
  return null
}
