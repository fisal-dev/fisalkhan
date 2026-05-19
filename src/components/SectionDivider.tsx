import { motion } from 'framer-motion';

export const SectionDivider = () => {
    return (
        <div className="relative w-full max-w-container-max mx-auto px-5 sm:px-6 md:px-gutter py-5 flex items-center justify-center overflow-hidden pointer-events-none select-none">
            {/* The horizontal divider line with gradient fadeout at ends */}
            <motion.div 
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#00DCE5]/25 to-transparent relative origin-center"
            >
                {/* Center glowing element */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                    {/* Glowing outer circular shadow */}
                    <div className="absolute w-10 h-10 rounded-full bg-[#00DCE5]/8 blur-md" />
                    
                    {/* Outer rotating/pulsing diamond border */}
                    <motion.div 
                        initial={{ scale: 0, rotate: -45 }}
                        whileInView={{ scale: 1, rotate: 45 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{ delay: 0.4, type: "spring", stiffness: 120, damping: 12 }}
                        className="w-3.5 h-3.5 border border-[#00DCE5]/60 bg-[#0b1326] relative z-10 flex items-center justify-center shadow-[0_0_12px_rgba(0,220,229,0.3)]"
                    >
                        {/* Inner glowing dot that gently pulses */}
                        <div className="w-1.5 h-1.5 rounded-full bg-[#ecb1ff] shadow-[0_0_8px_rgba(236,177,255,0.9)] animate-pulse" />
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};
