import { useEffect, useRef, useState } from 'react';

interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Education = ({ addToRefs }: Props) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const handleScroll = () => {
        const container = containerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 20 : container.clientWidth * 0.85 + 20;
            const index = Math.round(container.scrollLeft / cardWidth);
            setActiveIndex(Math.max(0, Math.min(index, 1)));
        }
    };

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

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
            }, 3500);
        };

        // Only auto-scroll on mobile
        if (window.innerWidth < 768) startInterval();

        const pauseAutoScroll = () => {
            clearInterval(autoScrollInterval);
            clearTimeout(resumeTimeout);
            // Resume auto-scroll after 5 seconds of inactivity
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
    }, []);

    const scrollToCard = (index: number) => {
        const container = containerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 20 : container.clientWidth * 0.85 + 20;
            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
            setActiveIndex(index);
        }
    };

    return (
        <section ref={addToRefs} className="px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto py-12 sm:py-12 md:py-16 reveal" id="education">

            {/* Section Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 md:mb-20 gap-4">
                <div className="max-w-xl">
                    <h2 className="font-headline-lg text-[clamp(2.5rem,9vw,4.5rem)] text-[#00DCE5] text-glow leading-none font-extrabold tracking-tight">
                        ACADEMICS
                    </h2>
                    <p className="text-[#b9caca] text-sm md:text-lg mt-4 leading-relaxed">
                        The foundational computer science education that backs my full-stack engineering.
                    </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden md:block h-px w-24 lg:w-40 bg-gradient-to-r from-transparent to-white/20" />
                    <div className="text-[10px] font-label-code text-white/40 uppercase tracking-[0.3em] bg-white/5 px-4 py-2 rounded-full whitespace-nowrap">
                        Degrees // Origins
                    </div>
                </div>
            </div>

            {/* Mobile: Horizontal Scroll | Desktop: Grid */}
            <div
                ref={containerRef}
                className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-5 py-4 px-1 pb-6 md:grid md:grid-cols-2 md:overflow-visible md:snap-none scroll-smooth"
            >
                {/* MCA */}
                <div className="shrink-0 w-[82vw] sm:w-[55vw] snap-center md:shrink md:w-auto glass-card p-8 md:p-10 lg:p-14 rounded-2xl md:rounded-3xl border border-white/5 hover:border-[#00DCE5]/30 transition-all duration-500 group">
                    <div className="flex flex-wrap items-center gap-3 mb-6 md:mb-8">
                        <span className="material-symbols-outlined text-3xl md:text-4xl text-[#00DCE5] opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all">school</span>
                        <span className="font-label-code text-[10px] sm:text-xs font-bold text-[#00DCE5] px-3 py-1.5 bg-[#00DCE5]/10 rounded-full border border-[#00DCE5]/20 whitespace-nowrap">
                            June 2023 – Apr 2025
                        </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-headline-md text-white mb-2 font-bold tracking-tight leading-tight">
                        Master of Computer Application
                        <span className="text-base md:text-xl font-medium text-white/50 ml-1">(MCA)</span>
                    </h3>
                    <p className="text-[#00DCE5] font-bold text-sm md:text-lg mb-4 md:mb-6">— Full Stack Web Development</p>
                    <p className="text-[#b9caca] text-sm md:text-base">Parul University, Vadodara, Gujarat</p>
                </div>

                {/* BCA */}
                <div className="shrink-0 w-[82vw] sm:w-[55vw] snap-center md:shrink md:w-auto glass-card p-8 md:p-10 lg:p-14 rounded-2xl md:rounded-3xl border border-white/5 hover:border-[#ecb1ff]/30 transition-all duration-500 group">
                    <div className="flex flex-wrap items-center gap-3 mb-6 md:mb-8">
                        <span className="material-symbols-outlined text-3xl md:text-4xl text-[#ecb1ff] opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all">school</span>
                        <span className="font-label-code text-[10px] sm:text-xs font-bold text-[#ecb1ff] px-3 py-1.5 bg-[#ecb1ff]/10 rounded-full border border-[#ecb1ff]/20 whitespace-nowrap">
                            June 2020 – May 2023
                        </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-headline-md text-white mb-2 font-bold tracking-tight leading-tight">
                        Bachelor of Computer Application
                        <span className="text-base md:text-xl font-medium text-white/50 ml-1">(BCA)</span>
                    </h3>
                    {/* Spacer to match MCA card height on desktop */}
                    <p className="text-[#ecb1ff] font-bold text-sm md:text-lg mb-4 md:mb-6 invisible select-none" aria-hidden="true">— Spacer</p>
                    <p className="text-[#b9caca] text-sm md:text-base">Parul University, Vadodara, Gujarat</p>
                </div>
            </div>

            {/* Pagination Dots (Mobile Only) */}
            <div className="flex justify-center items-center gap-2 mt-5 md:hidden">
                {[0, 1].map((i) => (
                    <button
                        key={i}
                        onClick={() => scrollToCard(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${activeIndex === i ? 'bg-[#00DCE5] w-6 shadow-[0_0_8px_rgba(0,220,229,0.4)]' : 'bg-white/20 w-2 hover:bg-white/40'}`}
                        aria-label={`Go to slide ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    );
};
