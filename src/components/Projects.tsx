interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Projects = ({ addToRefs }: Props) => {
    return (
        <section ref={addToRefs} className="px-6 md:px-gutter max-w-container-max mx-auto py-20 md:py-32 reveal" id="projects">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-10">
                <div className="max-w-xl">
                    <h2 className="font-headline-lg text-5xl md:text-7xl text-primary text-glow leading-none font-extrabold tracking-tight">FEATURED WORK</h2>
                    <p className="text-on-surface-variant text-base md:text-lg mt-6 leading-relaxed">Showcasing complex systems and high-performance landing pages built for scale.</p>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent mx-12 hidden md:block mb-6"></div>
                <div className="text-[10px] md:text-xs font-label-code text-white/40 uppercase tracking-[0.3em] mb-4 bg-white/5 px-4 py-2 rounded-full">Archive // Deployments</div>
            </div>
            
            <div className="space-y-16">

                {/* Client Landing Pages — ADX Media */}
                <div className="glass-card group relative bg-surface-container-lowest/20 rounded-[32px] md:rounded-[48px] overflow-hidden border border-white/5 hover:border-primary/30 transition-all duration-700">
                    <div className="flex flex-col lg:flex-row-reverse">
                        <div className="lg:w-2/5 aspect-video lg:aspect-auto overflow-hidden relative">
                            <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-30 transition-opacity z-10"></div>
                            <img alt="Client Landing Pages" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 grayscale group-hover:grayscale-0" src="/assets/project_adx_pages.png"/>
                        </div>
                        <div className="lg:w-3/5 p-8 md:p-16 space-y-8 flex flex-col justify-center">
                            <div>
                                <h3 className="text-3xl md:text-5xl font-headline-md text-white mb-4 group-hover:text-primary transition-colors font-bold tracking-tight">Client Landing Pages — ADX Media</h3>
                                <p className="text-primary font-label-code text-xs md:text-sm tracking-widest font-bold">React.js | Vite | Tailwind CSS | Razorpay | Meta Pixel | Cloudflare Pages</p>
                            </div>
                            <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-xs font-bold border border-primary/20">14 projects, 8 clients</div>
                            <ul className="space-y-4">
                                <li className="text-on-surface-variant text-base md:text-lg flex items-start gap-4">
                                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></span>
                                    <span>Delivered responsive, cross-browser-compatible landing pages for ad tech clients across diverse verticals.</span>
                                </li>
                                <li className="text-on-surface-variant text-base md:text-lg flex items-start gap-4">
                                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></span>
                                    <span>Sites include: aiworkforce.co.in, apex-quant.in, quantaxis.in, legacypath.in, fm4.co.in, novablock.co.in.</span>
                                </li>
                                <li className="text-on-surface-variant text-base md:text-lg flex items-start gap-4">
                                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0"></span>
                                    <span>Integrated payment gateways, ad conversion tracking, and lightweight CRM data pipelines for each client.</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                                {/* Vehicle Maintenance Tracker */}
                <div className="glass-card group relative bg-surface-container-lowest/20 rounded-[32px] md:rounded-[48px] overflow-hidden border border-white/5 hover:border-secondary/30 transition-all duration-700">
                    <div className="flex flex-col lg:flex-row">
                        <div className="lg:w-2/5 aspect-video lg:aspect-auto overflow-hidden relative">
                            <div className="absolute inset-0 bg-secondary/20 opacity-0 group-hover:opacity-30 transition-opacity z-10"></div>
                            <img alt="Vehicle Tracker" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" src="/assets/project_vehicle_tracker.png"/>
                        </div>
                        <div className="lg:w-3/5 p-8 md:p-16 space-y-8 flex flex-col justify-center">
                            <div>
                                <h3 className="text-3xl md:text-5xl font-headline-md text-white mb-4 group-hover:text-secondary transition-colors font-bold tracking-tight">Vehicle Maintenance Tracker</h3>
                                <p className="text-secondary font-label-code text-xs md:text-sm tracking-widest font-bold">MERN Stack | Redux | React Query | Express.js | MongoDB</p>
                            </div>
                            <ul className="space-y-4">
                                <li className="text-on-surface-variant text-base md:text-lg flex items-start gap-4">
                                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-secondary/50 shrink-0"></span>
                                    <span>Full-stack web application for managing vehicle service records, complaints, and invoices with multi-role access control.</span>
                                </li>
                                <li className="text-on-surface-variant text-base md:text-lg flex items-start gap-4">
                                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-secondary/50 shrink-0"></span>
                                    <span>Features: vehicle profiles, service history, invoice management, role-based routing (Admin / Manager / Owner).</span>
                                </li>
                                <li className="text-on-surface-variant text-base md:text-lg flex items-start gap-4">
                                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-secondary/50 shrink-0"></span>
                                    <span>Improved tracking efficiency by 40%; built using agile sprints with full GitHub version control.</span>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                
            </div>
        </section>
    );
};
