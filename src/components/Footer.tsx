interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Footer = ({ addToRefs }: Props) => {
    return (
        <footer id="footer" className="relative w-full pt-8 pb-6 md:pb-6 bg-[#060e20]/85 border-t border-white/5 overflow-hidden">
            {/* Cyber Grid Background */}
            <div className="absolute inset-0 z-0 opacity-[0.03] cyber-grid pointer-events-none" />

            {/* Elegant atmospheric background lighting */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-30" aria-hidden="true">
                <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-[#00DCE5]/10 blur-[120px]" />
                <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-[#ecb1ff]/8 blur-[120px]" />
            </div>

            <div className="relative z-10 max-w-container-max mx-auto px-5 sm:px-6 md:px-gutter">

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20 lg:gap-32 mb-6 md:mb-12">

                    {/* Left — CTA */}
                    <div ref={addToRefs} className="reveal space-y-6 md:space-y-8">
                        <div>
                            <h2 className="text-[clamp(2.5rem,8vw,5.5rem)] font-headline-lg text-[#00DCE5] text-glow tracking-tighter leading-none font-black mb-4">
                                LETS SYNC_
                            </h2>
                            <p className="text-[#b9caca] text-sm sm:text-base md:text-xl max-w-md leading-relaxed">
                                Open to interesting opportunities and collaborations. Feel free to reach out.
                            </p>
                        </div>
                        
                        <div className="space-y-4 max-w-md">
                            {/* WhatsApp Direct Line Card */}
                            <a
                                className="group relative block p-5 rounded-2xl glass-card border border-white/5 hover:border-[#00DCE5]/30 hover:shadow-[0_0_30px_rgba(0,220,229,0.12)] transition-all duration-300 overflow-hidden"
                                href="https://wa.me/919054344299?text=Hi%20Fisal%2C%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {/* Gradient hover sheen */}
                                <div className="absolute inset-0 bg-gradient-to-r from-[#00DCE5]/0 via-[#00DCE5]/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                                
                                <div className="relative z-10 flex items-center justify-between gap-4">
                                    <div className="space-y-1">
                                        <div className="font-label-code text-[10px] text-[#00DCE5] uppercase tracking-widest flex items-center gap-1.5">
                                            <span className="relative flex h-1.5 w-1.5">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00DCE5] opacity-75" />
                                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00DCE5]" />
                                            </span>
                                            Direct Line
                                        </div>
                                        <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-[#00DCE5] transition-colors leading-tight">
                                            Message on WhatsApp
                                        </h3>
                                    </div>
                                    <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/50 group-hover:border-[#00DCE5]/50 group-hover:text-[#00DCE5] group-hover:scale-105 transition-all duration-300 shrink-0 bg-[#0b1326]/50">
                                        <span className="material-symbols-outlined text-lg transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">arrow_outward</span>
                                    </div>
                                </div>
                            </a>

                            {/* Email Badge Link */}
                            <div>
                                <a
                                    href="mailto:fisalkhan.dev@gmail.com"
                                    className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-white/5 bg-[#0b1326]/30 hover:border-[#ecb1ff]/30 hover:bg-[#0b1326]/60 transition-all duration-300 text-xs sm:text-sm text-white/60 hover:text-[#ecb1ff]"
                                >
                                    <span className="font-label-code text-[9px] text-white/30 group-hover:text-[#ecb1ff] transition-colors">// EMAIL</span>
                                    <span className="font-medium">fisalkhan.dev@gmail.com</span>
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Right — Links */}
                    <div ref={addToRefs} className="grid grid-cols-2 gap-8 md:gap-12 lg:justify-items-end reveal" style={{ transitionDelay: '0.2s' }}>
                        <div className="space-y-5 md:space-y-8">
                            <div>
                                <h4 className="text-white/40 font-label-code uppercase tracking-[0.4em] text-[10px] flex items-center gap-1.5 mb-1.5">
                                    Navigation <span className="w-1 h-1 rounded-full bg-[#00DCE5] animate-pulse" />
                                </h4>
                                <div className="w-8 h-[1px] bg-gradient-to-r from-[#00DCE5]/40 to-transparent" />
                            </div>
                            <ul className="space-y-3.5 md:space-y-5 font-bold text-base md:text-lg">
                                <li>
                                    <a className="group flex items-center gap-2 text-white/80 hover:text-[#00DCE5] transition-all duration-300 transform hover:translate-x-1.5" href="#">
                                        <span className="font-label-code text-[10px] text-white/20 group-hover:text-[#00DCE5] transition-colors">/</span>
                                        <span>Home</span>
                                    </a>
                                </li>
                                <li>
                                    <a className="group flex items-center gap-2 text-white/80 hover:text-[#00DCE5] transition-all duration-300 transform hover:translate-x-1.5" href="#work">
                                        <span className="font-label-code text-[10px] text-white/20 group-hover:text-[#00DCE5] transition-colors">/</span>
                                        <span>Experience</span>
                                    </a>
                                </li>
                                <li>
                                    <a className="group flex items-center gap-2 text-white/80 hover:text-[#00DCE5] transition-all duration-300 transform hover:translate-x-1.5" href="#projects">
                                        <span className="font-label-code text-[10px] text-white/20 group-hover:text-[#00DCE5] transition-colors">/</span>
                                        <span>Projects</span>
                                    </a>
                                </li>
                                <li>
                                    <a className="group flex items-center gap-2 text-white/80 hover:text-[#00DCE5] transition-all duration-300 transform hover:translate-x-1.5" href="#skills">
                                        <span className="font-label-code text-[10px] text-white/20 group-hover:text-[#00DCE5] transition-colors">/</span>
                                        <span>Arsenal</span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                        <div className="space-y-5 md:space-y-8">
                            <div>
                                <h4 className="text-white/40 font-label-code uppercase tracking-[0.4em] text-[10px] flex items-center gap-1.5 mb-1.5">
                                    Socials <span className="w-1 h-1 rounded-full bg-[#ecb1ff] animate-pulse" />
                                </h4>
                                <div className="w-8 h-[1px] bg-gradient-to-r from-[#ecb1ff]/40 to-transparent" />
                            </div>
                            <ul className="space-y-3.5 md:space-y-5 font-bold text-base md:text-lg">
                                <li>
                                    <a className="group flex items-center gap-2 text-white/80 hover:text-[#ecb1ff] transition-all duration-300 transform hover:translate-x-1.5" href="https://linkedin.com/in/fisalkhan" target="_blank" rel="noreferrer">
                                        <span className="font-label-code text-[10px] text-white/20 group-hover:text-[#ecb1ff] transition-colors">//</span>
                                        <span>LinkedIn</span>
                                    </a>
                                </li>
                                <li>
                                    <a className="group flex items-center gap-2 text-white/80 hover:text-[#ecb1ff] transition-all duration-300 transform hover:translate-x-1.5" href="https://github.com/fisal-dev" target="_blank" rel="noreferrer">
                                        <span className="font-label-code text-[10px] text-white/20 group-hover:text-[#ecb1ff] transition-colors">//</span>
                                        <span>GitHub</span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="flex flex-col-reverse sm:flex-row justify-between items-center pt-4 md:pt-4 border-t border-white/5 gap-5">
                    <div className="text-white/40 font-label-code text-[10px] tracking-[0.3em] uppercase text-center sm:text-left">
                        DESIGNED &amp; ENGINEERED BY FISAL KHAN © {new Date().getFullYear()}
                    </div>
                    <button
                        className="group relative w-12 h-12 md:w-14 md:h-14 rounded-full border border-white/10 flex items-center justify-center text-white/30 hover:border-[#00DCE5] hover:text-[#00DCE5] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,220,229,0.2)] shrink-0 bg-[#0b1326]/50"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        aria-label="Scroll to top"
                    >
                        <div className="absolute -inset-1 rounded-full border border-[#00DCE5]/0 group-hover:border-[#00DCE5]/20 group-hover:scale-110 transition-all duration-500 animate-ping opacity-0 group-hover:opacity-100" />
                        <span className="material-symbols-outlined text-lg md:text-xl transform group-hover:-translate-y-1 transition-all duration-300">expand_less</span>
                    </button>
                </div>

            </div>
        </footer>
    );
};
