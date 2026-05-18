import { useEffect, useRef } from 'react';

interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Hero = ({ addToRefs }: Props) => {
    const avatarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const isPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!isPointer) return;

        let rafId = 0;
        let pendingX = 0;
        let pendingY = 0;
        let hasPending = false;

        const handleMouseMove = (e: MouseEvent) => {
            pendingX = (window.innerWidth / 2 - e.pageX) / 80;
            pendingY = (window.innerHeight / 2 - e.pageY) / 80;
            hasPending = true;
        };

        const flush = () => {
            if (hasPending && avatarRef.current) {
                avatarRef.current.style.transform = `rotateX(${-pendingY}deg) rotateY(${-pendingX}deg)`;
                hasPending = false;
            }
            rafId = requestAnimationFrame(flush);
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        rafId = requestAnimationFrame(flush);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <section className="relative w-full min-h-screen flex items-center overflow-hidden">
            {/* Full-bleed background */}
            <div className="absolute inset-0 z-0 bg-[#0b1326]">
                <div className="mesh-gradient" />
                {/* CSS-only floating particles — zero JS overhead */}
                <div className="hero-particles" aria-hidden="true">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <span key={i} className="hero-particle" />
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="relative z-10 w-full max-w-container-max mx-auto px-5 sm:px-6 md:px-gutter pt-28 pb-16 md:pt-40 md:pb-24 lg:py-32">
                <div className="flex flex-col md:flex-row items-center gap-10 md:gap-8 lg:gap-16">

                    {/* ── Text Column ── */}
                    <div ref={addToRefs} className="w-full md:w-3/5 space-y-6 md:space-y-8 text-center md:text-left reveal">

                        {/* Status badge */}
                        <div className="inline-flex items-center gap-2.5 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full glass-card text-[#00DCE5] font-label-code text-[10px] sm:text-xs tracking-widest border border-[#00DCE5]/30 no-tilt shadow-[0_0_20px_rgba(0,220,229,0.12)]">
                            <span className="relative flex h-2 w-2 shrink-0">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00DCE5] opacity-75" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00DCE5]" />
                            </span>
                            AVAILABLE FOR DEPLOYMENT
                        </div>

                        {/* Headline */}
                        <h1 className="font-display-lg text-[clamp(2.8rem,10vw,6rem)] text-white uppercase tracking-tight leading-[1.05] font-extrabold">
                            React{' '}
                            <br className="hidden sm:block" />
                            <span className="text-[#00DCE5] text-glow font-black">Developer</span>
                        </h1>

                        {/* Sub-label */}
                        <div className="font-label-code text-[#ecb1ff] text-[11px] sm:text-sm tracking-widest uppercase border-l-2 border-[#ecb1ff]/50 pl-4 text-left inline-block mx-auto md:mx-0">
                            Full Stack (MERN) | Node.js
                        </div>

                        {/* Bio */}
                        <p className="font-body-md text-sm sm:text-base md:text-lg text-[#b9caca] max-w-xl leading-relaxed mx-auto md:mx-0 text-left">
                            React Developer with 3+ months of production experience building and shipping high-performance web applications for ad tech clients. Currently at ADX, having shipped 14 projects across 8 clients. Proficient in React.js, Next.js, Tailwind CSS, and the MERN stack.
                        </p>

                        {/* CTAs */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-2">
                            <a
                                className="group px-7 py-4 bg-[#00DCE5] text-[#0b1326] font-black rounded-full shadow-[0_0_30px_rgba(0,220,229,0.25)] hover:shadow-[0_0_50px_rgba(0,220,229,0.5)] hover:-translate-y-1 transition-all duration-300 flex items-center justify-center gap-3 text-sm animate-pulse-glow"
                                href="#work"
                            >
                                VIEW EXPERIENCE
                                <svg className="w-5 h-5 group-hover:translate-y-1 transition-transform duration-300 fill-none stroke-current shrink-0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <line x1="12" y1="5" x2="12" y2="19" />
                                    <polyline points="19 12 12 19 5 12" />
                                </svg>
                            </a>
                            <a
                                className="px-7 py-4 glass-card text-white hover:text-[#00DCE5] font-bold rounded-full border border-white/10 hover:border-[#00DCE5]/50 hover:bg-[#00DCE5]/5 transition-all duration-300 text-center text-sm no-tilt"
                                href="#footer"
                                onClick={(e) => {
                                    e.preventDefault();
                                    const el = document.getElementById('footer');
                                    if (el) {
                                        const top = el.getBoundingClientRect().top + window.scrollY - 80;
                                        window.scrollTo({ top, behavior: 'smooth' });
                                    }
                                }}
                            >
                                CONTACT ROOT
                            </a>
                        </div>
                    </div>

                    {/* ── Avatar Column ── */}
                    <div ref={addToRefs} className="w-full md:w-2/5 flex justify-center perspective-card reveal" style={{ transitionDelay: '0.2s' }}>
                        <div
                            ref={avatarRef}
                            className="relative z-20 animate-float-hero w-full max-w-[260px] sm:max-w-[340px] md:max-w-[420px] lg:max-w-[520px]"
                            style={{ willChange: 'transform' }}
                        >
                            <div className="absolute -inset-8 bg-[#00DCE5]/15 blur-[80px] rounded-full pointer-events-none" />
                            <img
                                alt="Fisal Khan — React Developer"
                                className="w-full relative z-10 drop-shadow-[0_40px_40px_rgba(0,0,0,0.5)] rounded-[32px] md:rounded-[40px] border border-white/5"
                                src="/assets/hero_avatar.png"
                                loading="eager"
                                decoding="async"
                            />
                            {/* Floating badge */}
                            <div
                                className="absolute -top-4 right-0 md:-top-6 md:-right-4 glass-card p-3 md:p-5 rounded-2xl animate-float no-tilt z-20"
                                style={{ animationDelay: '1s' }}
                            >
                                <svg className="w-6 h-6 md:w-7 md:h-7 text-[#00DCE5] mb-1 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                                </svg>
                                <div className="text-[8px] md:text-[9px] font-label-code text-white/50 tracking-tighter">PERFORMANCE</div>
                                <div className="text-[#00DCE5] font-bold text-[10px] md:text-xs">OPTIMIZED</div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Bottom gradient fade */}
            <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-[#0b1326] to-transparent pointer-events-none z-10" />
        </section>
    );
};
