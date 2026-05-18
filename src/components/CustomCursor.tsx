import { useEffect, useRef } from 'react';

export const CustomCursor = () => {
    const dotRef = useRef<HTMLDivElement>(null);
    const ringRef = useRef<HTMLDivElement>(null);
    const cursorWrapperRef = useRef<HTMLDivElement>(null);

    const mouseRef = useRef({ x: 0, y: 0 });
    const ringPosRef = useRef({ x: 0, y: 0 });
    const isHoveredRef = useRef(false);
    const wasHoveredRef = useRef(false);

    useEffect(() => {
        // 1. Precise Mobile/Touch detection
        const isMobile = window.innerWidth < 768 || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
        if (isMobile) {
            if (cursorWrapperRef.current) cursorWrapperRef.current.style.display = 'none';
            return;
        }

        const dot = dotRef.current;
        const ring = ringRef.current;
        const wrapper = cursorWrapperRef.current;

        if (!dot || !ring || !wrapper) return;

        // 2. Absolute Minimum Mouse Tracking (Extremely Lightweight)
        // mousemove ONLY records coordinates. It performs 0 DOM queries to prevent thrashing.
        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current.x = e.clientX;
            mouseRef.current.y = e.clientY;
            wrapper.classList.remove('opacity-0');
        };

        const handleMouseEnter = () => wrapper.classList.remove('opacity-0');
        const handleMouseLeave = () => wrapper.classList.add('opacity-0');

        // 3. Decoupled Hover Checking (Runs only when crossing element boundaries!)
        const handleMouseOver = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target) return;
            const interactive = target.closest('a, button, [role="button"], .glass-card, select, input, textarea');
            if (interactive) {
                isHoveredRef.current = true;
            }
        };

        const handleMouseOut = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target) return;
            const interactive = target.closest('a, button, [role="button"], .glass-card, select, input, textarea');
            if (interactive) {
                const relatedTarget = e.relatedTarget as HTMLElement;
                if (relatedTarget && relatedTarget.closest('a, button, [role="button"], .glass-card, select, input, textarea') === interactive) {
                    return;
                }
                isHoveredRef.current = false;
            }
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        document.body.addEventListener('mouseenter', handleMouseEnter);
        document.body.addEventListener('mouseleave', handleMouseLeave);
        document.body.addEventListener('mouseover', handleMouseOver);
        document.body.addEventListener('mouseout', handleMouseOut);

        // 4. Ultra-Smooth GPU Trailing Loop
        let animId: number;
        const render = () => {
            const roundedX = Math.round(mouseRef.current.x);
            const roundedY = Math.round(mouseRef.current.y);

            // Translate dot instantly
            if (!isHoveredRef.current) {
                dot.style.transform = `translate3d(${roundedX}px, ${roundedY}px, 0)`;
            }

            // Lerp trailing ring coordinates
            ringPosRef.current.x += (mouseRef.current.x - ringPosRef.current.x) * 0.16;
            ringPosRef.current.y += (mouseRef.current.y - ringPosRef.current.y) * 0.16;

            const roundedRingX = Math.round(ringPosRef.current.x);
            const roundedRingY = Math.round(ringPosRef.current.y);

            ring.style.transform = `translate3d(${roundedRingX}px, ${roundedRingY}px, 0)`;

            // 5. Apply Hover Morphing ONLY when state shifts (Prevents paint recalculation overhead!)
            if (isHoveredRef.current !== wasHoveredRef.current) {
                const isHovered = isHoveredRef.current;
                wasHoveredRef.current = isHovered;

                if (isHovered) {
                    ring.style.width = '56px';
                    ring.style.height = '56px';
                    ring.style.marginLeft = '-28px';
                    ring.style.marginTop = '-28px';
                    ring.style.borderColor = '#00dce5';
                    ring.style.boxShadow = '0 0 20px rgba(0, 220, 229, 0.4), inset 0 0 10px rgba(0, 220, 229, 0.2)';
                    ring.style.backgroundColor = 'rgba(0, 220, 229, 0.05)';
                    
                    dot.style.transform = 'scale(0)';
                    dot.style.opacity = '0';
                } else {
                    ring.style.width = '40px';
                    ring.style.height = '40px';
                    ring.style.marginLeft = '-20px';
                    ring.style.marginTop = '-20px';
                    ring.style.borderColor = 'rgba(0, 220, 229, 0.4)';
                    ring.style.boxShadow = 'none';
                    ring.style.backgroundColor = 'transparent';
                    
                    dot.style.transform = 'scale(1)';
                    dot.style.opacity = '1';
                }
            }

            animId = requestAnimationFrame(render);
        };
        animId = requestAnimationFrame(render);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            document.body.removeEventListener('mouseenter', handleMouseEnter);
            document.body.removeEventListener('mouseleave', handleMouseLeave);
            document.body.removeEventListener('mouseover', handleMouseOver);
            document.body.removeEventListener('mouseout', handleMouseOut);
            cancelAnimationFrame(animId);
        };
    }, []);

    return (
        <div ref={cursorWrapperRef} className="fixed inset-0 pointer-events-none z-[9999] opacity-0 transition-opacity duration-300">
            {/* Glowing Core Dot */}
            <div
                ref={dotRef}
                className="fixed top-0 left-0 -ml-[4px] -mt-[4px] w-2.5 h-2.5 bg-gradient-to-r from-primary to-secondary rounded-full pointer-events-none"
                style={{ 
                    willChange: 'transform',
                    transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s'
                }}
            />
            {/* Trailing Outer Ring */}
            <div
                ref={ringRef}
                className="fixed top-0 left-0 rounded-full border border-primary/40 bg-transparent mix-blend-screen pointer-events-none"
                style={{
                    width: '40px',
                    height: '40px',
                    marginLeft: '-20px',
                    marginTop: '-20px',
                    willChange: 'transform, width, height, margin, border-color, box-shadow, background-color',
                    // CRITICAL FIX: EXCLUDE 'transform' FROM CSS TRANSITIONS!
                    // This allows requestAnimationFrame LERP to position the ring with instant 120fps response,
                    // while still allowing the width/height hover transitions to look beautifully soft!
                    transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1), height 0.3s cubic-bezier(0.16, 1, 0.3, 1), margin 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s, background-color 0.3s, box-shadow 0.3s'
                }}
            />
        </div>
    );
};
