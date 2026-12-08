"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

/** The page's Lenis instance (null before mount / after unmount). Used to pause scrolling, e.g. while the menu is open. */
export const getLenis = () => lenisInstance;

export const useLenis = () => {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.3,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      lerp: 0.1,
      wheelMultiplier: 1,
    });
    lenisInstance = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    // Run Lenis first in each tick (prioritize = true), before GSAP renders its tweens.
    // Lenis scrolls with window.scrollTo, which forces the browser to recalculate any
    // styles written earlier in the same tick; going first means there are none yet,
    // so each frame gets one style pass instead of a forced extra one.
    gsap.ticker.add(update, false, true);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);
};