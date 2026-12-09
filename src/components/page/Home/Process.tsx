"use client";

import { useEffect, useRef } from "react";
import styled from "styled-components";
import { gsap } from "gsap";
// Same entry point as every other file, so the bundle carries one ScrollTrigger.
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pauseWhenOffscreen } from "@/utils/pauseWhenOffscreen";
import { FONT } from "@/styles/font";
import DesignIcon from "@/assets/DesignIcon.svg";
import DevelopIcon from "@/assets/DevelopIcon.svg";
import DiscoverIcon from "@/assets/DiscoverIcon.svg";
import IdeateIcon from "@/assets/IdeateIcon.svg";
import LaunchIcon from "@/assets/LaunchIcon.svg";
import ResearchIcon from "@/assets/ResearchIcon.svg";
import { useIntroReveal } from "@/hooks/useIntroReveal";
import { device } from "@/styles/device";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* STYLES */

const Section = styled.section`
  padding: 80px 10px;
  background: #1e1e1e;
  overflow: hidden;
  font-family: ${FONT.oktaNeue};

  @media ${device.sm} { padding: 60px 10px; }
`;

const Container = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  position: relative;
`;

const IntroSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  
  @media ${device.md} { 
    flex-direction: column-reverse; 
    align-items: flex-start; 
    gap: 8px;
    margin-bottom: 32px;
  }
`;

const SubTitle = styled.h2`
  color: white;
  font-family: ${FONT.alphaLyrae};
  font-weight: 500;
  text-transform: uppercase;
  transform: scaleX(0.96);
  transform-origin: left;
  font-size: 72px;
  line-height: 84px;

  @media ${device.lg} { font-size: 56px; line-height: 64px; }
  @media ${device.md} { font-size: 44px; line-height: 52px; }
  @media ${device.sm} { font-size: 32px; line-height: 38px; }
`;

const Title = styled.p`
  color: #ff5948;
  font-size: 20px;
  font-family: ${FONT.oktaNeue};
`;

const GraphWrap = styled.div`
  position: relative;
  width: 100%;
  height: 800px;
  margin-top: -60px;
  display: flex;
  justify-content: center;
  align-items: center;
  transform-origin: center;

  @media ${device.xl}       { transform: scale(0.88); height: 704px; }
  @media (max-width: 1180px) { transform: scale(0.76); height: 608px; }
  /* short laptops (e.g. 1366×768, 1280×720): fit the whole graph in one screen */
  @media (min-width: 1025px) and (max-height: 820px) { transform: scale(0.76); height: 608px; }

  /* stacked cards */
  @media ${device.lg} {
    transform: none;
    height: auto;
    margin-top: 0;
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
`;

const Bubble = styled.div<{
  $w: number; $h: number; $bg: string; $z: number; $x: number; $y: number;
}>`
  position: absolute;
  width: ${({ $w }) => $w}px;
  height: ${({ $h }) => $h}px;
  background: ${({ $bg }) => $bg};
  border-radius: 50%;
  left: 50%;
  top: 50%;
  margin-left: ${({ $x }) => $x}px;
  margin-top: ${({ $y }) => $y}px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  z-index: ${({ $z }) => $z};
  padding: 10px;
  text-align: center;
  cursor: pointer;
  transition: filter 0.3s ease;
  will-change: transform;

  &:hover { filter: brightness(1.1); }

  @media ${device.lg} {
    position: relative;
    left: auto; top: auto;
    width: 100% !important;
    height: auto !important;
    margin: 0 !important;
    border-radius: 24px;
    padding: 24px;
    align-items: flex-start;
    text-align: left;
    gap: 8px;
    z-index: 1;

    & > p {
      position: static !important;
      transform: none !important;
      width: auto !important;
      max-width: none !important;
      margin: 4px 0 0 !important;
      text-align: left !important;
    }
  }
`;

