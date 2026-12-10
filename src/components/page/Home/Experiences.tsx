"use client";

import { useLayoutEffect, useRef } from "react";
import styled from "styled-components";
import Image from "next/image";
import { FONT } from "@/styles/font";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIntroReveal } from "@/hooks/useIntroReveal";
import { device } from "@/styles/device";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ORANGE = "#ff5948";
const INK = "#1e1e1e";

/* ================= SECTION ================= */

const CareerSection = styled.section`
  background: #d9d9d9;
  padding: 100px 10px;
  /* clip (not hidden) so the sticky intro column keeps working */
  overflow: clip;

  @media ${device.md} { padding: 80px 10px; }
  @media ${device.sm} { padding: 60px 10px; }
`;

const CareerContainer = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
  gap: clamp(40px, 5vw, 64px);
  align-items: start;

  @media ${device.lg} {
    grid-template-columns: 1fr;
    gap: 40px;
  }
`;

/* ================= LEFT: INTRO ================= */

const IntroColumn = styled.div`
  position: sticky;
  top: 120px;

  @media ${device.lg}, ${device.shortLandscape}, (max-height: 640px) {
    position: static;
  }
`;

const Label = styled.p`
  color: ${ORANGE};
  font-family: ${FONT.oktaNeue};
  font-size: 20px;
  margin-bottom: 24px;

  @media ${device.sm} { font-size: 16px; margin-bottom: 16px; }
`;

const Heading = styled.h2`
  color: ${INK};
  font-family: ${FONT.alphaLyrae};
  /* Scales with the column so "JOURNEY" never overflows on small laptops */
  font-size: clamp(56px, 6.6vw, 96px);
  font-weight: 500;
  line-height: 0.95;
  text-transform: uppercase;
  overflow-wrap: anywhere;

  span { display: block; }

  @media ${device.lg} { font-size: clamp(40px, 8.5vw, 72px); }
  @media ${device.xs} { font-size: 36px; }
`;

const RESUME_URL =
  "https://drive.google.com/file/d/1L1WMy0F2QvBhxhumRD6W1VNAQ6ZOkveA/view?usp=drive_link";

/* Same look and hover as the "Explore Projects" button in Projects.tsx */
const CtaText = styled.span`
  color: #fff;
  text-align: center;
  font-family: ${FONT.oktaNeue};
  font-size: 18px;
  font-weight: 400;
  line-height: 24px;
  padding: 16px 20px;
  border-radius: 100px;
  background: ${ORANGE};

  @media ${device.sm} {
    font-size: 15px;
    padding: 12px 16px;
  }
`;

const CtaIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border-radius: 4px 100px 100px 100px;
  background: ${ORANGE};
  width: 56px;
  height: 56px;
  transition:
    border-radius 0.5s cubic-bezier(0.65, 0, 0.35, 1),
    background 0.35s ease,
    box-shadow 0.5s cubic-bezier(0.65, 0, 0.35, 1);

  svg {
    width: 24px;
    height: 24px;
    transition: transform 0.5s cubic-bezier(0.65, 0, 0.35, 1);
  }

  @media ${device.sm} {
    width: 44px;
    height: 44px;
    padding: 12px;

    svg { width: 18px; height: 18px; }
  }
`;

const CtaButton = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-top: 40px;
  text-decoration: none;
  cursor: pointer;

  @media (hover: hover) {
    &:hover ${CtaIcon} {
      border-radius: 100px 4px 100px 100px;
      background: #ff6a5b;
      box-shadow: 0 10px 24px rgba(255, 89, 72, 0.18);
    }

    &:hover ${CtaIcon} svg { transform: rotate(90deg); }
  }

  &:focus-visible {
    outline: 2px solid ${ORANGE};
    outline-offset: 4px;
    border-radius: 100px;
  }

  @media ${device.lg} { margin-top: 28px; }
  @media ${device.sm} { margin-top: 24px; }
`;

const ArrowIconSVG = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M17 17L7 7M7 7V17M7 7H17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ================= RIGHT: JOB LIST ================= */

const JobList = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  border-bottom: 1px solid ${INK};
`;

