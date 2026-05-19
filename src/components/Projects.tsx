import { useEffect, useRef, useState } from 'react';

interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Projects = ({ addToRefs }: Props) => {
    const mainContainerRef = useRef<HTMLDivElement>(null);
    const [mainActiveIndex, setMainActiveIndex] = useState(0);

    const featuredContainerRef = useRef<HTMLDivElement>(null);
    const [featuredActiveIndex, setFeaturedActiveIndex] = useState(0);

    const handleMainScroll = () => {
        const container = mainContainerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 20 : container.clientWidth * 0.85 + 20;
            const index = Math.round(container.scrollLeft / cardWidth);
            setMainActiveIndex(Math.max(0, Math.min(index, 1)));
        }
    };

    const handleFeaturedScroll = () => {
        const container = featuredContainerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 12 : container.clientWidth * 0.85 + 12;
            const index = Math.round(container.scrollLeft / cardWidth);
            setFeaturedActiveIndex(Math.max(0, Math.min(index, 2)));
        }
    };

    useEffect(() => {
        const setupAutoScroll = (
            container: HTMLDivElement | null,
            handleScroll: () => void,
            intervalMs: number
        ) => {
            if (!container) return () => {};

            let autoScrollInterval: ReturnType<typeof setInterval>;
            let resumeTimeout: ReturnType<typeof setTimeout>;

            const startInterval = () => {
                autoScrollInterval = setInterval(() => {
                    if (!container) return;
                    const firstCard = container.firstElementChild as HTMLElement;
                    const cardWidth = firstCard ? firstCard.offsetWidth + 20 : container.clientWidth * 0.85 + 20;
                    const maxScroll = container.scrollWidth - container.clientWidth;
                    const nextScroll = container.scrollLeft + cardWidth;

                    if (container.scrollLeft >= maxScroll - 20) {
                        container.scrollTo({ left: 0, behavior: 'smooth' });
                    } else {
                        container.scrollTo({ left: nextScroll, behavior: 'smooth' });
                    }
                }, intervalMs);
            };

            if (window.innerWidth < 768) startInterval();

            const pauseAutoScroll = () => {
                clearInterval(autoScrollInterval);
                clearTimeout(resumeTimeout);
                resumeTimeout = setTimeout(() => {
                    if (window.innerWidth < 768) startInterval();
                }, 5000);
            };

            container.addEventListener('touchstart', pauseAutoScroll, { passive: true });
            container.addEventListener('mousedown', pauseAutoScroll, { passive: true });
            container.addEventListener('scroll', handleScroll, { passive: true });

            return () => {
                clearInterval(autoScrollInterval);
                clearTimeout(resumeTimeout);
                container.removeEventListener('touchstart', pauseAutoScroll);
                container.removeEventListener('mousedown', pauseAutoScroll);
                container.removeEventListener('scroll', handleScroll);
            };
        };

        const cleanupMain = setupAutoScroll(mainContainerRef.current, handleMainScroll, 5000);
        const cleanupFeatured = setupAutoScroll(featuredContainerRef.current, handleFeaturedScroll, 3500);

        return () => {
            cleanupMain();
            cleanupFeatured();
        };
    }, []);

    const scrollToMainCard = (index: number) => {
        const container = mainContainerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 20 : container.clientWidth * 0.85 + 20;
            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
            setMainActiveIndex(index);
        }
    };

    const scrollToFeaturedCard = (index: number) => {
        const container = featuredContainerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 12 : container.clientWidth * 0.85 + 12;
            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
            setFeaturedActiveIndex(index);
        }
    };

    return (
        <section ref={addToRefs} className="px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto py-10 sm:py-12 md:py-16 reveal" id="projects">

            {/* Section Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-4">
                <div className="max-w-xl">
                    <h2 className="font-headline-lg text-[clamp(2.5rem,9vw,4.5rem)] text-[#00DCE5] text-glow leading-none font-extrabold tracking-tight">
                        FEATURED WORK
                    </h2>
                    <p className="text-[#b9caca] text-sm md:text-lg mt-4 leading-relaxed">
                        Showcasing complex systems and high-performance landing pages built for scale.
                    </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden md:block h-px w-24 lg:w-40 bg-gradient-to-r from-transparent to-white/20" />
                    <div className="text-[10px] font-label-code text-white/40 uppercase tracking-[0.3em] bg-white/5 px-4 py-2 rounded-full whitespace-nowrap">
                        Archive // Deployments
                    </div>
                </div>
            </div>

            <div 
                ref={mainContainerRef}
                className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-5 py-4 pb-6 md:block md:overflow-visible md:snap-none scroll-smooth md:space-y-16 md:p-0"
            >
                {/* Project 1 — ADX Landing Pages */}
                <div className="shrink-0 w-[88vw] sm:w-[85vw] snap-center md:shrink md:w-auto glass-card group relative bg-[#060e20]/20 rounded-[24px] sm:rounded-[32px] md:rounded-[48px] overflow-hidden border border-white/5 hover:border-[#00DCE5]/30 transition-all duration-700">
                    <div className="flex flex-col lg:flex-row-reverse">
                        {/* Image */}
                        <div className="lg:w-2/5 aspect-video lg:aspect-auto overflow-hidden relative min-h-[200px]">
                            <div className="absolute inset-0 bg-[#00DCE5]/20 opacity-0 group-hover:opacity-30 transition-opacity z-10 pointer-events-none" />
                            <img
                                alt="Client Landing Pages — ADX Media"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                                src="/assets/project_adx_pages.png"
                            />
                        </div>
                        {/* Content */}
                        <div className="lg:w-3/5 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center gap-4 md:gap-6">
                            <div>
                                <h3 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-headline-md text-white mb-2 md:mb-3 group-hover:text-[#00DCE5] transition-colors font-bold tracking-tight leading-tight">
                                    Client Landing Pages
                                </h3>
                                <p className="text-[#00DCE5] font-label-code text-[10px] sm:text-xs tracking-widest font-bold">
                                    React.js | Vite | Next.js | Tailwind CSS | Razorpay | Meta Pixel | Cloudflare Pages
                                </p>
                            </div>
                            <div className="inline-block self-start px-3 py-1 bg-[#00DCE5]/10 text-[#00DCE5] rounded-full text-xs font-bold border border-[#00DCE5]/20">
                                16 projects, 8 clients
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'Delivered responsive, cross-browser-compatible landing pages for ad tech clients across diverse verticals.',
                                    'Sites include: webinar.batranumerro.com, apex-quant.in, quantaxis.in, legacypath.in, consultation.ratnakrit.com',
                                    'Integrated payment gateways, ad conversion tracking, and lightweight CRM data pipelines for each client.'
                                ].map((point, i) => (
                                    <li key={i} className="text-[#b9caca] text-sm md:text-base flex items-start gap-3">
                                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#00DCE5]/50 shrink-0" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* Featured Projects Sub-section */}
                            <div className="mt-6 pt-6 border-t border-white/5">
                                <h4 className="text-[#b9caca] font-label-code text-[11px] uppercase tracking-[0.2em] mb-4 text-center sm:text-left">Featured Projects</h4>
                                <div 
                                    ref={featuredContainerRef}
                                    className="flex sm:grid sm:grid-cols-3 gap-3 md:gap-4 overflow-x-auto sm:overflow-visible pb-4 sm:pb-0 -mx-6 px-6 sm:mx-0 sm:px-0 snap-x snap-mandatory hide-scrollbar"
                                >
                                    {/* Card 1 */}
                                    <a href="https://aiworkforce.co.in" target="_blank" rel="noreferrer" className="w-[85vw] sm:w-auto shrink-0 snap-center bg-[#060e20]/50 p-4 sm:p-5 rounded-2xl border border-white/5 hover:border-[#00DCE5]/30 group transition-all duration-300 flex flex-col h-full hover:bg-[#060e20]/80 hover:-translate-y-1 text-center sm:text-left">
                                        <div className="text-white font-bold text-base mb-1 group-hover:text-[#00DCE5] transition-colors tracking-tight">AI Workforce</div>
                                        <div className="text-[#00DCE5] font-label-code text-[10px] uppercase tracking-widest mb-6 font-bold">Akshat Dani</div>
                                        <div className="mt-auto flex items-center justify-center sm:justify-start gap-1.5 text-white/50 group-hover:text-white text-xs font-bold transition-colors uppercase tracking-wider">
                                            Visit Site <span className="text-[10px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform font-normal">↗</span>
                                        </div>
                                    </a>
                                    {/* Card 2 */}
                                    <a href="https://ads.lumoscowork.com" target="_blank" rel="noreferrer" className="w-[85vw] sm:w-auto shrink-0 snap-center bg-[#060e20]/50 p-4 sm:p-5 rounded-2xl border border-white/5 hover:border-[#00DCE5]/30 group transition-all duration-300 flex flex-col h-full hover:bg-[#060e20]/80 hover:-translate-y-1 text-center sm:text-left">
                                        <div className="text-white font-bold text-base mb-1 group-hover:text-[#00DCE5] transition-colors tracking-tight">Lumos Cowork</div>
                                        <div className="text-[#00DCE5] font-label-code text-[10px] uppercase tracking-widest mb-6 font-bold">Lumos Cowork</div>
                                        <div className="mt-auto flex items-center justify-center sm:justify-start gap-1.5 text-white/50 group-hover:text-white text-xs font-bold transition-colors uppercase tracking-wider">
                                            Visit Site <span className="text-[10px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform font-normal">↗</span>
                                        </div>
                                    </a>
                                    {/* Card 3 */}
                                    <a href="https://report.occultyogi.com" target="_blank" rel="noreferrer" className="w-[85vw] sm:w-auto shrink-0 snap-center bg-[#060e20]/50 p-4 sm:p-5 rounded-2xl border border-white/5 hover:border-[#00DCE5]/30 group transition-all duration-300 flex flex-col h-full hover:bg-[#060e20]/80 hover:-translate-y-1 text-center sm:text-left">
                                        <div className="text-white font-bold text-base mb-1 group-hover:text-[#00DCE5] transition-colors tracking-tight">Occult Yogi</div>
                                        <div className="text-[#00DCE5] font-label-code text-[10px] uppercase tracking-widest mb-6 font-bold">Occult Yogi</div>
                                        <div className="mt-auto flex items-center justify-center sm:justify-start gap-1.5 text-white/50 group-hover:text-white text-xs font-bold transition-colors uppercase tracking-wider">
                                            Visit Site <span className="text-[10px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform font-normal">↗</span>
                                        </div>
                                    </a>
                                </div>
                                
                                {/* Featured Projects Pagination Dots */}
                                <div className="flex justify-center items-center gap-2 mt-4 sm:hidden">
                                    {[0, 1, 2].map((i) => (
                                        <button
                                            key={i}
                                            onClick={() => scrollToFeaturedCard(i)}
                                            className={`h-2 rounded-full transition-all duration-300 ${featuredActiveIndex === i ? 'bg-[#00DCE5] w-6 shadow-[0_0_8px_rgba(0,220,229,0.4)]' : 'bg-white/20 w-2 hover:bg-white/40'}`}
                                            aria-label={`Go to slide ${i + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Project 2 — Vehicle Tracker */}
                <div className="shrink-0 w-[88vw] sm:w-[85vw] snap-center md:shrink md:w-auto glass-card group relative bg-[#060e20]/20 rounded-[24px] sm:rounded-[32px] md:rounded-[48px] overflow-hidden border border-white/5 hover:border-[#ecb1ff]/30 transition-all duration-700">
                    <div className="flex flex-col lg:flex-row">
                        {/* Image */}
                        <div className="lg:w-2/5 aspect-video lg:aspect-auto overflow-hidden relative min-h-[200px]">
                            <div className="absolute inset-0 bg-[#ecb1ff]/20 opacity-0 group-hover:opacity-30 transition-opacity z-10 pointer-events-none" />
                            <img
                                alt="Vehicle Maintenance Tracker"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                                src="/assets/project_vehicle_tracker.png"
                            />
                        </div>
                        {/* Content */}
                        <div className="lg:w-3/5 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center gap-4 md:gap-6">
                            <div>
                                <h3 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-headline-md text-white mb-2 md:mb-3 group-hover:text-[#ecb1ff] transition-colors font-bold tracking-tight leading-tight">
                                    Vehicle Maintenance Tracker
                                </h3>
                                <p className="text-[#ecb1ff] font-label-code text-[10px] sm:text-xs tracking-widest font-bold">
                                    MERN Stack | Redux | React Query | Express.js | MongoDB
                                </p>
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'Full-stack web application for managing vehicle service records, complaints, and invoices with multi-role access control.',
                                    'Features: vehicle profiles, service history, invoice management, role-based routing (Admin / Manager / Owner).',
                                    'Improved tracking efficiency by 40%; built using agile sprints with full GitHub version control.'
                                ].map((point, i) => (
                                    <li key={i} className="text-[#b9caca] text-sm md:text-base flex items-start gap-3">
                                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#ecb1ff]/50 shrink-0" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

            </div>

            {/* Main Projects Pagination Dots */}
            <div className="flex justify-center items-center gap-2 mt-5 md:hidden">
                {[0, 1].map((i) => (
                    <button
                        key={i}
                        onClick={() => scrollToMainCard(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${mainActiveIndex === i ? 'bg-[#00DCE5] w-6 shadow-[0_0_8px_rgba(0,220,229,0.4)]' : 'bg-white/20 w-2 hover:bg-white/40'}`}
                        aria-label={`Go to slide ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    );
};
