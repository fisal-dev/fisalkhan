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
import { Canvas } from '@react-three/fiber';
import { Scene } from './components/3d/Scene';
import Lenis from '@studio-freight/lenis';
import { CustomCursor } from './components/CustomCursor';
import { ResumeModal } from './components/ResumeModal';

function App() {
    const addToRefs = useReveal();
    const [isResumeOpen, setIsResumeOpen] = useState(false);

    useEffect(() => {
        // Initialize Lenis smooth scrolling
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            direction: 'vertical',
            gestureDirection: 'vertical',
            smooth: true,
            mouseMultiplier: 1,
            smoothTouch: false,
            touchMultiplier: 2,
            infinite: false,
        });

        function raf(time: number) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }

        requestAnimationFrame(raf);

        // 2. Global Smooth Scroll Interceptor for ALL links (Synced with Lenis!)
        const handleAnchorClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            const anchor = target.closest('a');
            if (anchor) {
                const href = anchor.getAttribute('href');
                
                // Do NOT intercept links that have the native 'download' attribute!
                if (anchor.hasAttribute('download')) {
                    return;
                }

                // Intercept direct PDF links and open ResumeModal instead!
                if (href === '/assets/resume.pdf') {
                    e.preventDefault();
                    setIsResumeOpen(true);
                    return;
                }

                if (href && href.startsWith('#')) {
                    const id = href.substring(1);
                    const element = id ? document.getElementById(id) : null;
                    if (element) {
                        e.preventDefault();
                        lenis.scrollTo(element, { duration: 1.2 });
                    } else if (href === '#') {
                        e.preventDefault();
                        lenis.scrollTo(0, { duration: 1.2 });
                    }
                }
            }
        };

        document.body.addEventListener('click', handleAnchorClick);

        // Card tilt logic in React lifecycle
        const cards = document.querySelectorAll('.glass-card:not(.no-tilt)');
        const handleMouseMove = (e: Event) => {
            const mouseEvent = e as MouseEvent;
            const card = e.currentTarget as HTMLElement;
            const rect = card.getBoundingClientRect();
            const x = mouseEvent.clientX - rect.left;
            const y = mouseEvent.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 25;
            const rotateY = (centerX - x) / 25;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        };
        
        const handleMouseLeave = (e: Event) => {
            const card = e.currentTarget as HTMLElement;
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)`;
        };

        cards.forEach(card => {
            card.addEventListener('mousemove', handleMouseMove);
            card.addEventListener('mouseleave', handleMouseLeave);
        });

        return () => {
            lenis.destroy();
            document.body.removeEventListener('click', handleAnchorClick);
            cards.forEach(card => {
                card.removeEventListener('mousemove', handleMouseMove);
                card.removeEventListener('mouseleave', handleMouseLeave);
            });
        };
    }, []);

    return (
        <div className="relative w-full h-full">
            {/* Custom Interactive Magnet Cursor */}
            <CustomCursor />

            {/* Premium Interactive Resume PDF Modal */}
            <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />

            {/* Fixed 3D Background Layer */}
            <div className="fixed inset-0 z-[-1] bg-background">
                <Canvas camera={{ position: [0, 0, 5], fov: 50 }} dpr={[1, 2]}>
                    <Scene />
                </Canvas>
            </div>

            {/* DOM Overlay Layer */}
            <div className="relative z-10 w-full">
                <Navigation />
                <main>
                    <Hero addToRefs={addToRefs} />
                    <About addToRefs={addToRefs} />
                    <Experience addToRefs={addToRefs} />
                    <Projects addToRefs={addToRefs} />
                    <Arsenal addToRefs={addToRefs} />
                    <Education addToRefs={addToRefs} />
                </main>
                <Footer addToRefs={addToRefs} />
            </div>
        </div>
    );
}

export default App;
