"use client";

import { RefObject, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

export interface RevealTarget {
    ref: RefObject<Element | null>;
    from: gsap.TweenVars;
}

export interface UseIntroRevealOptions {
    start?: string;
    toggleActions?: string;
    refreshOnMount?: boolean;
}

export function useIntroReveal(
    sectionRef: RefObject<Element | null>,
    targets: RevealTarget[],
    options?: UseIntroRevealOptions
) {
    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            targets.forEach(({ ref, from }) => {
                if (!ref.current) return;
                gsap.from(ref.current, {
                    ...from,
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: options?.start ?? "top 80%",
                        toggleActions: options?.toggleActions ?? "play none none reverse",
                    },
                });
            });
        }, sectionRef);

        if (options?.refreshOnMount) {
            requestAnimationFrame(() => {
                ScrollTrigger.refresh();
            });
        }

        return () => ctx.revert();
    }, []);
}