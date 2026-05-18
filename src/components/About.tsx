interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const About = ({ addToRefs }: Props) => {
    return (
        <section ref={addToRefs} className="relative px-5 sm:px-6 md:px-gutter max-w-container-max mx-auto py-20 sm:py-24 md:py-32 reveal">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

                {/* Text Column */}
                <div className="lg:col-span-7 order-2 lg:order-1 space-y-8">
                    <h2 className="font-headline-lg text-[clamp(2rem,8vw,3.5rem)] md:text-headline-lg text-[#00DCE5] text-glow leading-tight font-extrabold tracking-tight">
                        THE ARCHITECT
                    </h2>
                    <div className="space-y-5 text-[#b9caca] text-base md:text-body-lg leading-relaxed max-w-2xl">
                        <p>
                            I don't just build websites; I engineer digital experiences. As a{' '}
                            <span className="text-[#00DCE5] font-bold">Full Stack Developer</span>{' '}
                            specialized in the MERN stack, I focus on the intersection of robust backend architecture and fluid, high-end frontend delivery.
                        </p>
                        <p>
                            My methodology is rooted in scalability. From optimizing{' '}
                            <span className="text-[#ecb1ff]">MongoDB</span>{' '}
                            queries to crafting buttery-smooth{' '}
                            <span className="text-[#00DCE5]">React</span>{' '}
                            transitions, every line of code is written with performance and longevity in mind.
                        </p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-6 pt-4">
                        {[
                            { val: '2+', label: 'Years XP' },
                            { val: '10+', label: 'Deploys' },
                            { val: '50k+', label: 'LOC' },
                            { val: '24/7', label: 'Uptime' }
                        ].map((stat, i) => (
                            <div key={i} className="glass-card p-4 sm:p-5 md:p-8 rounded-2xl text-center group border-white/5 hover:-translate-y-1 transition-all duration-300">
                                <div className="text-[#00DCE5] text-2xl sm:text-3xl md:text-4xl font-black mb-1 group-hover:scale-110 transition-transform">
                                    {stat.val}
                                </div>
                                <div className="text-[9px] sm:text-[10px] font-label-code uppercase tracking-[0.2em] text-white/40">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Portrait Column */}
                <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
                    <div className="relative group w-full max-w-xs sm:max-w-sm lg:max-w-full">
                        <div className="absolute -inset-2 bg-gradient-to-r from-[#00DCE5]/30 to-[#ecb1ff]/30 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition duration-1000 pointer-events-none" />
                        <div className="relative glass-card p-2 sm:p-3 rounded-3xl overflow-hidden">
                            <img
                                alt="Fisal Khan — Professional Portrait"
                                className="w-full h-[240px] sm:h-[360px] md:h-[480px] lg:h-[520px] object-cover object-top rounded-2xl"
                                src="/assets/about_portrait.png"
                            />
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
};
