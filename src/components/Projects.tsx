interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Projects = ({ addToRefs }: Props) => {
    return (
        <section ref={addToRefs} className="px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto py-20 sm:py-24 md:py-32 reveal" id="projects">

            {/* Section Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 md:mb-20 gap-4">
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

            <div className="space-y-10 md:space-y-16">

                {/* Project 1 — ADX Landing Pages */}
                <div className="glass-card group relative bg-[#060e20]/20 rounded-[24px] sm:rounded-[32px] md:rounded-[48px] overflow-hidden border border-white/5 hover:border-[#00DCE5]/30 transition-all duration-700">
                    <div className="flex flex-col lg:flex-row-reverse">
                        {/* Image */}
                        <div className="lg:w-2/5 aspect-video lg:aspect-auto overflow-hidden relative min-h-[200px]">
                            <div className="absolute inset-0 bg-[#00DCE5]/20 opacity-0 group-hover:opacity-30 transition-opacity z-10 pointer-events-none" />
                            <img
                                alt="Client Landing Pages — ADX Media"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 grayscale group-hover:grayscale-0"
                                src="/assets/project_adx_pages.png"
                            />
                        </div>
                        {/* Content */}
                        <div className="lg:w-3/5 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center gap-4 md:gap-6">
                            <div>
                                <h3 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-headline-md text-white mb-2 md:mb-3 group-hover:text-[#00DCE5] transition-colors font-bold tracking-tight leading-tight">
                                    Client Landing Pages — ADX Media
                                </h3>
                                <p className="text-[#00DCE5] font-label-code text-[10px] sm:text-xs tracking-widest font-bold">
                                    React.js | Vite | Tailwind CSS | Razorpay | Meta Pixel | Cloudflare Pages
                                </p>
                            </div>
                            <div className="inline-block self-start px-3 py-1 bg-[#00DCE5]/10 text-[#00DCE5] rounded-full text-xs font-bold border border-[#00DCE5]/20">
                                14 projects, 8 clients
                            </div>
                            <ul className="space-y-3">
                                {[
                                    'Delivered responsive, cross-browser-compatible landing pages for ad tech clients across diverse verticals.',
                                    'Sites include: aiworkforce.co.in, apex-quant.in, quantaxis.in, legacypath.in, fm4.co.in, novablock.co.in.',
                                    'Integrated payment gateways, ad conversion tracking, and lightweight CRM data pipelines for each client.'
                                ].map((point, i) => (
                                    <li key={i} className="text-[#b9caca] text-sm md:text-base flex items-start gap-3">
                                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#00DCE5]/50 shrink-0" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Project 2 — Vehicle Tracker */}
                <div className="glass-card group relative bg-[#060e20]/20 rounded-[24px] sm:rounded-[32px] md:rounded-[48px] overflow-hidden border border-white/5 hover:border-[#ecb1ff]/30 transition-all duration-700">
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
        </section>
    );
};
