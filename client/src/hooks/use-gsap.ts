import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Hook to animate elements on scroll
 */
export function useScrollAnimation(deps: any[] = []) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;

        const element = ref.current;
        const ctx = gsap.context(() => {
            gsap.from(element, {
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 85%',
                    end: 'bottom 20%',
                    toggleActions: 'play none none reverse',
                },
            });
        }, element);

        return () => ctx.revert();
    }, deps);

    return ref;
}

/**
 * Hook to animate elements in a staggered sequence
 */
export function useStaggerAnimation(deps: any[] = []) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const container = containerRef.current;
        const children = container.children;

        const ctx = gsap.context(() => {
            gsap.from(children, {
                y: 30,
                opacity: 0,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: container,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse',
                },
            });
        }, container);

        return () => ctx.revert();
    }, deps);

    return containerRef;
}

/**
 * Hook for fade-in animations
 */
export function useFadeIn(deps: any[] = []) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;

        const element = ref.current;
        const ctx = gsap.context(() => {
            gsap.from(element, {
                opacity: 0,
                duration: 1,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse',
                },
            });
        }, element);

        return () => ctx.revert();
    }, deps);

    return ref;
}

/**
 * Hook for scale animations
 */
export function useScaleAnimation(deps: any[] = []) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;

        const element = ref.current;
        const ctx = gsap.context(() => {
            gsap.from(element, {
                scale: 0.8,
                opacity: 0,
                duration: 0.8,
                ease: 'back.out(1.7)',
                scrollTrigger: {
                    trigger: element,
                    start: 'top 85%',
                    toggleActions: 'play none none reverse',
                },
            });
        }, element);

        return () => ctx.revert();
    }, deps);

    return ref;
}
