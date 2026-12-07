import * as THREE from 'three'
import { makeAsphalt, makeGround, makeFacade, makeConcrete } from './textures'

const asphalt = makeAsphalt()
export const roadMat = new THREE.MeshStandardMaterial({ map: asphalt.map, roughnessMap: asphalt.rough, roughness: 1, metalness: 0.05 })
export const groundMat = new THREE.MeshStandardMaterial({ map: makeGround(), roughness: 1, metalness: 0 })
export const walkMat = new THREE.MeshStandardMaterial({ map: makeConcrete(), roughness: 0.95 })
export const curbMat = new THREE.MeshStandardMaterial({ color: '#9a9992', roughness: 0.9, side: THREE.DoubleSide })
export const lampHeadMat = new THREE.MeshStandardMaterial({ color: '#222', emissive: new THREE.Color('#ffcf8a'), emissiveIntensity: 0.2 })
export const poleMat = new THREE.MeshStandardMaterial({ color: '#6a7078', roughness: 0.5, metalness: 0.4 })

const TINTS = ['#6d6b66', '#57595f', '#7a6f66']
export const facades = TINTS.map((tint, i) => {
  const f = makeFacade(101 + i * 17, tint)
  return new THREE.MeshStandardMaterial({
    map: f.map, emissiveMap: f.emissive, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0,
    roughness: 0.55, metalness: 0.2,
  })
})

/* Box whose UVs map the 8x4 facade tile at real-world size (9.6 m wide, 12 m tall). */
export const facadeBox = (w: number, h: number, d: number, shift = 0) => {
  const g = new THREE.BoxGeometry(w, h, d)
  const uv = g.attributes.uv as THREE.BufferAttribute
  for (let f = 0; f < 6; f++) {
    const width = f < 2 ? d : w
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k
      const top = f === 2 || f === 3
      uv.setXY(i, top ? 0.02 : uv.getX(i) * (width / 9.6) + shift, top ? 0.02 : uv.getY(i) * (h / 12))
    }
  }
  return g
}
