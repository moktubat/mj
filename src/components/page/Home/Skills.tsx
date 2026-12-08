"use client";
import styled from "styled-components";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect, useRef } from "react";

import {
  JavaScriptBubble,
  NextJsBubble,
  MongoDBBubble,
  WordPressBubble,
  GitHubBubble,
  TypeScriptBubble,
  PrismaBubble,
  NodeJsBubble,
  ElementorBubble,
  PostgreSQLBubble,
  DockerBubble,
  ReactJsBubble,
} from "@/components/common/skillsBubbles";
import { FONT } from "@/styles/font";
import { pauseWhenOffscreen } from "@/utils/pauseWhenOffscreen";
import { device } from "@/styles/device";

gsap.registerPlugin(ScrollTrigger);

/* ---------------- STYLED COMPONENTS ---------------- */
const pct = (px: number) => `${((px / 1320) * 100).toFixed(2)}%`;

const Section = styled.section`
  background: #d9d9d9;
  padding: 100px 10px 70px;

  @media ${device.md} { padding: 80px 10px 50px; }
`;

const Container = styled.main`
  max-width: 1320px;
  margin: 0 auto 50px;
  position: relative;
  aspect-ratio: 1320 / 740;
  display: flex;
  justify-content: center;
  align-items: center;

  @media ${device.md} {
    aspect-ratio: auto;
    flex-wrap: wrap;
    align-content: flex-start;
    justify-content: center;
    gap: 12px;
    margin-bottom: 0;
  }
`;

const Title = styled.h2`
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%) scaleX(0.95);
  font-family: ${FONT.alphaLyrae};
  font-size: clamp(28px, 3.9vw, 52px);
  font-weight: 500;
  line-height: 1;
  text-transform: uppercase;
  text-align: center;
  z-index: 5;

  span:first-child { color: #ff5948; }
  span:last-child  { color: #1e1e1e; }

  @media ${device.md} {
    position: static;
    transform: none;
    width: 100%;
    margin-bottom: 24px;
    font-size: 40px;
  }
  @media ${device.sm} { font-size: 32px; }
`;

const Bubble = styled.figure`
  position: absolute;
  cursor: pointer;
  transition: transform 0.3s ease;

  &:hover { transform: scale(1.05) !important; z-index: 10; }

  svg {
    display: block;
    width: 100%;
    height: auto;
    /* Removed filter: drop-shadow to prevent expensive main-thread painting */
    transition: fill 0.4s ease;
  }

  @media ${device.md} {
    position: static;
    width: calc(25% - 12px) !important;
    top: auto !important; left: auto !important;
    right: auto !important; bottom: auto !important;
  }
  @media ${device.sm} { width: calc(33.33% - 12px) !important; }

  /* JavaScript - Yellow */
  &.js:hover svg > path:first-child { fill: #EFD81D; }
  &.js:hover svg > path:nth-child(2) { fill: #000000; }

  /* Next.js - Black */
  &.next:hover svg > path:first-child { fill: #000000; }
  &.next:hover svg defs linearGradient stop { stop-color: #FFFFFF; }

  /* React - Cyan */
  &.react:hover svg > path:first-child { fill: #212121; }
  &.react:hover svg > path:last-child { fill: #61DAFB; }

  /* Node.js - Green */
  &.node:hover svg > path:first-child { fill: #333333; }
  &.node:hover svg > path:nth-child(2) { fill: #68A558; }

  /* MongoDB - Green */
  &.mongo:hover svg > path:first-child { fill: #001D2A; }
  &.mongo:hover svg > path:nth-child(3) { fill: #00ED64; }
  &.mongo:hover svg > path:nth-child(4) { fill: #00ED64; }

  /* TypeScript - Blue */
  &.ts:hover svg > path:first-child { fill: #2D79C7; }
  &.ts:hover svg > path:last-child { fill: #FFFFFF; }

  /* Prisma - Dark */
  &.prisma:hover svg > path:first-child { fill: #090A15; }
  &.prisma:hover svg g > path { fill: #FFFFFF; }

  /* WordPress - Blue */
  &.wordpress:hover svg > path:first-child { fill: #207196; }
  &.wordpress:hover svg > path:nth-child(2) { fill: #FFFFFF; }

  /* GitHub - Black */
  &.github:hover svg > path:nth-child(2) { fill: #000000; }
  &.github:hover svg g > path { fill: #FFFFFF; }

  /* Docker - Blue */
  &.docker:hover svg > path:first-child { fill: #1C60E6; }
  &.docker:hover svg g > path { fill: #FFFFFF; }

  /* PostgreSQL - Blue */
  &.postgres:hover svg > path:first-child { fill: #000; }
  &.postgres:hover svg > path:nth-child(3) { fill: #336791; }
  &.postgres:hover svg > path:nth-child(4) { fill: #336791; }
  &.postgres:hover svg > path:nth-child(5) { fill: #336791; }
  &.postgres:hover svg > path:nth-child(6) { fill: #336791; }
  &.postgres:hover svg > path:nth-child(7) { fill: #336791; }
  &.postgres:hover svg > path:nth-child(8) { fill: #336791; }

  /* Elementor - Pink */
  &.elementor:hover svg > path:first-child { fill: #FF7CE6; }
  &.elementor:hover svg > path:nth-child(2) { fill: #FFFFFF; }
`;

