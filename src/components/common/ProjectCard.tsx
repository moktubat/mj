"use client";

import { useRef, useLayoutEffect } from "react";
import styled from "styled-components";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { FONT } from "@/styles/font";
import { Project } from "@/types/project";
import { device } from "@/styles/device";

gsap.registerPlugin(SplitText);

/* ================= STYLED COMPONENTS ================= */
const CardContainer = styled.div`
  position: relative;
  min-width: 0;
  aspect-ratio: 1;
  border-radius: 1rem;
  overflow: hidden;
  cursor: pointer;

  @media ${device.lg} { aspect-ratio: 16 / 10; }
  @media ${device.md} { aspect-ratio: 4 / 3; }
  @media ${device.sm} { aspect-ratio: 4 / 5; border-radius: 0.75rem; }
`;

const CardLink = styled(Link)`
  position: absolute;
  inset: 0;
  z-index: 10;
  text-decoration: none;
`;

/* --- UPDATED: Project Logo Component --- */
const ProjectLogo = styled.div`
  position: absolute;
  top: 24px;
  left: 24px;
  width: 52px;
  height: 52px;
  border-radius: 12px;
  overflow: hidden;
  background-color: rgba(255, 255, 255, 0.9); /* Fallback for transparent logos */
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  pointer-events: none; /* Let the CardLink handle clicks */

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* hidden only where the hover animation can reveal it */
  @media (hover: hover) { 
    opacity: 0; 
    transform: scale(0.8) translateY(-10px); 
  }

  @media ${device.md} {
    top: 20px;
    left: 20px;
    width: 44px;
    height: 44px;
    border-radius: 10px;
  }

  @media ${device.sm} {
    top: 16px;
    left: 16px;
    width: 36px;
    height: 36px;
    border-radius: 8px;
  }
`;

const CardImage = styled.div`
  width: 100%;
  height: 100%;
  position: relative;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const SVGStroke = styled.div<{ $color: string }>`
  position: absolute;
  top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(1.5);
  width: 100%; height: 100%;
  pointer-events: none;

  svg { width: 100%; height: 100%; path { stroke: ${(p) => p.$color}; will-change: stroke-dashoffset, stroke-width; } }

  @media ${device.md} { transform: translate(-50%, -50%) scale(1.3); }
  @media ${device.sm} { transform: translate(-50%, -50%) scale(1.2); }

  /* no hover on touch, so no stroke reveal */
  @media (hover: none) { display: none; }
`;

const ContentWrapper = styled.div`
  position: absolute;
  bottom: 0; left: 0; right: 0;
  padding: 24px;
  pointer-events: none;

  @media ${device.md} { padding: 20px; }
  @media ${device.sm} { padding: 16px; }

  /* touch: content always visible, readable over the photo */
  @media (hover: none) {
    padding-top: 72px;
    background: linear-gradient(
      to top,
      rgba(217, 217, 217, 0.96) 0%,
      rgba(217, 217, 217, 0.8) 55%,
      rgba(217, 217, 217, 0) 100%
    );
  }
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;

  @media ${device.md} { gap: 10px; margin-bottom: 16px; }
  @media ${device.sm} { gap: 6px; margin-bottom: 8px; }
`;

const Tag = styled.span`
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(10px);
  border: 1px dashed #afafaf;
  color: #6a6a6a;
  font-family: ${FONT.oktaNeue};
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 100px;
  white-space: nowrap;

  /* hidden only where the hover animation can reveal it */
  @media (hover: hover) { opacity: 0; transform: translateY(20px) scale(0.9); }

  @media ${device.md} { font-size: 14px; line-height: 20px; }
  @media ${device.sm} { font-size: 11px; line-height: 16px; padding: 4px 10px; }
`;

const TitleWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin-bottom: 8px;

  @media ${device.sm} { gap: 2px 8px; margin-bottom: 4px; }
`;

const CardTitle = styled.div`
  color: #1e1e1e;
  min-width: 0;

  h3 {
    font-family: ${FONT.alphaLyrae};
    font-size: clamp(1.5rem, 2.5vw, 3rem);
    font-weight: 450;
    line-height: 1.2;
    letter-spacing: -0.025rem;
    margin: 0;
  }
  .word { will-change: transform; }
`;

