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

    // Helper function for smooth scrolling
    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        setIsOpen(false); // Close mobile drawer if open
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const navItems = [
        { name: 'Experience', id: 'work' },
        { name: 'Projects', id: 'projects' },
        { name: 'Arsenal', id: 'skills' }
    ];

    return (
        <header className={`fixed top-0 w-full z-[100] transition-all duration-500 ${isScrolled || isOpen ? 'bg-background/95 backdrop-blur-xl border-b border-white/5' : 'bg-background/0 backdrop-blur-0'}`}>
            <nav className={`flex justify-between items-center px-6 md:px-gutter max-w-container-max mx-auto transition-all duration-500 ${isScrolled ? 'py-4' : 'py-8'}`}>
                <a className="text-3xl font-headline-md text-primary tracking-tighter" href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                    F.KHAN<span className="text-secondary">_</span>
                </a>
                
                {/* Desktop Menu */}
                <div className="hidden md:flex items-center gap-12">
                    {navItems.map((item) => (
                        <a 
                            key={item.name} 
                            className="text-on-surface/70 hover:text-primary transition-all font-medium text-sm tracking-widest uppercase relative group" 
                            href={`#${item.id}`}
                            onClick={(e) => handleNavClick(e, item.id)}
                        >
                            {item.name}
                            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
                        </a>
                    ))}
                    <a 
                        href="/assets/resume.pdf" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="bg-primary text-background px-8 py-2.5 rounded-full font-bold hover:shadow-[0_0_30px_rgba(0,220,229,0.4)] hover:scale-105 transition-all text-center flex items-center justify-center"
                    >
                        Resume
                    </a>
                </div>
                
                {/* Mobile Menu Button */}
                <button 
                    className="md:hidden text-primary focus:outline-none z-[110]"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-label="Toggle Menu"
                >
                    <svg className="w-8 h-8 stroke-current fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        {isOpen ? (
                            <path d="M18 6L6 18M6 6l12 12" />
                        ) : (
                            <path d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </nav>

            {/* Responsive Mobile Drawer Menu */}
            <div className={`fixed inset-0 bg-background/98 z-[100] md:hidden flex flex-col justify-center items-center gap-10 transition-all duration-500 ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'}`}>
                <div className="flex flex-col items-center gap-8">
                    {navItems.map((item) => (
                        <a 
                            key={item.name} 
                            className="text-2xl font-headline-md text-on-surface/80 hover:text-primary transition-all font-medium tracking-widest uppercase"
                            href={`#${item.id}`}
                            onClick={(e) => handleNavClick(e, item.id)}
                        >
                            {item.name}
                        </a>
                    ))}
                    <a 
                        href="/assets/resume.pdf" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="bg-primary text-background px-10 py-3 rounded-full font-bold text-lg hover:shadow-[0_0_30px_rgba(0,220,229,0.4)] hover:scale-105 transition-all mt-6 text-center flex items-center justify-center"
                        onClick={() => setIsOpen(false)}
                    >
                        Resume
                    </a>
                </div>
            </div>
        </header>
    );
};