/* ---------------- COMPONENT ---------------- */
const Skills: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bubblesRef = useRef<HTMLElement[]>([]);

  const addToRefs = (el: HTMLElement | null) => {
    if (el && !bubblesRef.current.includes(el)) bubblesRef.current.push(el);
  };

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const bubbles = bubblesRef.current;
      // Pass the section element itself: selector strings are resolved inside this context's
      // scope (the container), and the section is its parent, so ".skills-section" never matched.
      const section = sectionRef.current;
      const title = section?.querySelector("h2") as HTMLElement;
      const floatTweens: gsap.core.Tween[] = [];

      const enterTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
        },
      });

      bubbles.forEach((bubble) => {
        const b = bubble.getBoundingClientRect();
        const t = title.getBoundingClientRect();
        const dx = (b.left + b.width / 2) - (t.left + t.width / 2);
        const dy = (b.top + b.height / 2) - (t.top + t.height / 2);

        enterTl.fromTo(
          bubble,
          { opacity: 0, scale: 0.92, x: dx * 0.08, y: dy * 0.08 },
          { opacity: 1, scale: 1, x: 0, y: 0, duration: 1.4, ease: "power3.out" },
          0
        );
      });

      bubbles.forEach((bubble) => {
        const floatX = gsap.utils.random(-3, 3);
        const floatY = gsap.utils.random(-3, 3);
        const duration = gsap.utils.random(6, 10);

        const floatTween = gsap.to(bubble, {
          xPercent: floatX,
          yPercent: floatY,
          duration,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          paused: true,
        });
        floatTweens.push(floatTween);

        ScrollTrigger.create({
          trigger: section,
          start: "top 75%",
          onEnter: () => floatTween.play(),
        });

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.2,
          animation: gsap.to(bubble, { xPercent: floatX * 0.5, yPercent: floatY * 0.5 }),
        });
      });

      const strength = 0.45;
      const maxDistance = 200;

      // One reusable tween per axis per bubble (was: ~2 new tweens per bubble on every mousemove).
      const movers = bubbles.map((bubble) => ({
        bubble,
        xTo: gsap.quickTo(bubble, "x", { duration: 0.3, ease: "power3.out" }),
        yTo: gsap.quickTo(bubble, "y", { duration: 0.3, ease: "power3.out" }),
        resetX: gsap.quickTo(bubble, "x", { duration: 0.6, ease: "power3.out" }),
        resetY: gsap.quickTo(bubble, "y", { duration: 0.6, ease: "power3.out" }),
        attracted: false,
      }));

      let mouseX = 0;
      let mouseY = 0;
      let rafId = 0;
      let active = false;

      // Read all rects first, then write — at most once per frame.
      const update = () => {
        rafId = 0;
        const rects = movers.map((m) => m.bubble.getBoundingClientRect());
        movers.forEach((m, i) => {
          const rect = rects[i];
          const dx = mouseX - (rect.left + rect.width / 2);
          const dy = mouseY - (rect.top + rect.height / 2);
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < maxDistance) {
            const magneticStrength = strength * (1 - distance / maxDistance);
            m.xTo(dx * magneticStrength);
            m.yTo(dy * magneticStrength);
            m.attracted = true;
          } else if (m.attracted) {
            m.resetX(0);
            m.resetY(0);
            m.attracted = false;
          }
        });
      };

      const onMouseMove = (e: MouseEvent) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (!rafId) rafId = requestAnimationFrame(update);
      };

      // Listen only while the section is on screen.
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive && !active) window.addEventListener("mousemove", onMouseMove, { passive: true });
          if (!self.isActive && active) window.removeEventListener("mousemove", onMouseMove);
          active = self.isActive;
        },
      });

      // The float loops run forever once started; stop them while Skills is off screen.
      const stopPausing = pauseWhenOffscreen(section, floatTweens);

      return () => {
        stopPausing();
        window.removeEventListener("mousemove", onMouseMove);
        cancelAnimationFrame(rafId);
      };
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <Section ref={sectionRef} className="skills-section">
      <Container ref={containerRef}>
        <Title>
          <span>SKILLS &</span> <span>Expertise</span>
        </Title>

        <Bubble ref={addToRefs} className="bubble next" style={{ top: "49%", left: "0%", width: pct(215) }}>
          <NextJsBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble js" style={{ top: "1%", left: "3%", width: pct(270) }}>
          <JavaScriptBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble mongo" style={{ bottom: "43%", left: "15%", width: pct(200) }}>
          <MongoDBBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble wordpress" style={{ bottom: "4%", left: "16%", width: pct(260) }}>
          <WordPressBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble github" style={{ top: "13%", left: "25%", width: pct(189) }}>
          <GitHubBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble ts" style={{ bottom: "16%", left: "36%", width: pct(200) }}>
          <TypeScriptBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble prisma" style={{ top: "7%", right: "40%", width: pct(245) }}>
          <PrismaBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble node" style={{ bottom: "1%", right: "29%", width: pct(260) }}>
          <NodeJsBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble elementor" style={{ top: "0", right: "18%", width: pct(260) }}>
          <ElementorBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble postgres" style={{ bottom: "24%", right: "16%", width: pct(200) }}>
          <PostgreSQLBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble docker" style={{ bottom: "2%", right: "10%", width: pct(158) }}>
          <DockerBubble />
        </Bubble>
        <Bubble ref={addToRefs} className="bubble react" style={{ top: "18%", right: "4%", width: pct(241) }}>
          <ReactJsBubble />
        </Bubble>
      </Container>
    </Section>
  );
};

export default Skills;