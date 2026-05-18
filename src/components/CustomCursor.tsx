import { useEffect, useRef } from 'react';

export const CustomCursor = () => {
    const dotRef = useRef<HTMLDivElement>(null);
    const ringRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Only show custom cursor on true pointer devices (not touch)
        const isPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!isPointer) return;

        const dot = dotRef.current;
        const ring = ringRef.current;
        const wrapper = wrapperRef.current;
        if (!dot || !ring || !wrapper) return;

        // ── State refs (never cause re-renders) ──────────────────────────
        const mouse = { x: -100, y: -100 };
        const ringPos = { x: -100, y: -100 };
        let isHovered = false;
        let wasHovered = false;
        let visible = false;
        let animId = 0;

        // ── Mouse tracking ────────────────────────────────────────────────
        const onMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            if (!visible) {
                visible = true;
                wrapper.style.opacity = '1';
            }
        };

        const onLeave = (e: MouseEvent) => {
            // Fix false-positives: sometimes clicking elements or opening modals
            // fires a mouseleave event even if the mouse is still inside the window.
            // We only hide the cursor if it actually left the viewport boundaries.
            if (
                e.clientY <= 0 ||
                e.clientX <= 0 ||
                e.clientX >= window.innerWidth ||
                e.clientY >= window.innerHeight
            ) {
                visible = false;
                wrapper.style.opacity = '0';
            }
        };

        // ── Hover detection (via bubbling, no per-pixel queries) ──────────
        const SELECTORS = 'a, button, [role="button"], .glass-card, select, input, textarea, label';

        const onOver = (e: MouseEvent) => {
            if ((e.target as HTMLElement)?.closest(SELECTORS)) isHovered = true;
        };
        const onOut = (e: MouseEvent) => {
            const from = (e.target as HTMLElement)?.closest(SELECTORS);
            if (!from) return;
            // Only clear if we truly left the interactive zone
            if (!(e.relatedTarget as HTMLElement)?.closest(SELECTORS)) isHovered = false;
        };

        document.addEventListener('mousemove', onMove, { passive: true });
        document.addEventListener('mouseleave', onLeave);
        document.addEventListener('mouseover', onOver, { passive: true });
        document.addEventListener('mouseout', onOut, { passive: true });

        // ── RAF render loop ───────────────────────────────────────────────
        const LERP = 0.14;

        const render = () => {
            // Lerp ring position (trailing effect)
            ringPos.x += (mouse.x - ringPos.x) * LERP;
            ringPos.y += (mouse.y - ringPos.y) * LERP;

            // Write transforms using translate3d for GPU compositing
            dot.style.transform = `translate3d(${Math.round(mouse.x)}px, ${Math.round(mouse.y)}px, 0)`;
            ring.style.transform = `translate3d(${Math.round(ringPos.x)}px, ${Math.round(ringPos.y)}px, 0)`;

            // Apply hover state change only when state actually flips
            if (isHovered !== wasHovered) {
                wasHovered = isHovered;
                if (isHovered) {
                    // Expanded magnetic ring
                    dot.style.opacity = '0';
                    dot.style.transform = `translate3d(${Math.round(mouse.x)}px, ${Math.round(mouse.y)}px, 0) scale(0)`;
                    ring.style.width = '52px';
                    ring.style.height = '52px';
                    ring.style.marginLeft = '-26px';
                    ring.style.marginTop = '-26px';
                    ring.style.borderColor = 'rgba(0,220,229,0.9)';
                    ring.style.backgroundColor = 'rgba(0,220,229,0.07)';
                    ring.style.boxShadow = '0 0 18px rgba(0,220,229,0.35)';
                } else {
                    // Default ring
                    dot.style.opacity = '1';
                    ring.style.width = '36px';
                    ring.style.height = '36px';
                    ring.style.marginLeft = '-18px';
                    ring.style.marginTop = '-18px';
                    ring.style.borderColor = 'rgba(0,220,229,0.5)';
                    ring.style.backgroundColor = 'transparent';
                    ring.style.boxShadow = 'none';
                }
            }

            animId = requestAnimationFrame(render);
        };

        animId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(animId);
            document.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseleave', onLeave);
            document.removeEventListener('mouseover', onOver);
            document.removeEventListener('mouseout', onOut);
        };
    }, []);

    return (
        // Wrapper hidden by default; shown via JS on first mousemove
        <div
            ref={wrapperRef}
            className="fixed inset-0 pointer-events-none z-[9999]"
            style={{ opacity: 0, transition: 'opacity 0.3s' }}
            aria-hidden="true"
        >
            {/* Core dot — instant tracking */}
            <div
                ref={dotRef}
                className="fixed top-0 left-0 pointer-events-none"
                style={{
                    width: '8px',
                    height: '8px',
                    marginLeft: '-4px',
                    marginTop: '-4px',
                    borderRadius: '9999px',
                    background: 'linear-gradient(135deg, #00DCE5, #ecb1ff)',
                    boxShadow: '0 0 8px rgba(0,220,229,0.6)',
                    willChange: 'transform',
                    transition: 'opacity 0.2s, transform 0.2s',
                }}
            />
            {/* Trailing ring — GPU-composited, NO mix-blend-mode */}
            <div
                ref={ringRef}
                className="fixed top-0 left-0 rounded-full pointer-events-none"
                style={{
                    width: '36px',
                    height: '36px',
                    marginLeft: '-18px',
                    marginTop: '-18px',
                    border: '1.5px solid rgba(0,220,229,0.5)',
                    backgroundColor: 'transparent',
                    willChange: 'transform, width, height, margin',
                    // Transition only morph properties — NOT transform (that's handled by RAF)
                    transition: 'width 0.25s cubic-bezier(0.16,1,0.3,1), height 0.25s cubic-bezier(0.16,1,0.3,1), margin 0.25s cubic-bezier(0.16,1,0.3,1), border-color 0.2s, background-color 0.2s, box-shadow 0.2s',
                }}
            />
        </div>
    );
};
