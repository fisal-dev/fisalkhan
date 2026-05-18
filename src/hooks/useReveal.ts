import { useEffect, useRef } from 'react';

export const useReveal = () => {
    const revealRef = useRef<(HTMLElement | null)[]>([]);
    
    useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        revealRef.current.forEach(el => {
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, []);

    const addToRefs = (el: HTMLElement | null) => {
        if (el && !revealRef.current.includes(el)) {
            revealRef.current.push(el);
        }
    };

    return addToRefs;
};