const StepTitle = styled.h3`
  color: #fff;
  font-size: 18px;
  font-weight: 400;
  font-family: ${FONT.oktaNeue};
  line-height: 28px;
`;

const StepDesc = styled.p<{ $top?: boolean; $left?: number }>`
  position: absolute;

  ${({ $top }) =>
    $top ? "bottom: 100%; margin-bottom: 20px;" : "top: 100%; margin-top: 20px;"}

  ${({ $left }) => ($left !== undefined ? `left: ${$left}%` : "")};
  transform: ${({ $left }) => ($left !== undefined ? "translateX(-50%)" : "")};

  width: 230px;
  text-align: left;

  color: #fff;
  font-size: 14px;
  font-family: ${FONT.oktaNeue};
  line-height: 20px;
`;

const StepDescWide = styled(StepDesc)`
  width: 250px;
`;

/* COMPONENT */

const Process = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<(HTMLDivElement | null)[]>([]);

  useIntroReveal(
    sectionRef,
    [
      { ref: titleRef, from: { x: -100, opacity: 0, duration: 1, ease: "power3.out" } },
      { ref: labelRef, from: { x: 100, opacity: 0, duration: 1, ease: "power3.out" } },
    ],
    { refreshOnMount: true }
  );

  useEffect(() => {
    let stopPausing = () => {};
    let floatAnimsToCancel: Animation[] = [];
    const ctx = gsap.context(() => {
      const bubbles = bubblesRef.current.filter(Boolean);
      const isMobile = window.matchMedia("(max-width: 1024px)").matches;

      if (isMobile) {
        gsap.set(bubbles, { opacity: 0 });
        gsap.to(bubbles, {
          opacity: 1,
          duration: 0.5,
          ease: "power1.out",
          scrollTrigger: {
            trigger: graphRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        });
      } else {
        gsap.set(bubbles, { scale: 0, opacity: 0, rotation: -180 });
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: graphRef.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        });
        timeline.to(bubbles, {
          scale: 1, opacity: 1, rotation: 0,
          duration: 1.2,
          stagger: { amount: 0.8, from: "random" },
          ease: "elastic.out(1, 0.6)",
        });

        // Float loops (same 12px drift, durations, delays and easing as the old GSAP yoyo tweens).
        // They animate the CSS `translate` property as Web Animations: that composes with the
        // `transform` GSAP writes for the entrance/hover (translate is applied first, like GSAP's y),
        // and runs on the compositor instead of rewriting styles every frame.
        const floatAnims: Animation[] = [];
        bubbles.forEach((bubble, index) => {
          if (!bubble || typeof bubble.animate !== "function") return;
          floatAnims.push(bubble.animate(
            [{ translate: "0px 0px" }, { translate: "0px 12px" }],
            {
              duration: (3 + index * 0.3) * 1000,
              delay: index * 200,
              iterations: Infinity,
              direction: "alternate",
              easing: "cubic-bezier(0.45, 0, 0.55, 1)", // power1.inOut
            },
          ));
        });
        // The float loops never end; stop them while the section is off screen.
        stopPausing = pauseWhenOffscreen(sectionRef.current, floatAnims.map((a) => ({
          paused: () => a.playState !== "running",
          pause: () => a.pause(),
          resume: () => a.play(),
        })));
        floatAnimsToCancel = floatAnims;

        const descriptions = bubbles.map((bubble) =>
          bubble?.querySelector('[class*="StepDesc"]')
        ).filter(Boolean);
        gsap.set(descriptions, { opacity: 0, y: 20 });
        gsap.to(descriptions, {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out",
          scrollTrigger: { trigger: graphRef.current, start: "top 80%" }
        });

        bubbles.forEach((bubble) => {
          if (!bubble) return;
          bubble.addEventListener("mouseenter", () => {
            gsap.to(bubble, { scale: 1.05, duration: 0.4, ease: "power2.out" });
          });
          bubble.addEventListener("mouseleave", () => {
            gsap.to(bubble, { scale: 1, duration: 0.4, ease: "power2.out" });
          });
        });
      }
    }, sectionRef);
    return () => {
      stopPausing();
      floatAnimsToCancel.forEach((a) => a.cancel());
      ctx.revert();
    };
  }, []);

  return (
    <Section ref={sectionRef}>
      <Container>
        <IntroSection>
          <SubTitle ref={titleRef}>My Development Process</SubTitle>
          <Title ref={labelRef}>[Working Process]</Title>
        </IntroSection>

        <GraphWrap ref={graphRef}>
          {/* 1. Discover */}
          <Bubble
            ref={(el) => { bubblesRef.current[0] = el; }}
            $w={252}
            $h={252}
            $bg="rgba(255, 255, 255, 0.1)"
            style={{ backdropFilter: "blur(7.5px)" }}
            $z={30}
            $x={-655}
            $y={10}
          >
            <DiscoverIcon width={24} height={24} />
            <StepTitle>Discover</StepTitle>
            <StepDesc>
              Understand client goals, business needs, and project scope.
            </StepDesc>
          </Bubble>

          {/* 2. Research */}
          <Bubble
            ref={(el) => { bubblesRef.current[1] = el; }}
            $w={358}
            $h={358}
            $bg="#FF5948"
            $z={20}
            $x={-500}
            $y={-120}
          >
            <ResearchIcon width={24} height={24} />
            <StepTitle>Research</StepTitle>
            <StepDesc $top $left={50}>
              Analyze market trends, competitor sites, and user needs.
            </StepDesc>
          </Bubble>

          {/* 3. Ideate */}
          <Bubble
            ref={(el) => { bubblesRef.current[2] = el; }}
            $w={260}
            $h={260}
            $bg="rgba(23, 23, 23, 0.5)"
            style={{ backdropFilter: "blur(7.5px)" }}
            $z={40}
            $x={-210}
            $y={30}
          >
            <IdeateIcon width={24} height={24} />
            <StepTitle>Ideate</StepTitle>
            <StepDesc>
              Brainstorm creative, SEO-friendly solutions and design concepts.
            </StepDesc>
          </Bubble>

          {/* 4. Design */}
          <Bubble
            ref={(el) => { bubblesRef.current[3] = el; }}
            $w={620}
            $h={620}
            $bg="#0D0D0D"
            $z={10}
            $x={-190}
            $y={-320}
          >
            <DesignIcon width={24} height={24} />
            <StepTitle>Design</StepTitle>
            <p style={{ color: "white", fontSize: 14, lineHeight: "20px", maxWidth: 230 }}>
              Convert Figma designs or WordPress mockups into pixel-perfect UI.
            </p>
          </Bubble>

          {/* 5. Develop */}
          <Bubble
            ref={(el) => { bubblesRef.current[4] = el; }}
            $w={288}
            $h={288}
            $bg="#FF5948"
            $z={20}
            $x={222}
            $y={34}
          >
            <DevelopIcon width={24} height={24} />
            <StepTitle>Develop</StepTitle>
            <StepDescWide $left={50} style={{ textAlign: "right" }}>
              Build responsive, scalable apps with React, Next.js, and Node.js.
            </StepDescWide>
          </Bubble>

          {/* 6. Launch */}
          <Bubble
            ref={(el) => { bubblesRef.current[5] = el; }}
            $w={240}
            $h={240}
            $bg="rgba(255,255,255,0.1)"
            style={{ backdropFilter: "blur(7.5px)" }}
            $z={30}
            $x={415}
            $y={-80}
          >
            <LaunchIcon width={24} height={24} />
            <StepTitle>Launch</StepTitle>
            <StepDescWide $top $left={50} style={{ textAlign: "right" }}>
              Deploy to Vercel, refine with <br /> feedback, then launch to production.
            </StepDescWide>
          </Bubble>
        </GraphWrap>
      </Container>
    </Section>
  );
};

export default Process;