const JobItem = styled.li`
  position: relative;
  display: grid;
  grid-template-columns: 170px minmax(0, 1fr);
  gap: 40px;
  padding: 40px 0 48px;

  @media ${device.xl} {
    grid-template-columns: 130px minmax(0, 1fr);
    gap: 28px;
  }

  @media ${device.lg} {
    grid-template-columns: 170px minmax(0, 1fr);
    gap: 40px;
  }

  @media ${device.md} {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 32px 0 36px;
  }

  @media ${device.sm} {
    gap: 16px;
    padding: 24px 0 28px;
  }
`;

/* Top border as its own element so it can draw in on scroll. */
const TopLine = styled.span`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 1px;
  background: ${INK};
  transform-origin: left center;
`;

const MetaColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;

  @media ${device.md} {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const Period = styled.p`
  color: #6a6a6a;
  font-family: ${FONT.oktaNeue};
  font-size: 18px;
  line-height: 1.4;
  white-space: nowrap;
  padding-top: 8px;

  @media ${device.md} { padding-top: 0; font-size: 16px; }
  @media ${device.sm} { font-size: 15px; }
`;

const LogoBox = styled.div`
  width: 72px;
  height: 72px;
  background: #f3ebf3;
  border-radius: 12px;
  display: grid;
  place-items: center;
  flex-shrink: 0;

  img { width: 48px; height: 48px; object-fit: contain; }

  @media ${device.md} {
    width: 56px;
    height: 56px;
    img { width: 38px; height: 38px; }
  }

  @media ${device.sm} {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    img { width: 32px; height: 32px; }
  }
`;

const Content = styled.div`
  min-width: 0;
`;

const RoleTitle = styled.h3`
  color: ${INK};
  font-family: ${FONT.alphaLyrae};
  font-size: clamp(30px, 3vw, 40px);
  line-height: 1.15;
  text-transform: uppercase;
  overflow-wrap: anywhere;
  transition: color 0.3s ease;

  /* Qualifier such as "(Full-Stack)" always sits on its own line */
  span { display: block; }

  @media ${device.lg} { font-size: 34px; }
  @media ${device.md} { font-size: 28px; }
  @media ${device.sm} { font-size: 22px; }
  @media ${device.xs} { font-size: 20px; }
`;

const Company = styled.p`
  color: ${ORANGE};
  font-family: ${FONT.oktaNeue};
  font-size: 14px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1.5;
  margin-top: 10px;
  overflow-wrap: anywhere;

  @media ${device.sm} { font-size: 12px; letter-spacing: 0.06em; }
`;

const BodyLabel = styled.p`
  color: ${INK};
  font-family: ${FONT.oktaNeue};
  font-size: 16px;
  font-weight: 500;
  margin: 28px 0 14px;

  @media ${device.sm} { font-size: 15px; margin: 22px 0 12px; }
`;

const PointList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;

  @media ${device.sm} { gap: 8px; }
`;

const PointItem = styled.li`
  position: relative;
  padding-left: 22px;
  color: #4a4a4a;
  font-family: ${FONT.oktaNeue};
  font-size: 17px;
  line-height: 1.6;

  &::before {
    content: "";
    position: absolute;
    left: 0;
    top: 0.68em;
    width: 7px;
    height: 7px;
    background: ${ORANGE};
  }

  @media ${device.sm} { font-size: 15px; line-height: 1.55; padding-left: 18px; }
  @media ${device.xs} { font-size: 14px; }
`;

const HoverableJob = styled(JobItem)`
  @media (hover: hover) {
    &:hover ${RoleTitle} { color: ${ORANGE}; }
  }
`;

/* ================= DATA ================= */

type Experience = {
  id: number;
  title: string;
  /** Shown on its own line under the title, e.g. "(Full-Stack)". */
  titleNote?: string;
  company: string;
  period: string;
  logo?: string;
  points: string[];
};

const experiences: Experience[] = [
  {
    id: 1,
    title: "Software Engineer",
    titleNote: "(Full-Stack)",
    company: "Jamroll Studio · Mirpur DOHS",
    period: "2024 to Present",
    logo: "/jamroll.svg",
    points: [
      "Built full-stack apps with Next.js, Node.js, and MongoDB.",
      "Built WooCommerce stores with payment and courier integrations.",
      "Developed REST APIs and admin dashboards.",
      "Turned Figma designs into responsive UIs with GSAP.",
      "Maintained websites, fixed bugs, and improved performance.",
    ],
  },
  {
    id: 2,
    title: "Software Engineer Intern",
    company: "Prayers Connect Inc. · US based company",
    period: "2023 to 2024",
    logo: "/prayers-connect.png",
    points: [
      "Developed frontend features using React.js, Next.js, and TypeScript.",
      "Built responsive user interfaces with Material UI (MUI).",
      "Assisted with unit testing and debugging across the codebase.",
      "Maintained and improved production features.",
      "Collaborated with an international team following Agile practices.",
    ],
  },
  {
    id: 3,
    title: "Executive Officer",
    titleNote: "(SEO & Web Publishing)",
    company: "TechnoBizz Solutions Limited · Banasree, Dhaka",
    period: "2022 to 2024",
    logo: "/technobizz.svg",
    points: [
      "Conducted SEO research and implemented optimization strategies.",
      "Built quality backlinks to improve website ranking and authority.",
      "Created and optimized SEO-friendly website content.",
      "Managed website publishing and content uploads.",
      "Coordinated with publishers to deliver placements on schedule.",
    ],
  },
];

/* ================= COMPONENT ================= */

export default function Experiences() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useIntroReveal(sectionRef, [
    { ref: labelRef, from: { y: 30, opacity: 0, duration: 0.8, ease: "power3.out" } },
    { ref: headingRef, from: { y: 100, opacity: 0, duration: 1.2, delay: 0.1, ease: "power4.out" } },
    { ref: ctaRef, from: { y: 30, opacity: 0, duration: 0.8, delay: 0.3, ease: "power3.out" } },
  ]);

  useLayoutEffect(() => {
    // Respect reduced motion: content is simply shown as-is.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      // One trigger per job, fired once as it scrolls into view.
      gsap.utils.toArray<HTMLElement>("[data-job]").forEach((job) => {
        gsap.timeline({
          scrollTrigger: { trigger: job, start: "top 85%", once: true },
          defaults: { ease: "power3.out" },
        })
          .from(job.querySelector("[data-line]"), { scaleX: 0, duration: 0.9, ease: "power2.inOut" })
          .from(job.querySelectorAll("[data-meta]"), { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 }, 0.2)
          .from(job.querySelectorAll("[data-head]"), { y: 30, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.25)
          .from(job.querySelectorAll("[data-point]"), { y: 14, opacity: 0, duration: 0.5, stagger: 0.05 }, 0.45);
      });
    }, listRef);

    return () => ctx.revert();
  }, []);

  return (
    <CareerSection ref={sectionRef}>
      <CareerContainer>
        <IntroColumn>
          <Label ref={labelRef}>[Working Experiences]</Label>
          <Heading ref={headingRef}>
            <span>Career</span>
            <span>Growth</span>
            <span>Journey</span>
          </Heading>
          <CtaButton ref={ctaRef} href={RESUME_URL} target="_blank" rel="noopener noreferrer">
            <CtaText>View Full Resume</CtaText>
            <CtaIcon>
              <ArrowIconSVG />
            </CtaIcon>
          </CtaButton>
        </IntroColumn>

        <JobList ref={listRef}>
          {experiences.map((job) => (
            <HoverableJob key={job.id} data-job>
              <TopLine data-line aria-hidden="true" />

              <MetaColumn>
                <Period data-meta>{job.period}</Period>
                {job.logo && (
                  <LogoBox data-meta>
                    <Image
                      src={job.logo}
                      alt={`${job.company.split(" · ")[0]} logo`}
                      width={48}
                      height={48}
                      loading="lazy"
                    />
                  </LogoBox>
                )}
              </MetaColumn>

              <Content>
                <RoleTitle data-head>
                  {job.title}
                  {job.titleNote && <span>{job.titleNote}</span>}
                </RoleTitle>
                <Company data-head>{job.company}</Company>
                <BodyLabel data-head>Responsibilities &amp; Achievements</BodyLabel>
                <PointList>
                  {job.points.map((point) => (
                    <PointItem key={point} data-point>
                      {point}
                    </PointItem>
                  ))}
                </PointList>
              </Content>
            </HoverableJob>
          ))}
        </JobList>
      </CareerContainer>
    </CareerSection>
  );
}
