interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Footer = ({ addToRefs }: Props) => {
    return (
        <footer id="footer" className="w-full pt-16 sm:pt-20 md:pt-40 pb-10 md:pb-20 bg-[#060e20] border-t border-white/5 overflow-hidden">
            <div className="max-w-container-max mx-auto px-5 sm:px-6 md:px-gutter">

                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-20 lg:gap-32 mb-10 md:mb-24">

                    {/* Left — CTA */}
                    <div ref={addToRefs} className="reveal space-y-5 md:space-y-8">
                        <h2 className="text-[clamp(2rem,8vw,5rem)] font-headline-lg text-[#00DCE5] tracking-tighter leading-none">
                            LETS SYNC_
                        </h2>
                        <p className="text-[#b9caca] text-sm sm:text-base md:text-xl max-w-md leading-relaxed">
                            Open to interesting opportunities and collaborations. Feel free to reach out.
                        </p>
                        <div className="space-y-2 md:space-y-3 pt-2">
                            {/* WhatsApp Contact — breaks gracefully on small screens */}
                            <a
                                className="block text-base sm:text-xl md:text-3xl lg:text-5xl font-headline-md text-white hover:text-[#00DCE5] transition-all underline decoration-[#00DCE5]/20 underline-offset-4 md:underline-offset-8 hover:decoration-[#00DCE5] break-all leading-tight"
                                href="https://wa.me/919054344299?text=Hi%20Fisal%2C%20I%20came%20across%20your%20portfolio%20and%20would%20like%20to%20connect"
                                target="_blank"
                                rel="noreferrer"
                            >
                                Message on WhatsApp ↗
                            </a>
                            {/* Email fallback */}
                            <a
                                href="mailto:fisalkhan.dev@gmail.com"
                                className="inline-block text-[#00DCE5] text-sm sm:text-base md:text-xl font-medium hover:text-white transition-colors"
                            >
                                fisalkhan.dev@gmail.com
                            </a>
                        </div>
                    </div>

                    {/* Right — Links */}
                    <div ref={addToRefs} className="grid grid-cols-2 gap-8 md:gap-12 lg:justify-items-end reveal" style={{ transitionDelay: '0.2s' }}>
                        <div className="space-y-5 md:space-y-8">
                            <h4 className="text-white/20 font-label-code uppercase tracking-[0.4em] text-[10px]">Navigation</h4>
                            <ul className="space-y-4 md:space-y-6 font-bold text-base md:text-lg">
                                <li><a className="hover:text-[#00DCE5] transition-colors" href="#">Home</a></li>
                                <li><a className="hover:text-[#00DCE5] transition-colors" href="#work">Experience</a></li>
                                <li><a className="hover:text-[#00DCE5] transition-colors" href="#projects">Projects</a></li>
                                <li><a className="hover:text-[#00DCE5] transition-colors" href="#skills">Arsenal</a></li>
                            </ul>
                        </div>
                        <div className="space-y-5 md:space-y-8">
                            <h4 className="text-white/20 font-label-code uppercase tracking-[0.4em] text-[10px]">Socials</h4>
                            <ul className="space-y-4 md:space-y-6 font-bold text-base md:text-lg">
                                <li><a className="hover:text-[#ecb1ff] transition-colors" href="https://linkedin.com/in/fisalkhan" target="_blank" rel="noreferrer">LinkedIn</a></li>
                                <li><a className="hover:text-[#ecb1ff] transition-colors" href="https://github.com/fisal-dev" target="_blank" rel="noreferrer">GitHub</a></li>
                                <li><a className="hover:text-[#ecb1ff] transition-colors" href="#">Twitter</a></li>
                                <li><a className="hover:text-[#ecb1ff] transition-colors" href="#">Instagram</a></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="flex flex-col-reverse sm:flex-row justify-between items-center pt-8 md:pt-16 border-t border-white/5 gap-5">
                    <div className="text-white/10 font-label-code text-[10px] tracking-[0.3em] uppercase text-center sm:text-left">
                        DESIGNED &amp; ENGINEERED BY FISAL KHAN © {new Date().getFullYear()}
                    </div>
                    <button
                        className="w-12 h-12 md:w-14 md:h-14 rounded-full border border-white/10 flex items-center justify-center text-white/30 hover:border-[#00DCE5] hover:text-[#00DCE5] transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,220,229,0.2)] shrink-0"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        aria-label="Scroll to top"
                    >
                        <span className="material-symbols-outlined text-lg md:text-xl">expand_less</span>
                    </button>
                </div>

            </div>
        </footer>
    );
};