const Category = styled.span`
  font-family: ${FONT.oktaNeue};
  font-size: 20px;
  line-height: 28px;
  color: #ff5948;
  white-space: nowrap;
  overflow: hidden;
  .char { display: inline-block; will-change: transform; }

  @media ${device.md} { font-size: 16px; line-height: 24px; }
  @media ${device.sm} { font-size: 12px; line-height: 18px; }
`;

const Description = styled.p`
  font-family: ${FONT.oktaNeue};
  font-size: 17px;
  line-height: 25px;
  color: #6a6a6a;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  .word { display: inline-block; will-change: transform, opacity; }

  @media ${device.md} { font-size: 15px; line-height: 22px; }
  @media ${device.sm} { font-size: 13px; line-height: 19px; }
`;

/* ================= SVG PATH COMPONENTS ================= */
const SVGPath1 = () => (
    <svg
        width="2453"
        height="2273"
        viewBox="0 0 2453 2273"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M227.549 1818.76C227.549 1818.76 406.016 2207.75 569.049 2130.26C843.431 1999.85 -264.104 1002.3 227.549 876.262C552.918 792.849 773.647 2456.11 1342.05 2130.26C1885.43 1818.76 14.9644 455.772 760.548 137.262C1342.05 -111.152 1663.5 2266.35 2209.55 1972.76C2755.6 1679.18 1536.63 384.467 1826.55 137.262C2013.5 -22.1463 2209.55 381.262 2209.55 381.262"
            strokeWidth="200"
            strokeLinecap="round"
        />
    </svg>
);

const SVGPath2 = () => (
    <svg
        width="2250"
        height="2535"
        viewBox="0 0 2250 2535"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
    >
        <path
            d="M1661.28 2255.51C1661.28 2255.51 2311.09 1960.37 2111.78 1817.01C1944.47 1696.67 718.456 2870.17 499.781 2255.51C308.969 1719.17 2457.51 1613.83 2111.78 963.512C1766.05 313.198 427.949 2195.17 132.281 1455.51C-155.219 736.292 2014.78 891.514 1708.78 252.012C1437.81 -314.29 369.471 909.169 132.281 566.512C18.1772 401.672 244.781 193.012 244.781 193.012"
            strokeWidth="200"
            strokeLinecap="round"
        />
    </svg>
);

