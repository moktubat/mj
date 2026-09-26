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

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const onResize = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };
    const onScrollTriggerRefresh = () => lenis.resize();

    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    ScrollTrigger.addEventListener("refresh", onScrollTriggerRefresh);

    return () => {
      gsap.ticker.remove(update);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
      ScrollTrigger.removeEventListener("refresh", onScrollTriggerRefresh);
      lenis.destroy();
    };
  }, []);
};