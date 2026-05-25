import { useEffect, useRef, useState } from 'react';

interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Experience = ({ addToRefs }: Props) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const experiences = [
        {
            year: 'Feb 2025 – Present',
            company: 'ADX',
            location: 'Bengaluru (Hybrid)',
            role: 'React Developer',
            techTags: ['React.js', 'Vite', 'Next.js', 'Tailwind', 'Razorpay', 'Meta Pixel', 'Cloudflare Pages', 'GTM', 'Google Sheets API'],
            colorClasses: {
                border: 'border-[#00DCE5]',
                text: 'text-[#00DCE5]',
                bgLight: 'bg-[#00DCE5]/10',
                bgHover: 'group-hover:bg-[#00DCE5]/10',
                borderHover: 'hover:border-[#00DCE5]/30',
                bgDot: 'bg-[#00DCE5]/50',
                borderBadge: 'border-[#00DCE5]/20'
            },
            highlights: [
                {
                    metric: '16+ Apps',
                    title: 'High-Performance Web Deployments',
                    desc: 'Delivered fully responsive, cross-browser-compatible client sites—including aiworkforce.co.in, webinar.batranumerro.com, apex-quant.in, quantaxis.in, legacypath.in, consultation.ratnakrit.com, and 6+ more projects —powered by Vite + React and deployed on Cloudflare Pages.',
                },
                {
                    metric: 'Secure Pay',
                    title: 'Razorpay Payment Pipelines',
                    desc: 'Engineered order creation, hosted checkout scripts, custom prefills, and dynamic server-side payment verification protocols.',
                },
                {
                    metric: '100% Tracking',
                    title: 'Advanced Ad & Marketing Analytics',
                    desc: 'Manually integrated Meta Pixel for ad tracking, GTM triggers for custom event models, and Microsoft Clarity for depth UX mapping.',
                },
                {
                    metric: 'Lightweight CRM',
                    title: 'Google Apps Script Automation',
                    desc: 'Created rapid-response lead capture backends that pipe web-form submissions directly into client CRM platforms automatically.',
                }
            ]
        },
        {
            year: 'Nov 2024 – Mar 2025',
            company: 'IROHUB Infotech',
            location: 'Kochi, Kerala',
            role: 'Full Stack Developer Intern',
            techTags: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Node.js', 'Express.js', 'MongoDB', 'Stripe', 'JWT', 'Nodemailer'],
            colorClasses: {
                border: 'border-[#ecb1ff]',
                text: 'text-[#ecb1ff]',
                bgLight: 'bg-[#ecb1ff]/10',
                bgHover: 'group-hover:bg-[#ecb1ff]/10',
                borderHover: 'hover:border-[#ecb1ff]/30',
                bgDot: 'bg-[#ecb1ff]/50',
                borderBadge: 'border-[#ecb1ff]/20'
            },
            highlights: [
                {
                    metric: 'AutoFlow',
                    title: 'Full-Stack Fleet Telemetry Hub',
                    desc: 'Built AutoFlow — a full-stack vehicle fleet telemetry and operations hub using React 18, Vite, Tailwind CSS, Framer Motion, Node.js, Express.js, MongoDB, Stripe, JWT, and Nodemailer.',
                },
                {
                    metric: 'Multi-Role',
                    title: 'JWT Auth & Device Recognition',
                    desc: 'Implemented multi-role access control (Driver, Manager, Owner) with JWT authentication and device recognition tokens for session recovery.',
                },
                {
                    metric: 'Stripe SDK',
                    title: 'Double-Layer Checkout Verification',
                    desc: 'Integrated Stripe SDK with double-layer checkout verification — backend session validation, instant premium tier unlocking, and clean query parameter removal on redirect.',
                },
                {
                    metric: 'Toast UI',
                    title: 'Custom Glassmorphic Toast System',
                    desc: 'Built a custom glassmorphic toast notification system (ToastProvider + useToast hook) with animated slide-ins and countdown progress bars, replacing all native browser alerts.',
                },
                {
                    metric: 'Nodemailer',
                    title: 'Transactional Emails & Notification Hub',
                    desc: 'Integrated Nodemailer with Gmail SMTP for automated transactional emails and an in-app notification hub with real-time unread badge indicators.',
                },
                {
                    metric: 'Fuel AI',
                    title: 'Predictive Fuel Logger',
                    desc: 'Engineered a predictive fuel logger computing real-time km/liter efficiency and cost-per-kilometer metrics.',
                }
            ]
        },
        {
            year: 'Dec 2022 – Apr 2023',
            company: 'Aarksoft Webtech',
            location: 'Vadodara, Gujarat',
            role: 'Android Developer Intern',
            techTags: ['Java / Kotlin', 'Android SDK', 'WebSockets', 'REST APIs', 'Real-time Datastore'],
            colorClasses: {
                border: 'border-[#00DCE5]',
                text: 'text-[#00DCE5]',
                bgLight: 'bg-[#00DCE5]/10',
                bgHover: 'group-hover:bg-[#00DCE5]/10',
                borderHover: 'hover:border-[#00DCE5]/30',
                bgDot: 'bg-[#00DCE5]/50',
                borderBadge: 'border-[#00DCE5]/20'
            },
            highlights: [
                {
                    metric: '-30% Latency',
                    title: 'Real-Time Table Ordering Flows',
                    desc: 'Built full ordering apps for restaurant systems, completely replacing manual paper tickets with automated digital triggers.',
                },
                {
                    metric: 'Live Sync',
                    title: 'WebSocket Kitchen Synchronization',
                    desc: 'Wrote dynamic WebSocket listeners that instantly synchronized table tickets across customer screens, staff tablets, and kitchen monitors.',
                }
            ]
        }
    ];

    const handleScroll = () => {
        const container = containerRef.current;
        if (container) {
            const scrollLeft = container.scrollLeft;
            const clientWidth = container.clientWidth;
            // 88vw card + 24px gap — use exact card element width if possible
            const firstCard = container.firstElementChild as HTMLElement;
            const cardWidth = firstCard ? firstCard.offsetWidth + 24 : clientWidth * 0.88 + 24;
            const index = Math.round(scrollLeft / cardWidth);
            setActiveIndex(Math.max(0, Math.min(index, experiences.length - 1)));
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
                const cardWidth = firstCard ? firstCard.offsetWidth + 24 : container.clientWidth * 0.88 + 24;
                const maxScroll = container.scrollWidth - container.clientWidth;
                const nextScroll = container.scrollLeft + cardWidth;

                if (container.scrollLeft >= maxScroll - 20) {
                    container.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    container.scrollTo({ left: nextScroll, behavior: 'smooth' });
                }
            }, 4000);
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
            const cardWidth = firstCard ? firstCard.offsetWidth + 24 : container.clientWidth * 0.88 + 24;
            container.scrollTo({ left: index * cardWidth, behavior: 'smooth' });
            setActiveIndex(index);
        }
    };

    return (
        <section ref={addToRefs} className="px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto py-12 sm:py-12 md:py-16 reveal" id="work">

            {/* Section Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-16 gap-4">
                <div className="max-w-xl">
                    <h2 className="font-headline-lg text-[clamp(2.5rem,9vw,4.5rem)] text-[#00DCE5] text-glow leading-none font-extrabold tracking-tight">
                        EXPERIENCE
                    </h2>
                    <p className="text-[#b9caca] text-sm md:text-lg mt-4 leading-relaxed">
                        Tracking professional evolution through custom-engineered architectures and scalable digital solutions.
                    </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                    <div className="hidden md:block h-px w-24 lg:w-40 bg-gradient-to-r from-transparent to-white/20" />
                    <div className="text-[10px] font-label-code text-white/40 uppercase tracking-[0.3em] bg-white/5 px-4 py-2 rounded-full whitespace-nowrap">
                        Timeline // Case Highlights
                    </div>
                </div>
            </div>

            {/* Mobile: Horizontal Scroll | Desktop: Vertical Timeline */}
            <div
                ref={containerRef}
                className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar gap-5 py-4 px-1 pb-6 md:block md:space-y-16 md:border-l-2 md:border-white/10 md:ml-8 lg:ml-12 scroll-smooth"
            >
                {experiences.map((exp, idx) => (
                    <div
                        ref={addToRefs}
                        key={idx}
                        className="shrink-0 w-[88vw] sm:w-[76vw] snap-center md:w-auto relative md:pl-16 lg:pl-20 group reveal"
                    >
                        {/* Timeline Dot (Desktop) */}
                        <div className={`hidden md:block absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-[#0b1326] border-4 ${exp.colorClasses.border} group-hover:scale-150 transition-transform duration-500`} />

                        {/* Card */}
                        <div className={`glass-card p-5 sm:p-7 md:p-10 lg:p-14 rounded-2xl md:rounded-[36px] border border-white/5 ${exp.colorClasses.borderHover} transition-all duration-700 no-tilt relative overflow-hidden`}>
                            <div className={`absolute top-0 right-0 w-48 h-48 md:w-64 md:h-64 ${exp.colorClasses.bgLight} rounded-full blur-[60px] md:blur-[80px] -translate-y-1/2 translate-x-1/3 ${exp.colorClasses.bgHover} transition-colors duration-700 pointer-events-none`} />

                            <div className="relative z-10 flex flex-col xl:flex-row gap-8 xl:gap-16">
                                {/* Meta & Stack */}
                                <div className="xl:w-1/3 space-y-4 md:space-y-6">
                                    <span className={`inline-block px-4 py-1.5 ${exp.colorClasses.bgLight} ${exp.colorClasses.text} font-label-code rounded-full text-[10px] sm:text-xs font-bold border ${exp.colorClasses.borderBadge}`}>
                                        {exp.year}
                                    </span>
                                    <h3 className="text-xl sm:text-2xl md:text-4xl font-headline-md text-white font-extrabold tracking-tight">
                                        {exp.company}
                                    </h3>
                                    <p className={`${exp.colorClasses.text} font-bold text-sm md:text-xl`}>{exp.role}</p>
                                    <p className="text-white/40 text-xs md:text-sm font-medium">{exp.location}</p>

                                    <div className="pt-4 border-t border-white/5">
                                        <h4 className="text-white/30 text-[10px] font-label-code uppercase tracking-wider mb-3">Core Technology Stack</h4>
                                        <div className="flex flex-wrap gap-1.5">
                                            {exp.techTags.map(tag => (
                                                <span key={tag} className="px-2.5 py-1 bg-white/5 text-white/70 font-label-code text-[10px] rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Key Highlights */}
                                <div className="xl:w-2/3 space-y-4">
                                    <h4 className="text-white/30 text-[10px] font-label-code uppercase tracking-wider mb-3">Key Accomplishments</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {exp.highlights.map((item, i) => (
                                            <div key={i} className="p-4 md:p-6 bg-white/[0.02] border border-white/5 rounded-xl md:rounded-2xl flex flex-col gap-3 hover:bg-white/[0.04] transition-all duration-300">
                                                <span className={`inline-block self-start px-2.5 py-1 text-[10px] font-label-code font-bold rounded-md ${exp.colorClasses.bgLight} ${exp.colorClasses.text} border ${exp.colorClasses.borderBadge}`}>
                                                    {item.metric}
                                                </span>
                                                <h5 className="text-white font-bold text-sm leading-snug">{item.title}</h5>
                                                <p className="text-slate-400 text-xs leading-relaxed">{item.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination Dots (Mobile) */}
            <div className="flex justify-center items-center gap-2.5 mt-5 md:hidden">
                {experiences.map((_, i) => (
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