/* ================= COMPONENT ================= */
interface ProjectCardProps {
    project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const splitRef = useRef<SplitText | null>(null);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);

    const tagsRef = useRef<HTMLDivElement>(null);
    const categoryRef = useRef<HTMLSpanElement>(null);
    const descRef = useRef<HTMLParagraphElement>(null);
    const logoRef = useRef<HTMLDivElement>(null); // Added Logo Ref

    useLayoutEffect(() => {
        if (!cardRef.current || !titleRef.current) return;
        if (!window.matchMedia("(hover: hover)").matches) return;

        const cardPaths = cardRef.current.querySelectorAll<SVGPathElement>(".svg-stroke path");
        const tagItems = cardRef.current.querySelectorAll<HTMLElement>(".tag-item");
        const logoEl = logoRef.current;

        // SplitText with mask
        splitRef.current = SplitText.create(titleRef.current, {
            type: "words",
            mask: "words",
            wordsClass: "word",
        });

        // Initial hidden states
        gsap.set(splitRef.current.words, { yPercent: 100 });
        gsap.set(tagItems, { opacity: 0, y: 20, scale: 0.9 });
        gsap.set(categoryRef.current, { opacity: 0, x: 20 });
        gsap.set(descRef.current, { opacity: 0, y: 12 });
        if (logoEl) gsap.set(logoEl, { opacity: 0, scale: 0.8, y: -10 }); // Logo initial state

        // stroke-dasharray init
        cardPaths.forEach((path) => {
            const length = path.getTotalLength();
            path.style.strokeDasharray = String(length);
            path.style.strokeDashoffset = String(length);
        });

        const handleMouseEnter = () => {
            if (timelineRef.current) timelineRef.current.kill();
            const tl = (timelineRef.current = gsap.timeline());

            // SVG strokes
            cardPaths.forEach((path) => {
                tl.to(
                    path,
                    {
                        strokeDashoffset: 0,
                        attr: { "stroke-width": 700 },
                        duration: 1.5,
                        ease: "power2.out",
                    },
                    0
                );
            });

            // Logo
            if (logoEl) {
                tl.to(
                    logoEl,
                    {
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        duration: 0.5,
                        ease: "power3.out",
                    },
                    0.2 // Animates in alongside tags
                );
            }

            // Title words
            tl.to(
                splitRef.current!.words,
                {
                    yPercent: 0,
                    duration: 0.75,
                    ease: "power3.out",
                    stagger: 0.075,
                },
                0.35
            );

            // Tags
            tl.to(
                tagItems,
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.5,
                    ease: "power3.out",
                    stagger: 0.07,
                },
                0.2
            );

            // Category
            tl.to(
                categoryRef.current,
                {
                    opacity: 1,
                    x: 0,
                    duration: 0.5,
                    ease: "power3.out",
                },
                0.35
            );

            // Description
            tl.to(
                descRef.current,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.5,
                    ease: "power3.out",
                },
                0.45
            );
        };

        const handleMouseLeave = () => {
            if (timelineRef.current) timelineRef.current.kill();
            const tl = (timelineRef.current = gsap.timeline());

            // SVG strokes
            cardPaths.forEach((path) => {
                const length = path.getTotalLength();
                tl.to(
                    path,
                    {
                        strokeDashoffset: length,
                        attr: { "stroke-width": 200 },
                        duration: 1,
                        ease: "power2.out",
                    },
                    0
                );
            });

            // Logo
            if (logoEl) {
                tl.to(
                    logoEl,
                    {
                        opacity: 0,
                        scale: 0.8,
                        y: -10,
                        duration: 0.35,
                        ease: "power3.out",
                    },
                    0
                );
            }

            // Title words
            tl.to(
                splitRef.current!.words,
                {
                    yPercent: 100,
                    duration: 0.5,
                    ease: "power3.out",
                    stagger: { each: 0.05, from: "end" },
                },
                0
            );

            // Tags
            tl.to(
                tagItems,
                {
                    opacity: 0,
                    y: 20,
                    scale: 0.9,
                    duration: 0.35,
                    ease: "power3.out",
                    stagger: { each: 0.05, from: "end" },
                },
                0
            );

            // Category
            tl.to(
                categoryRef.current,
                {
                    opacity: 0,
                    x: 20,
                    duration: 0.35,
                    ease: "power3.out",
                },
                0
            );

            // Description
            tl.to(
                descRef.current,
                {
                    opacity: 0,
                    y: 12,
                    duration: 0.35,
                    ease: "power3.out",
                },
                0
            );
        };

        const card = cardRef.current;
        card.addEventListener("mouseenter", handleMouseEnter);
        card.addEventListener("mouseleave", handleMouseLeave);

        return () => {
            card.removeEventListener("mouseenter", handleMouseEnter);
            card.removeEventListener("mouseleave", handleMouseLeave);
            if (splitRef.current) splitRef.current.revert();
            if (timelineRef.current) timelineRef.current.kill();
        };
    }, []);

    return (
        <CardContainer ref={cardRef} id={project.id}>
            {project.link && (
                <CardLink href={project.link} aria-label={`View ${project.title}`} />
            )}

            {/* --- UPDATED: Added ref to ProjectLogo --- */}
            {project.logo && (
                <ProjectLogo ref={logoRef}>
                    <Image
                        src={project.logo}
                        alt={`${project.title} logo`}
                        width={52}
                        height={52}
                        style={{ objectFit: "cover" }}
                    />
                </ProjectLogo>
            )}

            <CardImage>
                <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    style={{ objectFit: "cover" }}
                />
            </CardImage>

            <SVGStroke className="svg-stroke svg-stroke-1" $color={project.stroke1Color}>
                <SVGPath1 />
            </SVGStroke>

            <SVGStroke className="svg-stroke svg-stroke-2" $color={project.stroke2Color}>
                <SVGPath2 />
            </SVGStroke>

            <ContentWrapper>
                <Tags ref={tagsRef}>
                    {project.tags.map((tag, index) => (
                        <Tag key={index} className="tag-item">{tag}</Tag>
                    ))}
                </Tags>

                <TitleWrapper>
                    <CardTitle>
                        <h3 ref={titleRef}>{project.title}</h3>
                    </CardTitle>
                    <Category ref={categoryRef}>[{project.category}]</Category>
                </TitleWrapper>

                <Description ref={descRef}>{project.description}</Description>
            </ContentWrapper>
        </CardContainer>
    );
};

export default ProjectCard;