/* eslint-disable react-hooks/immutability -- uniforms and visibility are updated per frame */
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { NAMES, skies } from './skies'
import { look } from './sky'
import { state } from './state'

const EDGES = [0.1, 0.5, 0.74]
const BLEND = 0.05
const smooth = (x: number) => { const t = Math.min(Math.max(x, 0), 1); return t * t * (3 - 2 * t) }

// which two skies are showing at progress p, and how far across the fade we are
const pickSkies = (p: number): [number, number, number] => {
  for (let i = 0; i < EDGES.length; i++) {
    if (p < EDGES[i] - BLEND) return [i, i, 0]
    if (p <= EDGES[i] + BLEND) return [i, i + 1, smooth((p - (EDGES[i] - BLEND)) / (2 * BLEND))]
  }
  return [3, 3, 0]
}

const vert = `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
const frag = `
  uniform sampler2D skyA; uniform sampler2D skyB; uniform float mixAB; uniform float exposure; uniform vec3 haze; varying vec3 vDir;
  vec2 uvOf(vec3 d){ return vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5); }
  void main(){
    vec3 d = normalize(vDir);
    vec2 uv = uvOf(d);
    vec3 c = mix(texture2D(skyA, uv).rgb, texture2D(skyB, uv).rgb, mixAB) * exposure;
    float band = 1.0 - smoothstep(0.0, 0.3, max(d.y, 0.0));   // fade into the fog colour at the horizon
    c = mix(c, haze, band * 0.92);
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

/* A real HDRI sky behind everything, cross-faded along the route and melted into the fog at the horizon. */
export const SkyDome = () => {
  const ref = useRef<THREE.Mesh>(null)
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { skyA: { value: null }, skyB: { value: null }, mixAB: { value: 0 }, exposure: { value: 1 }, haze: { value: new THREE.Color() } },
  }), [])
  useFrame(({ camera }) => {
    const m = ref.current
    if (!m) return
    const [a, b, t] = pickSkies(state.p)
    const ta = skies[NAMES[a]]
    const tb = skies[NAMES[b]]
    m.visible = !!(ta && tb)
    if (!ta || !tb) return
    m.position.copy(camera.position)
    mat.uniforms.skyA.value = ta
    mat.uniforms.skyB.value = tb
    mat.uniforms.mixAB.value = t
    mat.uniforms.exposure.value = 0.85
    ;(mat.uniforms.haze.value as THREE.Color).copy(look.bg)
  })
  return (
    <mesh ref={ref} renderOrder={-10} frustumCulled={false} visible={false}>
      <sphereGeometry args={[150, 48, 24]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}
