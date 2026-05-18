interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export const ResumeModal = ({ isOpen, onClose }: Props) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-6">
            {/* Backdrop blur overlay */}
            <div 
                className="absolute inset-0 bg-background/90 backdrop-blur-xl transition-opacity duration-500 cursor-zoom-out"
                onClick={onClose}
            />

            {/* Glowing blur effects inside modal */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

            {/* Floating Glass Container */}
            <div className="relative z-10 w-full max-w-5xl bg-[#0a0f1e]/95 border border-white/10 rounded-[32px] md:rounded-[40px] shadow-[0_30px_70px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[92vh] animate-float-hero">
                
                {/* Modal Header */}
                <div className="flex justify-between items-center px-6 py-5 md:px-10 border-b border-white/5 bg-white/[0.01]">
                    <div>
                        <h3 className="text-xl md:text-2xl font-headline-md text-white font-extrabold tracking-tight flex items-center gap-3">
                            CURRICULUM VITAE
                            <span className="text-xs font-label-code text-primary bg-primary/10 px-3 py-1 rounded-md border border-primary/20">PDF VIEWER</span>
                        </h3>
                        <p className="text-white/40 text-xs mt-1 hidden sm:block">Interactive digital CV // Direct Recruitment Access</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        {/* Direct Download PDF Button */}
                        <a 
                            href="/assets/resume.pdf" 
                            download="Fisal_Khan_Resume.pdf"
                            className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-5 py-2.5 rounded-xl font-bold text-xs md:text-sm tracking-wide transition-all hover:scale-105 flex items-center gap-2"
                        >
                            <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
                            </svg>
                            DOWNLOAD
                        </a>

                        {/* Close Button */}
                        <button 
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-primary border border-white/10 flex items-center justify-center transition-all hover:rotate-90"
                            aria-label="Close Modal"
                        >
                            <svg className="w-6 h-6 stroke-current fill-none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                </div>

                {/* PDF Viewer Body */}
                <div className="p-4 md:p-8 flex-1 overflow-hidden bg-background/50">
                    <div className="relative w-full h-[70vh] md:h-[75vh] rounded-2xl bg-[#060a13] border border-white/5 overflow-hidden shadow-inner flex items-center justify-center">
                        
                        {/* Smart Fallback Layer (Visible only if iframe is empty/intercepted by download managers like IDM) */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 md:p-12 space-y-4 z-0">
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
                                <svg className="w-8 h-8 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                    <polyline points="14 2 14 8 20 8"></polyline>
                                    <line x1="16" y1="13" x2="8" y2="13"></line>
                                    <line x1="16" y1="17" x2="8" y2="17"></line>
                                    <polyline points="10 9 9 9 8 9"></polyline>
                                </svg>
                            </div>
                            <h4 className="text-white font-extrabold text-base md:text-lg">Download Manager Intercepted?</h4>
                            <p className="text-white/40 text-xs md:text-sm max-w-md leading-relaxed">
                                If the PDF viewer is blank, a download utility (like <span className="text-primary font-semibold">Internet Download Manager</span>) captured the file. 
                            </p>
                            <div className="text-[11px] md:text-xs font-label-code text-primary bg-primary/10 border border-primary/20 px-4 py-2 rounded-lg max-w-sm">
                                Tip: Hold the <kbd className="bg-white/10 px-1.5 py-0.5 rounded font-bold text-white">ALT</kbd> key while clicking "Resume" to bypass IDM and view it inline!
                            </div>
                        </div>

                        {/* Interactive PDF frame (sits on top, completely covers fallback if normal rendering occurs) */}
                        <iframe 
                            src="/assets/resume.pdf#toolbar=1&navpanes=0&scrollbar=1" 
                            className="absolute inset-0 w-full h-full rounded-2xl bg-transparent border-none z-10"
                            title="Fisal Khan Resume PDF"
                            style={{ colorScheme: 'dark' }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
