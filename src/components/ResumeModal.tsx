import { useEffect, useState } from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export const ResumeModal = ({ isOpen, onClose }: Props) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const check = () => setIsMobile(window.innerWidth < 768 || navigator.maxTouchPoints > 0);
        check();
        window.addEventListener('resize', check);
        return () => window.removeEventListener('resize', check);
    }, []);

    // Lock body scroll when modal is open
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

    // Close on Escape key
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6" role="dialog" aria-modal="true" aria-label="Resume Viewer">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-[#060e20]/95 backdrop-blur-xl"
                onClick={onClose}
            />

            {/* Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#00DCE5]/8 rounded-full blur-[100px] pointer-events-none z-0" />

            {/* Modal Container */}
            <div className="relative z-10 w-full sm:max-w-4xl bg-[#0a0f1e]/98 border border-white/10 rounded-t-[28px] sm:rounded-[32px] md:rounded-[40px] shadow-[0_-20px_60px_rgba(0,0,0,0.8)] sm:shadow-[0_30px_70px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[95dvh] sm:max-h-[90vh]">

                {/* Header */}
                <div className="flex justify-between items-center px-5 py-4 sm:px-8 sm:py-5 md:px-10 border-b border-white/5 bg-white/[0.01] shrink-0">
                    <div>
                        <h3 className="text-base sm:text-xl md:text-2xl font-headline-md text-white font-extrabold tracking-tight flex items-center gap-2 sm:gap-3">
                            CURRICULUM VITAE
                            <span className="text-[10px] sm:text-xs font-label-code text-[#00DCE5] bg-[#00DCE5]/10 px-2.5 py-1 rounded-md border border-[#00DCE5]/20">
                                PDF
                            </span>
                        </h3>
                        <p className="text-white/40 text-[10px] sm:text-xs mt-0.5 hidden sm:block">
                            Interactive digital CV // Direct Recruitment Access
                        </p>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* Download Button */}
                        <a
                            href="/assets/resume.pdf"
                            download="Fisal_Khan_Resume.pdf"
                            className="bg-[#00DCE5]/10 hover:bg-[#00DCE5]/20 text-[#00DCE5] border border-[#00DCE5]/20 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-bold text-[10px] sm:text-sm tracking-wide transition-all hover:scale-105 flex items-center gap-1.5"
                        >
                            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-none stroke-current shrink-0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                            </svg>
                            <span className="hidden sm:inline">DOWNLOAD</span>
                            <span className="sm:hidden">Save</span>
                        </a>

                        {/* Open in new tab (mobile-friendly alternative to iframe) */}
                        <a
                            href="/assets/resume.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-bold text-[10px] sm:text-sm transition-all hover:scale-105 hidden sm:flex items-center gap-1.5"
                        >
                            <svg className="w-3.5 h-3.5 fill-none stroke-current shrink-0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
                            </svg>
                            Open
                        </a>

                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 flex items-center justify-center transition-all hover:rotate-90 duration-300"
                            aria-label="Close Resume Modal"
                        >
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 stroke-current fill-none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-hidden p-3 sm:p-5 md:p-8 bg-[#070b14]/60">
                    {isMobile ? (
                        /* Mobile — Show a clean download/open card instead of broken iframe */
                        <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-6 px-4 py-10">
                            <div className="w-20 h-20 rounded-2xl bg-[#00DCE5]/10 border border-[#00DCE5]/20 flex items-center justify-center">
                                <svg className="w-10 h-10 fill-none stroke-[#00DCE5]" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-white font-extrabold text-xl mb-2">Fisal Khan — Resume</h4>
                                <p className="text-white/40 text-sm max-w-xs leading-relaxed">
                                    PDF viewers don't work great on mobile browsers. Open in a new tab or download directly.
                                </p>
                            </div>
                            <div className="flex flex-col w-full max-w-xs gap-3">
                                <a
                                    href="/assets/resume.pdf"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full py-3.5 bg-[#00DCE5] text-[#0b1326] font-black rounded-xl text-sm tracking-wide hover:shadow-[0_0_30px_rgba(0,220,229,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4 fill-none stroke-current shrink-0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3" />
                                    </svg>
                                    Open in Browser
                                </a>
                                <a
                                    href="/assets/resume.pdf"
                                    download="Fisal_Khan_Resume.pdf"
                                    className="w-full py-3.5 bg-white/5 text-white/80 border border-white/10 font-bold rounded-xl text-sm tracking-wide active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    <svg className="w-4 h-4 fill-none stroke-current shrink-0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                                    </svg>
                                    Download PDF
                                </a>
                                <button
                                    onClick={onClose}
                                    className="w-full py-3.5 mt-2 bg-transparent text-white/50 hover:text-white font-bold rounded-xl text-sm tracking-wide active:scale-95 transition-all flex items-center justify-center"
                                >
                                    Close Window
                                </button>
                            </div>
                        </div>
                    ) : (
                        /* Desktop — PDF iframe */
                        <div className="relative w-full h-[65vh] lg:h-[72vh] rounded-xl md:rounded-2xl bg-[#060a13] border border-white/5 overflow-hidden shadow-inner">
                            {/* IDM Fallback */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 gap-4 z-0">
                                <div className="w-14 h-14 rounded-full bg-[#00DCE5]/10 flex items-center justify-center">
                                    <svg className="w-7 h-7 fill-none stroke-[#00DCE5]" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                    </svg>
                                </div>
                                <h4 className="text-white font-extrabold text-base">Download Manager Intercepted?</h4>
                                <p className="text-white/40 text-xs max-w-sm leading-relaxed">
                                    If the PDF viewer is blank, a download utility (like{' '}
                                    <span className="text-[#00DCE5] font-semibold">IDM</span>) captured the file.
                                </p>
                                <div className="text-xs font-label-code text-[#00DCE5] bg-[#00DCE5]/10 border border-[#00DCE5]/20 px-4 py-2 rounded-lg">
                                    Hold <kbd className="bg-white/10 px-1.5 py-0.5 rounded font-bold text-white">ALT</kbd> while clicking Resume to bypass IDM
                                </div>
                            </div>
                            {/* PDF iframe */}
                            <iframe
                                src="/assets/resume.pdf#toolbar=1&navpanes=0&scrollbar=1"
                                className="absolute inset-0 w-full h-full rounded-2xl border-none z-10"
                                title="Fisal Khan Resume PDF"
                                style={{ colorScheme: 'dark' }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
