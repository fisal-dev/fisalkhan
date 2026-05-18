import { useEffect, useRef } from 'react';

interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Hero = ({ addToRefs }: Props) => {
    const particleRef = useRef<HTMLDivElement>(null);
    const avatarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (particleRef.current) {
            const particleCount = 25;
            for (let i = 0; i < particleCount; i++) {
                const particle = document.createElement('div');
                particle.className = 'absolute bg-primary/20 rounded-full blur-[2px] pointer-events-none';
                const size = Math.random() * 4 + 2;
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${Math.random() * 100}%`;
                particle.style.top = `${Math.random() * 100}%`;
                particle.style.opacity = (Math.random() * 0.4).toString();
                
                particle.animate([
                    { transform: 'translate(0, 0)', opacity: 0 },
                    { transform: `translate(${(Math.random() - 0.5) * 150}px, ${(Math.random() - 0.5) * 150}px)`, opacity: 0.4 },
                    { transform: `translate(${(Math.random() - 0.5) * 300}px, ${(Math.random() - 0.5) * 300}px)`, opacity: 0 }
                ], {
                    duration: Math.random() * 8000 + 7000,
                    iterations: Infinity,
                    easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
                });
                particleRef.current.appendChild(particle);
            }
        }

        const handleMouseMove = (e: MouseEvent) => {
            const x = (window.innerWidth / 2 - e.pageX) / 80;
            const y = (window.innerHeight / 2 - e.pageY) / 80;
            if (avatarRef.current) {
                avatarRef.current.style.transform = `rotateX(${-y}deg) rotateY(${-x}deg)`;
            }
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <section className="relative pt-40 pb-20 md:pt-48 md:pb-32 px-6 md:px-gutter max-w-container-max mx-auto min-h-[90vh] flex flex-col md:flex-row items-center">
            <div className="hero-bg-container">
                <div className="mesh-gradient"></div>
                <div ref={particleRef} id="hero-particles"></div>
            </div>
            <div ref={addToRefs} className="relative z-10 w-full md:w-3/5 space-y-8 text-center md:text-left reveal">
                <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full glass-card text-primary font-label-code text-xs md:text-sm tracking-widest border border-primary/30 no-tilt shadow-[0_0_20px_rgba(0,220,229,0.15)]">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                    </span>
                    AVAILABLE FOR DEPLOYMENT
                </div>
                <h1 className="font-display-lg text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white uppercase tracking-tight leading-[1.1] font-extrabold">
                    React <br className="hidden md:block" />
                    <span className="text-primary text-glow font-black">Developer</span>
                </h1>
                <div className="font-label-code text-secondary text-sm md:text-lg tracking-widest uppercase border-l-2 border-secondary/50 pl-4 text-left mx-auto md:mx-0 max-w-md md:max-w-none">
                    Full Stack (MERN) | Node.js
                </div>
                <p className="font-body-md text-base md:text-lg text-on-surface-variant max-w-2xl leading-relaxed mx-auto md:mx-0 text-left">
                    React Developer with 3+ months of production experience building and shipping high-performance web applications for ad tech clients. Currently at ADX, having shipped 14 projects across 8 clients. Proficient in React.js, Next.js, Tailwind CSS, and the MERN stack.
                </p>
                <div className="flex flex-col sm:flex-row gap-5 justify-center md:justify-start pt-4">
                    <a className="group px-8 py-4 md:px-10 md:py-5 bg-primary text-background font-black rounded-full shadow-[0_0_30px_rgba(0,220,229,0.25)] hover:shadow-[0_0_50px_rgba(0,220,229,0.5)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-3 text-sm md:text-base animate-pulse-glow" href="#work">
                        VIEW EXPERIENCE
                        <svg className="w-5 h-5 group-hover:translate-y-1 transition-transform duration-300 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <polyline points="19 12 12 19 5 12"></polyline>
                        </svg>
                    </a>
                    <a className="px-8 py-4 md:px-10 md:py-5 glass-card text-white hover:text-primary font-bold rounded-full border border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 text-center text-sm md:text-base" href="mailto:fisalkhan.dev@gmail.com">
                        CONTACT ROOT
                    </a>
                </div>
            </div>
            <div ref={addToRefs} className="w-full md:w-2/5 mt-20 md:mt-0 relative flex justify-center perspective-card reveal" style={{transitionDelay: '0.2s'}}>
                <div ref={avatarRef} className="relative z-20 animate-float-hero">
                    <div className="absolute -inset-10 bg-primary/20 blur-[100px] rounded-full"></div>
                    <img alt="Fisal Khan 3D Developer Avatar" className="w-[300px] sm:w-[400px] md:w-[500px] lg:w-[600px] relative z-10 drop-shadow-[0_45px_45px_rgba(0,0,0,0.6)] rounded-[40px] border border-white/5" src="/assets/hero_avatar.png"/>
                    <div className="absolute -top-6 -right-2 md:-right-6 glass-card p-4 md:p-6 rounded-2xl border-white/20 animate-float shadow-xl backdrop-blur-2xl" style={{animationDelay: '1s'}}>
                        <svg className="w-8 h-8 text-primary mb-2 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                        </svg>
                        <div className="text-[9px] md:text-[10px] font-label-code text-white/50 tracking-tighter">PERFORMANCE</div>
                        <div className="text-primary font-bold text-xs md:text-sm">OPTIMIZED</div>
                    </div>
                </div>
            </div>
        </section>
    );
};
