import { useEffect, useRef, useState } from 'react';

interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Arsenal = ({ addToRefs }: Props) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const skillCategories = [
        {
            title: 'Frontend',
            icon: 'web',
            colorClasses: { text: 'text-[#00DCE5]', borderHover: 'hover:border-[#00DCE5]/30' },
            skills: ['React.js', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'JavaScript (ES6+)', 'Redux', 'React Query', 'Responsive Design', 'Cross-Browser Compatibility']
        },
        {
            title: 'Backend',
            icon: 'dns',
            colorClasses: { text: 'text-[#ecb1ff]', borderHover: 'hover:border-[#ecb1ff]/30' },
            skills: ['Node.js', 'Express.js', 'REST APIs', 'Google Apps Script']
        },
        {
            title: 'Databases',
            icon: 'database',
            colorClasses: { text: 'text-[#00DCE5]', borderHover: 'hover:border-[#00DCE5]/30' },
            skills: ['MongoDB', 'MySQL', 'Google Sheets']
        },
        {
            title: 'Payments & Tracking',
            icon: 'monitoring',
            colorClasses: { text: 'text-[#ecb1ff]', borderHover: 'hover:border-[#ecb1ff]/30' },
            skills: ['Razorpay', 'Meta Pixel', 'Google Tag Manager', 'Google Ads Conversion', 'Microsoft Clarity']
        },
        {
            title: 'Deployment & DevOps',
            icon: 'rocket_launch',
            colorClasses: { text: 'text-[#00DCE5]', borderHover: 'hover:border-[#00DCE5]/30' },
            skills: ['Cloudflare Pages', 'SPA Routing', 'Custom Domain Config', 'Environment Variables', 'CI/CD basics']
        },
        {
            title: 'Dev Tools',
            icon: 'terminal',
            colorClasses: { text: 'text-[#ecb1ff]', borderHover: 'hover:border-[#ecb1ff]/30' },
            skills: ['Git', 'GitHub', 'Postman', 'npm', 'VS Code']
        },
        {
            title: 'Methodologies',
            icon: 'sync',
            colorClasses: { text: 'text-[#00DCE5]', borderHover: 'hover:border-[#00DCE5]/30' },
            skills: ['Agile', 'Scrum', 'Sprint Planning', 'Code Reviews', 'Unit Testing', 'Integration Testing']
        },
        {
            title: 'Soft Skills',
            icon: 'psychology',
            colorClasses: { text: 'text-[#ecb1ff]', borderHover: 'hover:border-[#ecb1ff]/30' },
            skills: ['Client Communication', 'Problem-Solving', 'Fast Delivery', 'Adaptability']
        }
    ];

    const handleScroll = () => {
        const container = containerRef.current;
        if (container) {
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 20 : container.clientWidth * 0.85 + 20;
            const index = Math.round(container.scrollLeft / cardWidth);
            setActiveIndex(Math.max(0, Math.min(index, skillCategories.length - 1)));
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
        <section ref={addToRefs} className="px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto py-20 sm:py-24 md:py-32 reveal" id="skills">

            {/* Section Header */}
            <div className="text-center mb-10 md:mb-20 max-w-3xl mx-auto px-2">
                <h2 className="font-headline-lg text-[clamp(2.5rem,9vw,4.5rem)] text-[#00DCE5] text-glow leading-none font-extrabold tracking-tight">
                    TECHNICAL ARSENAL
                </h2>
                <p className="text-[#b9caca] text-sm md:text-lg mt-5 md:mt-8 leading-relaxed">
                    A deep dive into the technical stack, tools, and methodologies that power my high-end digital solutions.
                </p>
            </div>

            {/* Mobile: Horizontal Scroll | Desktop: Grid */}
            <div
                ref={containerRef}
                className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-5 py-4 px-1 pb-6 md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 md:overflow-visible md:snap-none scroll-smooth"
            >
                {skillCategories.map((category, idx) => (
                    <div
                        ref={addToRefs}
                        key={idx}
                        className={`shrink-0 w-[82vw] sm:w-[55vw] snap-center md:shrink md:w-auto glass-card p-6 md:p-8 rounded-2xl md:rounded-3xl border border-white/5 ${category.colorClasses.borderHover} group relative flex flex-col hover:-translate-y-2 transition-all duration-500 hover:shadow-[0_15px_30px_-10px_rgba(0,220,229,0.2)] reveal`}
                    >
                        {/* Background icon watermark */}
                        <div className={`absolute top-4 right-4 opacity-5 group-hover:opacity-15 ${category.colorClasses.text} transition-opacity duration-500 pointer-events-none`}>
                            <span className="material-symbols-outlined text-5xl">{category.icon}</span>
                        </div>

                        {/* Title */}
                        <h3 className={`text-sm md:text-base font-headline-md ${category.colorClasses.text} mb-5 md:mb-6 flex items-center gap-2.5 font-bold`}>
                            <span className="material-symbols-outlined text-xl md:text-2xl shrink-0">{category.icon}</span>
                            <span className="leading-tight">{category.title}</span>
                        </h3>

                        {/* Skills */}
                        <div className="flex flex-wrap gap-1.5 mt-auto">
                            {category.skills.map(skill => (
                                <span
                                    key={skill}
                                    className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-white/80 font-label-code text-[10px] md:text-[11px] rounded-xl border border-white/10 hover:border-white/20 transition-colors cursor-default"
                                >
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Dots (Mobile Only) */}
            <div className="flex justify-center items-center gap-2 mt-5 md:hidden">
                {skillCategories.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => scrollToCard(i)}
                        className={`h-2 rounded-full transition-all duration-300 ${activeIndex === i ? 'bg-[#00DCE5] w-6 shadow-[0_0_8px_rgba(0,220,229,0.4)]' : 'bg-white/20 w-2 hover:bg-white/40'}`}
                        aria-label={`Go to skill category ${i + 1}`}
                    />
                ))}
            </div>
        </section>
    );
};
