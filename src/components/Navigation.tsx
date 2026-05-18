import { useState, useEffect } from 'react';

export const Navigation = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Lock body scroll when mobile menu is open
    useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const lenis = (window as any).lenis;
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            if (lenis) lenis.stop();
        } else {
            document.body.style.overflow = '';
            if (lenis) lenis.start();
        }
        return () => {
            document.body.style.overflow = '';
            if (lenis) lenis.start();
        };
    }, [isOpen]);

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        setIsOpen(false);

        // Small delay so the menu closes before scrolling
        setTimeout(() => {
            if (id === '') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
            const element = document.getElementById(id);
            if (element) {
                const offset = 80; // navbar height offset
                const top = element.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        }, 50);
    };

    const navItems = [
        { name: 'Experience', id: 'work' },
        { name: 'Projects', id: 'projects' },
        { name: 'Arsenal', id: 'skills' }
    ];

    return (
        <>
            <header className={`fixed top-0 w-full z-[250] transition-all duration-500 ${isScrolled || isOpen ? 'bg-[#070b13]/95 backdrop-blur-xl border-b border-white/5 shadow-[0_4px_30px_rgba(0,0,0,0.4)]' : 'bg-transparent'}`}>
                <nav className={`flex justify-between items-center px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto transition-all duration-500 ${isScrolled ? 'py-3 md:py-4' : 'py-5 md:py-8'}`}>
                    {/* Logo */}
                    <a
                        className="flex items-center gap-2 md:gap-3 text-xl md:text-3xl font-headline-md tracking-tighter hover:scale-[1.02] active:scale-95 transition-all duration-300 z-[201] relative"
                        href="#"
                        onClick={(e) => handleNavClick(e, '')}
                        aria-label="Go to top"
                    >
                        <svg className="w-7 h-7 md:w-9 md:h-9 filter drop-shadow-[0_0_8px_rgba(0,220,229,0.5)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <linearGradient id="logo-grad-nav" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#00DCE5" />
                                    <stop offset="50%" stopColor="#7000FF" />
                                    <stop offset="100%" stopColor="#FF007A" />
                                </linearGradient>
                            </defs>
                            <polygon points="50,5 90,28 90,72 50,95 10,72 10,28" stroke="url(#logo-grad-nav)" strokeWidth="5" fill="rgba(10, 15, 30, 0.4)" />
                            <g transform="translate(25, 23) scale(0.9)">
                                <path d="M10,5 L10,50" stroke="url(#logo-grad-nav)" strokeWidth="8" strokeLinecap="round" />
                                <path d="M10,5 L35,5" stroke="url(#logo-grad-nav)" strokeWidth="8" strokeLinecap="round" />
                                <path d="M10,24 L28,24" stroke="url(#logo-grad-nav)" strokeWidth="8" strokeLinecap="round" />
                                <path d="M35,5 L12,24 L38,50" stroke="url(#logo-grad-nav)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                            </g>
                        </svg>
                        <span className="font-extrabold text-white">F.KHAN</span><span className="text-[#00DCE5] font-extrabold">.dev _</span>
                    </a>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-10 lg:gap-12">
                        {navItems.map((item) => (
                            <a
                                key={item.name}
                                className="text-white/70 hover:text-[#00DCE5] transition-all font-medium text-sm tracking-widest uppercase relative group"
                                href={`#${item.id}`}
                                onClick={(e) => handleNavClick(e, item.id)}
                            >
                                {item.name}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#00DCE5] transition-all duration-300 group-hover:w-full"></span>
                            </a>
                        ))}
                        <a
                            href="/assets/resume.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-[#00DCE5] text-[#0b1326] px-6 py-2.5 rounded-full font-black hover:shadow-[0_0_30px_rgba(0,220,229,0.4)] hover:scale-105 transition-all text-sm tracking-wide"
                        >
                            Resume
                        </a>
                    </div>

                    {/* Mobile Hamburger Button */}
                    <button
                        className="md:hidden text-[#00DCE5] focus:outline-none z-[201] relative p-1 -mr-1"
                        onClick={() => setIsOpen(!isOpen)}
                        aria-label={isOpen ? 'Close Menu' : 'Open Menu'}
                        aria-expanded={isOpen}
                    >
                        <svg className="w-7 h-7 stroke-current fill-none transition-transform duration-300" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                            {isOpen ? (
                                <path d="M18 6L6 18M6 6l12 12" />
                            ) : (
                                <path d="M4 6h16M4 12h10M4 18h16" />
                            )}
                        </svg>
                    </button>
                </nav>
            </header>

            {/* Mobile Full-Screen Overlay Menu */}
            <div
                className={`fixed inset-0 z-[200] md:hidden transition-all duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                aria-hidden={!isOpen}
            >
                {/* Backdrop */}
                <div
                    className="absolute inset-0 bg-[#060e20]/95 backdrop-blur-2xl"
                    onClick={() => setIsOpen(false)}
                />

                {/* Glow Orbs */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-72 h-72 bg-[#00DCE5]/5 rounded-full blur-[80px] pointer-events-none" />
                <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-48 h-48 bg-purple-500/5 rounded-full blur-[60px] pointer-events-none" />

                {/* Menu Content */}
                <div
                    className={`relative z-10 flex flex-col items-center justify-center min-h-screen gap-2 px-6 transition-all duration-500 ${isOpen ? 'translate-y-0' : '-translate-y-8'}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Nav Links */}
                    <nav className="flex flex-col items-center gap-1 w-full max-w-sm">
                        {navItems.map((item, idx) => (
                            <a
                                key={item.name}
                                className="w-full text-center text-3xl font-extrabold text-white/80 hover:text-[#00DCE5] active:text-[#00DCE5] transition-all duration-300 py-5 px-6 rounded-2xl hover:bg-white/5 active:scale-95 tracking-tight"
                                href={`#${item.id}`}
                                onClick={(e) => handleNavClick(e, item.id)}
                                style={{ transitionDelay: isOpen ? `${idx * 60}ms` : '0ms' }}
                            >
                                {item.name}
                            </a>
                        ))}
                    </nav>

                    {/* Divider */}
                    <div className="w-32 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-4" />

                    {/* Resume CTA */}
                    <a
                        href="/assets/resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#00DCE5] text-[#0b1326] px-10 py-4 rounded-full font-black text-lg tracking-wide hover:shadow-[0_0_40px_rgba(0,220,229,0.5)] active:scale-95 transition-all duration-300 w-full max-w-xs text-center"
                        onClick={() => setIsOpen(false)}
                    >
                        View Resume
                    </a>

                    {/* Footer hint */}
                    <p className="text-white/20 text-xs font-label-code tracking-widest mt-8 uppercase">Tap outside to close</p>
                </div>
            </div>
        </>
    );
};
