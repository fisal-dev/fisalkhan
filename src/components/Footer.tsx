interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Footer = ({ addToRefs }: Props) => {
    return (
        <footer className="w-full pt-40 pb-20 bg-surface-container-lowest border-t border-white/5 overflow-hidden">
            <div className="max-w-container-max mx-auto px-gutter">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-32 mb-32">
                    <div ref={addToRefs} className="reveal">
                        <h2 className="text-7xl font-headline-lg text-primary mb-10 tracking-tighter leading-none">LETS SYNC_</h2>
                        <p className="text-on-surface-variant text-2xl mb-16 max-w-md leading-relaxed">Looking for a developer who speaks the language of high-end digital design? Let's build something extraordinary.</p>
                        <a className="text-4xl md:text-6xl font-headline-md text-white hover:text-primary transition-all underline decoration-primary/20 underline-offset-[16px] hover:decoration-primary" href="mailto:fisalkhan.dev@gmail.com">fisalkhan.dev@gmail.com</a>
                    </div>
                    <div ref={addToRefs} className="grid grid-cols-2 gap-16 lg:justify-items-end reveal" style={{transitionDelay: '0.2s'}}>
                        <div className="space-y-8">
                            <h4 className="text-white/20 font-label-code uppercase tracking-[0.4em] text-xs">Navigation</h4>
                            <ul className="space-y-6 font-bold text-lg">
                                <li><a className="hover:text-primary transition-colors" href="#">Home</a></li>
                                <li><a className="hover:text-primary transition-colors" href="#work">Experience</a></li>
                                <li><a className="hover:text-primary transition-colors" href="#projects">Projects</a></li>
                                <li><a className="hover:text-primary transition-colors" href="#skills">Arsenal</a></li>
                            </ul>
                        </div>
                        <div className="space-y-8">
                            <h4 className="text-white/20 font-label-code uppercase tracking-[0.4em] text-xs">Socials</h4>
                            <ul className="space-y-6 font-bold text-lg">
                                <li><a className="hover:text-secondary transition-colors" href="https://linkedin.com/in/fisalkhan" target="_blank" rel="noreferrer">LinkedIn</a></li>
                                <li><a className="hover:text-secondary transition-colors" href="https://github.com/fisal-dev" target="_blank" rel="noreferrer">GitHub</a></li>
                                <li><a className="hover:text-secondary transition-colors" href="#">Twitter</a></li>
                                <li><a className="hover:text-secondary transition-colors" href="#">Instagram</a></li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col md:flex-row justify-between items-center pt-20 border-t border-white/5 gap-10">
                    <div className="text-white/10 font-label-code text-xs tracking-[0.3em] uppercase">
                        DESIGNED & ENGINEERED BY FISAL KHAN © {new Date().getFullYear()}
                    </div>
                    <div className="flex gap-6">
                        <button className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center text-white/30 hover:border-primary hover:text-primary transition-all cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
                            <span className="material-symbols-outlined text-xl">expand_less</span>
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
};
