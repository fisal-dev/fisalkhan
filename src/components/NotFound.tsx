export const NotFound = () => {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#060e20] text-center px-5 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] md:w-[40vw] md:h-[40vw] bg-[#00DCE5]/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute top-0 left-0 w-full h-full cyber-grid opacity-30 pointer-events-none" />

            {/* Content */}
            <div className="relative z-10 glass-card p-10 md:p-16 rounded-3xl border border-white/10 max-w-lg w-full flex flex-col items-center">
                <h1 className="font-display-lg text-[6rem] md:text-[8rem] font-extrabold text-[#00DCE5] text-glow leading-none tracking-tighter mb-2">
                    404
                </h1>
                <div className="h-1 w-16 bg-[#ecb1ff] mb-8 rounded-full" />
                
                <h2 className="font-headline-md text-xl md:text-2xl text-white font-bold mb-4">
                    SYSTEM_LINK_NOT_FOUND
                </h2>
                
                <p className="text-[#b9caca] text-sm md:text-base mb-10 leading-relaxed">
                    The requested directory does not exist in this sector. The digital trace might have been moved or deleted.
                </p>

                <a 
                    href="/"
                    className="group px-8 py-4 bg-[#00DCE5]/10 text-[#00DCE5] font-black rounded-full border border-[#00DCE5]/30 hover:bg-[#00DCE5] hover:text-[#0b1326] transition-all duration-300 flex items-center gap-3 text-sm tracking-wide"
                >
                    <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                        <line x1="19" y1="12" x2="5" y2="12" />
                        <polyline points="12 19 5 12 12 5" />
                    </svg>
                    RETURN TO ROOT
                </a>
            </div>
        </div>
    );
};
