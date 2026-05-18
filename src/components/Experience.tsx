interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Experience = ({ addToRefs }: Props) => {
    const experiences = [
        {
            year: 'Feb 2025 – Present',
            company: 'ADX',
            location: 'Bengaluru (Hybrid)',
            role: 'React Developer',
            techTags: ['React.js', 'Vite', 'Tailwind', 'Razorpay', 'Meta Pixel', 'Cloudflare Pages', 'GTM', 'Google Sheets API'],
            colorClasses: {
                border: 'border-primary',
                text: 'text-primary',
                bgLight: 'bg-primary/10',
                bgHover: 'group-hover:bg-primary/10',
                borderHover: 'hover:border-primary/30',
                bgDot: 'bg-primary/50',
                borderBadge: 'border-primary/20'
            },
            highlights: [
                {
                    metric: '14+ Apps',
                    title: 'High-Performance Web Deployments',
                    desc: 'Delivered fully responsive, cross-browser-compatible client sites—including aiworkforce.co.in, apex-quant.in, legacypath.in, and fm4.co.in—powered by Vite + React and deployed on Cloudflare Pages.',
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
            techTags: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Redux Toolkit', 'React Query', 'RESTful APIs', 'Git'],
            colorClasses: {
                border: 'border-secondary',
                text: 'text-secondary',
                bgLight: 'bg-secondary/10',
                bgHover: 'group-hover:bg-secondary/10',
                borderHover: 'hover:border-secondary/30',
                bgDot: 'bg-secondary/50',
                borderBadge: 'border-secondary/20'
            },
            highlights: [
                {
                    metric: '+40% Speed',
                    title: 'MERN Vehicle Tracker Core',
                    desc: 'Designed a database-driven scheduling platform to automate vehicle history logs, service claims, and invoice billing records.',
                },
                {
                    metric: 'Multi-Role',
                    title: 'Role-Based Authorization & Gates',
                    desc: 'Implemented custom middleware, JWT tokens, and route guards to restrict dashboards among Admins, Managers, and Owners.',
                },
                {
                    metric: 'Ultra Cache',
                    title: 'Global State & Cache Management',
                    desc: 'Leveraged Redux Toolkit alongside React Query for seamless asynchronous server sync, data polling, and caching controls.',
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
                border: 'border-primary',
                text: 'text-primary',
                bgLight: 'bg-primary/10',
                bgHover: 'group-hover:bg-primary/10',
                borderHover: 'hover:border-primary/30',
                bgDot: 'bg-primary/50',
                borderBadge: 'border-primary/20'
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

    return (
        <section ref={addToRefs} className="px-6 md:px-gutter max-w-container-max mx-auto py-20 md:py-32 reveal" id="work">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-10">
                <div className="max-w-xl">
                    <h2 className="font-headline-lg text-5xl md:text-7xl text-primary text-glow leading-none font-extrabold tracking-tight">EXPERIENCE</h2>
                    <p className="text-on-surface-variant text-base md:text-lg mt-6 leading-relaxed">Tracking professional evolution through custom-engineered architectures and scalable digital solutions.</p>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent mx-12 hidden md:block mb-6"></div>
                <div className="text-[10px] md:text-xs font-label-code text-white/40 uppercase tracking-[0.3em] mb-4 bg-white/5 px-4 py-2 rounded-full">Timeline // Case Highlights</div>
            </div>
            
            <div className="relative border-l-2 border-white/10 ml-4 md:ml-10 space-y-24">
                {experiences.map((exp, idx) => (
                    <div ref={addToRefs} key={idx} className="relative pl-8 md:pl-20 group reveal">
                        <div className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full bg-background border-4 ${exp.colorClasses.border} group-hover:scale-150 transition-transform duration-500 shadow-[0_0_15px_currentColor] ${exp.colorClasses.text}`}></div>
                        
                        <div className={`glass-card p-8 md:p-14 rounded-[32px] md:rounded-[40px] border border-white/5 ${exp.colorClasses.borderHover} transition-all duration-700 hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] no-tilt relative overflow-hidden`}>
                            <div className={`absolute top-0 right-0 w-64 h-64 ${exp.colorClasses.bgLight} rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 ${exp.colorClasses.bgHover} transition-colors duration-700`}></div>
                            
                            <div className="relative z-10 flex flex-col xl:flex-row gap-12 xl:gap-16">
                                {/* Left Side: Meta info & Tech Stack */}
                                <div className="xl:w-1/3 space-y-6">
                                    <span className={`inline-block px-5 py-2 ${exp.colorClasses.bgLight} ${exp.colorClasses.text} font-label-code rounded-full text-xs font-bold border ${exp.colorClasses.borderBadge}`}>
                                        {exp.year}
                                    </span>
                                    <h3 className="text-3xl md:text-4xl font-headline-md text-white font-extrabold tracking-tight">{exp.company}</h3>
                                    <p className={`${exp.colorClasses.text} font-bold text-lg md:text-xl`}>{exp.role}</p>
                                    <p className="text-white/40 text-sm font-medium">{exp.location}</p>
                                    
                                    <div className="pt-6 border-t border-white/5">
                                        <h4 className="text-white/30 text-xs font-label-code uppercase tracking-wider mb-4">Core Technology Stack</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {exp.techTags.map(tag => (
                                                <span key={tag} className="px-3 py-1 bg-white/5 text-white/70 font-label-code text-[11px] rounded-lg border border-white/5 hover:bg-white/10 transition-colors">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side: Visual Case highlights */}
                                <div className="xl:w-2/3 space-y-6">
                                    <h4 className="text-white/30 text-xs font-label-code uppercase tracking-wider mb-2">Key Accomplishments</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {exp.highlights.map((item, i) => (
                                            <div key={i} className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col justify-between hover:bg-white/[0.04] transition-all duration-300">
                                                <div className="space-y-3">
                                                    <span className={`inline-block px-3 py-1 text-[10px] font-label-code font-bold rounded-md ${exp.colorClasses.bgLight} ${exp.colorClasses.text} border ${exp.colorClasses.borderBadge}`}>
                                                        {item.metric}
                                                    </span>
                                                    <h5 className="text-white font-bold text-base leading-snug">{item.title}</h5>
                                                    <p className="text-slate-400 text-xs md:text-sm leading-relaxed">{item.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};
