"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const useLenis = () => {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => t,
      orientation: "vertical",
      gestureOrientation: "vertical",
      wheelMultiplier: 1,
      infinite: false,
      lerp: 0.1,
    });

    // Keep ScrollTrigger's cached positions in lockstep with Lenis
    lenis.on("scroll", ScrollTrigger.update);

    // Drive Lenis from the SAME clock GSAP uses, instead of its own rAF
    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);
};