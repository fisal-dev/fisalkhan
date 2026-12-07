/* eslint-disable react-hooks/immutability -- three.js composer setup/mutation is imperative */
import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { look } from './sky'
import { state } from './state'

const FilmShader = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, time: { value: 0 }, vig: { value: 0.42 }, grain: { value: 0.035 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time; uniform float vig; uniform float grain; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5;
      c.rgb *= 1.0 - dot(d, d) * vig * 2.2;
      c.rgb += (h(vUv * 1500.0 + time) - 0.5) * grain;
      gl_FragColor = c;
    }`,
}

export const Post = () => {
  const { gl, scene, camera, size } = useThree()
  const dpr = useThree((t) => t.viewport.dpr)
  const { composer, bloom, film } = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(size.width, size.height, { type: THREE.HalfFloatType, samples: 2 })
    const comp = new EffectComposer(gl, rt)
    comp.addPass(new RenderPass(scene, camera))
    const b = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.55, 0.75, 0.82)
    comp.addPass(b)
    comp.addPass(new OutputPass())
    const f = new ShaderPass(FilmShader)
    comp.addPass(f)
    return { composer: comp, bloom: b, film: f }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera])
  useEffect(() => { composer.setPixelRatio(dpr); composer.setSize(size.width, size.height) }, [composer, dpr, size])
  useEffect(() => () => composer.dispose(), [composer])
  useFrame((s, dt) => {
    if (state.fx === 0) { gl.render(scene, camera); return }
    bloom.enabled = state.fx >= 2
    bloom.strength = 0.35 + look.night * 0.65 // glow matters most at night
    film.uniforms.time.value = s.clock.elapsedTime
    composer.render(dt)
  }, 1)
  return null
}
