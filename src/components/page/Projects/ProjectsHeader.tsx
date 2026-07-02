import { breakpoints } from "@/styles/breakpoints";
import { FONT } from "@/styles/font";
import gsap from "gsap";
import { useLayoutEffect, useRef } from "react";
import styled from "styled-components";


const ProjectsSection = styled.section`
  width: 100%;
  padding: 100px 10px 20px;
  background-color: #1e1e1e;
  position: relative;
  overflow: hidden;
`;

const VideoBackground = styled.video`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.5;
  z-index: 0;
`;

const ProjectsContainer = styled.div`
  max-width: 1320px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
`;

const IntroSection = styled.div`
width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;

  @media (max-width: ${breakpoints.md}) {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
`;

const Title = styled.h1`
  color: #E7E7E7;
  font-size: 96px;
  font-family: ${FONT.alphaLyrae};
  font-weight: 500;
  text-transform: uppercase;
  line-height: 1.1;
  transform: scaleX(0.96);
  transform-origin: left;
  

  @media (max-width: ${breakpoints.md}) {
    font-size: 72px;
  }

  @media (max-width: ${breakpoints.sm}) {
    font-size: 48px;
  }
`;

const Subtitle = styled.p`
  color: #FFFFFF;
  max-width: 600px;
  font-size: 20px;
  font-family: ${FONT.oktaNeue};
  margin-bottom: 8px;

  @media (max-width: ${breakpoints.sm}) {
    font-size: 18px;
  }
`;

const ProjectsHeader = () => {

    const sectionRef = useRef<HTMLElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const subtitleRef = useRef<HTMLParagraphElement>(null);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(titleRef.current, {
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 80%",
                    toggleActions: "play none none reverse",
                },
                x: -100,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
            });

            gsap.from(subtitleRef.current, {
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top 80%",
                    toggleActions: "play none none reverse",
                },
                x: 100,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
            });
        }, sectionRef);

        requestAnimationFrame(() => {
            ScrollTrigger.refresh();
        });

        return () => ctx.revert();
    }, []);

    return (
        <ProjectsSection>
            <VideoBackground autoPlay loop muted playsInline>
                <source src="/bgVideo.mp4" type="video/mp4" />
            </VideoBackground>
            <ProjectsContainer>
                <IntroSection>
                    <Title ref={titleRef}>
                        MY WORKS
                    </Title>
                    <Subtitle ref={subtitleRef}>I’m a passionate Front-End Developer with experience building dynamic, responsive, and modern web applications using React and Node.js.</Subtitle>
                </IntroSection>
            </ProjectsContainer>
        </ProjectsSection>
    );
};

export default ProjectsHeader;