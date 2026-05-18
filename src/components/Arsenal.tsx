interface Props {
    addToRefs: (el: HTMLElement | null) => void;
}

export const Arsenal = ({ addToRefs }: Props) => {
    const skillCategories = [
        {
            title: 'Frontend',
            icon: 'web',
            colorClasses: { text: 'text-primary', textHover: 'group-hover:text-primary', borderHover: 'hover:border-primary/30' },
            skills: ['React.js', 'Next.js', 'Tailwind CSS', 'HTML5', 'CSS3', 'JavaScript (ES6+)', 'Redux', 'React Query', 'Responsive Design', 'Cross-Browser Compatibility']
        },
        {
            title: 'Backend',
            icon: 'dns',
            colorClasses: { text: 'text-secondary', textHover: 'group-hover:text-secondary', borderHover: 'hover:border-secondary/30' },
            skills: ['Node.js', 'Express.js', 'REST APIs', 'Google Apps Script']
        },
        {
            title: 'Databases',
            icon: 'database',
            colorClasses: { text: 'text-primary', textHover: 'group-hover:text-primary', borderHover: 'hover:border-primary/30' },
            skills: ['MongoDB', 'MySQL', 'Google Sheets']
        },
        {
            title: 'Payments & Tracking',
            icon: 'monitoring',
            colorClasses: { text: 'text-secondary', textHover: 'group-hover:text-secondary', borderHover: 'hover:border-secondary/30' },
            skills: ['Razorpay', 'Meta Pixel', 'Google Tag Manager (GTM)', 'Google Ads Conversion Tracking', 'Microsoft Clarity']
        },
        {
            title: 'Deployment & DevOps',
            icon: 'rocket_launch',
            colorClasses: { text: 'text-primary', textHover: 'group-hover:text-primary', borderHover: 'hover:border-primary/30' },
            skills: ['Cloudflare Pages', 'SPA Routing', 'Custom Domain Config', 'Environment Variables', 'CI/CD basics']
        },
        {
            title: 'Dev Tools',
            icon: 'terminal',
            colorClasses: { text: 'text-secondary', textHover: 'group-hover:text-secondary', borderHover: 'hover:border-secondary/30' },
            skills: ['Git', 'GitHub', 'Postman', 'npm', 'VS Code']
        },
        {
            title: 'Methodologies',
            icon: 'sync',
            colorClasses: { text: 'text-primary', textHover: 'group-hover:text-primary', borderHover: 'hover:border-primary/30' },
            skills: ['Agile', 'Scrum', 'Sprint Planning', 'Code Reviews', 'Unit Testing', 'Integration Testing']
        },
        {
            title: 'Soft Skills',
            icon: 'psychology',
            colorClasses: { text: 'text-secondary', textHover: 'group-hover:text-secondary', borderHover: 'hover:border-secondary/30' },
            skills: ['Client Communication', 'Problem-Solving', 'Fast Delivery', 'Adaptability']
        }
    ];

    return (
        <section ref={addToRefs} className="px-6 md:px-gutter max-w-container-max mx-auto py-20 md:py-32 reveal" id="skills">
            <div className="text-center mb-24 max-w-3xl mx-auto">
                <h2 className="font-headline-lg text-5xl md:text-7xl text-primary text-glow leading-none font-extrabold tracking-tight">TECHNICAL ARSENAL</h2>
                <p className="text-on-surface-variant text-base md:text-lg mt-8 leading-relaxed">A deep dive into the technical stack, tools, and methodologies that power my high-end digital solutions.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {skillCategories.map((category, idx) => (
                    <div ref={addToRefs} key={idx} className={`glass-card p-8 rounded-3xl border border-white/5 ${category.colorClasses.borderHover} group relative flex flex-col h-full hover:-translate-y-2 transition-all duration-500 hover:shadow-[0_15px_30px_-10px_rgba(0,220,229,0.2)] reveal`}>
                        <div className={`absolute top-6 right-6 opacity-5 group-hover:opacity-20 ${category.colorClasses.text} transition-opacity duration-500`}>
                            <span className="material-symbols-outlined text-6xl">{category.icon}</span>
                        </div>
                        <h3 className={`text-lg md:text-xl font-headline-md ${category.colorClasses.text} mb-8 flex items-start gap-3 font-bold`}>
                            <span className="material-symbols-outlined text-2xl shrink-0">{category.icon}</span> 
                            <span className="leading-tight w-24 md:w-32">{category.title}</span>
                        </h3>
                        <div className="flex flex-wrap gap-2 mt-auto">
                            {category.skills.map(skill => (
                                <span key={skill} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white/80 font-label-code text-[10px] md:text-xs rounded-xl border border-white/10 hover:border-white/20 transition-colors cursor-default">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};
