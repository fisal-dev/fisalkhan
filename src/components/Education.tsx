interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Education = ({ addToRefs }: Props) => {
    return (
        <section ref={addToRefs} className="px-6 md:px-gutter max-w-container-max mx-auto py-20 md:py-32 reveal" id="education">
            <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-10">
                <div className="max-w-xl">
                    <h2 className="font-headline-lg text-5xl md:text-7xl text-primary text-glow leading-none font-extrabold tracking-tight">ACADEMICS</h2>
                    <p className="text-on-surface-variant text-base md:text-lg mt-6 leading-relaxed">The foundational computer science education that backs my full-stack engineering.</p>
                </div>
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent mx-12 hidden md:block mb-6"></div>
                <div className="text-[10px] md:text-xs font-label-code text-white/40 uppercase tracking-[0.3em] mb-4 bg-white/5 px-4 py-2 rounded-full">Degrees // Origins</div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass-card p-10 md:p-14 rounded-3xl border border-white/5 hover:border-primary/30 transition-all duration-500 group">
                    <div className="flex items-center gap-4 mb-8">
                        <span className="material-symbols-outlined text-4xl text-primary opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all">school</span>
                        <span className="font-label-code text-xs font-bold text-primary px-4 py-1.5 bg-primary/10 rounded-full border border-primary/20">June 2023 - Apr 2025</span>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-headline-md text-white mb-2 font-bold tracking-tight">Master of Computer Application (MCA)</h3>
                    <p className="text-primary font-bold text-lg mb-6">— Full Stack Web Development</p>
                    <p className="text-on-surface-variant text-base md:text-lg">Parul University, Vadodara, Gujarat</p>
                </div>
                
                <div className="glass-card p-10 md:p-14 rounded-3xl border border-white/5 hover:border-secondary/30 transition-all duration-500 group">
                    <div className="flex items-center gap-4 mb-8">
                        <span className="material-symbols-outlined text-4xl text-secondary opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all">school</span>
                        <span className="font-label-code text-xs font-bold text-secondary px-4 py-1.5 bg-secondary/10 rounded-full border border-secondary/20">June 2020 - May 2023</span>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-headline-md text-white mb-2 font-bold tracking-tight">Bachelor of Computer Application (BCA)</h3>
                    <p className="text-secondary font-bold text-lg mb-6 opacity-0 select-none hidden md:block">— Spacer</p>
                    <p className="text-on-surface-variant text-base md:text-lg">Parul University, Vadodara, Gujarat</p>
                </div>
            </div>
        </section>
    );
};
