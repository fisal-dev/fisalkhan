import type * as THREE from 'three'

export const NAMES = ['dawn', 'sky', 'sunset', 'night'] as const
export type Name = (typeof NAMES)[number]
// raw equirect skies, filled in by Env.tsx and drawn by SkyDome.tsx
export const skies: Partial<Record<Name, THREE.Texture>> = {}
