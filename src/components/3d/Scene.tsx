import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

export const Scene = () => {
    const starsGroupRef = useRef<THREE.Group>(null);
    // Accumulate time ourselves from delta — avoids THREE.Clock deprecation warning
    const elapsedRef = useRef(0);

    const isMobile = typeof window !== 'undefined' &&
        (window.innerWidth < 768 || navigator.maxTouchPoints > 0);

    useFrame((state, delta) => {
        // Clamp delta so a tab-switch spike doesn't cause a big jump
        const safeDelta = Math.min(delta, 0.05);
        elapsedRef.current += safeDelta;

        // Pointer parallax — desktop only
        if (!isMobile) {
            const px = state.pointer?.x ?? 0;
            const py = state.pointer?.y ?? 0;
            state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, px * 0.3, 0.04);
            state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, py * 0.3, 0.04);
            state.camera.lookAt(0, 0, -5);
        }

        // Slow star rotation
        if (starsGroupRef.current) {
            starsGroupRef.current.rotation.y = elapsedRef.current * 0.003;
        }
    });

    return (
        <>
            <ambientLight intensity={0.5} />
            <group ref={starsGroupRef}>
                <Stars
                    radius={100}
                    depth={50}
                    count={isMobile ? 600 : 1500}
                    factor={3.5}
                    saturation={0.4}
                    fade
                    speed={0}
                />
            </group>
        </>
    );
};
