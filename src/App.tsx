import { useEffect, useState } from 'react';
import { useReveal } from './hooks/useReveal';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Arsenal } from './components/Arsenal';
import { Education } from './components/Education';
import { Footer } from './components/Footer';
import { NotFound } from './components/NotFound';
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/3d/Scene';
import Lenis from '@studio-freight/lenis';
import { CustomCursor } from './components/CustomCursor';
import { ResumeModal } from './components/ResumeModal';
import { SectionDivider } from './components/SectionDivider';

function App() {
    const addToRefs = useReveal();
    const [isResumeOpen, setIsResumeOpen] = useState(false);

    // Initialize synchronously to prevent Canvas from mounting and immediately unmounting on mobile,
    // which causes a massive 2-3 second WebGL context lag spike on mobile load.
    const [isTouchDevice] = useState(() => {
        if (typeof window === 'undefined') return false;
        return ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    });

    useEffect(() => {
        // Force scroll to top on reload and prevent browser scroll restoration
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }
        window.scrollTo(0, 0);

        const isPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        // ── Lenis Smooth Scroll (desktop pointer devices only) ─────────────
        let lenis: Lenis | null = null;
        let lenisRafId = 0;

        if (!isTouchDevice && isPointer) {
            lenis = new Lenis({
                duration: 1.1,
                easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            });
            
            // Expose to window so Navigation and Modals can stop/start it
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).lenis = lenis;

            const lenisRaf = (time: number) => {
                lenis!.raf(time);
                lenisRafId = requestAnimationFrame(lenisRaf);
            };
            lenisRafId = requestAnimationFrame(lenisRaf);
        }

        // ── Anchor click interceptor ───────────────────────────────────────
        const handleAnchorClick = (e: MouseEvent) => {
            const anchor = (e.target as HTMLElement).closest('a');
            if (!anchor) return;

            const href = anchor.getAttribute('href');
            if (anchor.hasAttribute('download')) return;

            // PDF → open Resume modal
            if (href === '/assets/resume.pdf') {
                e.preventDefault();
                setIsResumeOpen(true);
                return;
            }

            if (href && href.startsWith('#')) {
                const id = href.substring(1);
                e.preventDefault();

                if (!id || href === '#') {
                    lenis ? lenis.scrollTo(0, { duration: 1.1 }) : window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                }

                const element = document.getElementById(id);
                if (element) {
                    if (lenis) {
                        lenis.scrollTo(element, { duration: 1.1, offset: -80 });
                    } else {
                        const top = element.getBoundingClientRect().top + window.scrollY - 80;
                        window.scrollTo({ top, behavior: 'smooth' });
                    }
                }
            }
        };

        document.body.addEventListener('click', handleAnchorClick);

        // ── Card 3D Tilt — only runs while a card is actively hovered ──────
        // Previous: one shared RAF polling ALL cards every frame (60fps always)
        // Now: RAF starts on mouseenter, stops on mouseleave — zero cost while scrolling
        let tiltRafId = 0;
        let activeCard: HTMLElement | null = null;
        let pendingMx = 0;
        let pendingMy = 0;

        const tiltLoop = () => {
            if (!activeCard) return;
            const rect = activeCard.getBoundingClientRect();
            const x = pendingMx - rect.left;
            const y = pendingMy - rect.top;
            const rotX = (y - rect.height / 2) / 25;
            const rotY = (rect.width / 2 - x) / 25;
            activeCard.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
            tiltRafId = requestAnimationFrame(tiltLoop);
        };

        const handleMouseEnter = (e: Event) => {
            activeCard = e.currentTarget as HTMLElement;
            cancelAnimationFrame(tiltRafId);
            tiltRafId = requestAnimationFrame(tiltLoop);
        };

        const handleMouseMove = (e: Event) => {
            const me = e as MouseEvent;
            pendingMx = me.clientX;
            pendingMy = me.clientY;
        };

        const handleMouseLeave = (e: Event) => {
            const card = e.currentTarget as HTMLElement;
            card.style.transform = '';
            activeCard = null;
            cancelAnimationFrame(tiltRafId);
        };

        let cards: NodeListOf<Element> = document.querySelectorAll('.glass-card:not(.no-tilt)');

        if (isPointer) {
            cards.forEach(card => {
                card.addEventListener('mouseenter', handleMouseEnter, { passive: true });
                card.addEventListener('mousemove', handleMouseMove, { passive: true });
                card.addEventListener('mouseleave', handleMouseLeave, { passive: true });
            });
        }

        return () => {
            if (lenis) lenis.destroy();
            cancelAnimationFrame(lenisRafId);
            cancelAnimationFrame(tiltRafId);
            document.body.removeEventListener('click', handleAnchorClick);
            cards.forEach(card => {
                card.removeEventListener('mouseenter', handleMouseEnter);
                card.removeEventListener('mousemove', handleMouseMove);
                card.removeEventListener('mouseleave', handleMouseLeave);
            });
        };
    }, []);

    // Simple routing for 404 page
    if (typeof window !== 'undefined' && window.location.pathname !== '/') {
        return (
            <div className="relative w-full min-h-screen overflow-x-hidden bg-[#060e20]">
                <CustomCursor />
                <NotFound />
            </div>
        );
    }

    return (
        <div className="relative w-full min-h-screen overflow-x-hidden">
            {/* Custom cursor — renders nothing on touch devices */}
            <CustomCursor />

            {/* Resume PDF Modal */}
            <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />

            {/* Fixed 3D starfield background — Desktop only to prevent mobile scroll lag */}
            <div className="fixed inset-0 z-[-1] bg-[#0b1326]" aria-hidden="true">
                {!isTouchDevice && (
                    <Canvas
                        camera={{ position: [0, 0, 5], fov: 50 }}
                        dpr={[1, 1.5]}
                        frameloop="always"
                        gl={{ antialias: false, powerPreference: 'low-power' }}
                    >
                        <Scene />
                    </Canvas>
                )}
            </div>

            {/* Page content */}
            <div className="relative z-10 w-full">
                <Navigation />
                <main>
                    <Hero addToRefs={addToRefs} />
                    <SectionDivider />
                    <About addToRefs={addToRefs} />
                    <SectionDivider />
                    <Experience addToRefs={addToRefs} />
                    <SectionDivider />
                    <Projects addToRefs={addToRefs} />
                    <SectionDivider />
                    <Arsenal addToRefs={addToRefs} />
                    <SectionDivider />
                    <Education addToRefs={addToRefs} />
                </main>
                <Footer addToRefs={addToRefs} />
            </div>
        </div>
    );
}

export default App;
