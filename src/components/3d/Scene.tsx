import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

export const Scene = () => {
    const starsGroupRef = useRef<THREE.Group>(null);

    useFrame((state) => {
        // 1. Get Scroll Data
        const scrollY = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight || 1;
        const scrollPercent = scrollY / maxScroll;

        // 2. Subtle Mouse Parallax (very gentle camera panning to add depth)
        const pointerX = state.pointer?.x || state.mouse?.x || 0;
        const pointerY = state.pointer?.y || state.mouse?.y || 0;

        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, pointerX * 0.4, 0.05);
        state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, pointerY * 0.4, 0.05);
        state.camera.lookAt(0, 0, -5);

        // 3. Extremely slow, elegant star rotation
        if (starsGroupRef.current) {
            starsGroupRef.current.rotation.y = state.clock.elapsedTime * 0.005 + scrollPercent * 0.02;
        }
    });

    return (
        <>
            {/* Simple, static dark ambient lighting */}
            <ambientLight intensity={0.6} />

            {/* Pristine, Clean Starfield Background Only */}
            <group ref={starsGroupRef}>
                <Stars 
                    radius={120} 
                    depth={50} 
                    count={2000} 
                    factor={4} 
                    saturation={0.5} 
                    fade 
                    speed={1} 
                />
            </group>
        </>
    );
};
