interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const About = ({ addToRefs }: Props) => {
    return (
        <section ref={addToRefs} className="px-gutter max-w-container-max mx-auto py-section-gap-mobile md:py-section-gap-desktop reveal">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                <div className="lg:col-span-7 order-2 lg:order-1">
                    <h2 className="font-headline-lg text-headline-lg text-primary mb-10 text-glow">THE ARCHITECT</h2>
                    <div className="space-y-8 text-on-surface-variant text-body-lg max-w-2xl leading-relaxed">
                        <p>
                            I don't just build websites; I engineer digital experiences. As a <span className="text-primary font-bold">Full Stack Developer</span> specialized in the MERN stack, I focus on the intersection of robust backend architecture and fluid, high-end frontend delivery.
                        </p>
                        <p>
                            My methodology is rooted in scalability. From optimizing <span className="text-secondary">MongoDB</span> queries to crafting buttery-smooth <span className="text-primary">React</span> transitions, every line of code is written with performance and longevity in mind.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
                        {[
                            {val: '2+', label: 'Years XP'},
                            {val: '10+', label: 'Deploys'},
                            {val: '50k+', label: 'LOC'},
                            {val: '24/7', label: 'Uptime'}
                        ].map((stat, i) => (
                            <div key={i} className="glass-card p-8 rounded-2xl text-center group border-white/5">
                                <div className="text-primary text-4xl font-black mb-2 group-hover:scale-110 transition-transform">{stat.val}</div>
                                <div className="text-[10px] font-label-code uppercase tracking-[0.2em] opacity-40">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
                    <div className="relative group">
                        <div className="absolute -inset-2 bg-gradient-to-r from-primary/30 to-secondary/30 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                        <div className="relative glass-card p-3 rounded-3xl overflow-hidden">
                            <img alt="Professional Portrait" className="w-full h-[550px] object-cover rounded-2xl" src="/assets/about_portrait.png"/>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
