"use client";

import styled from "styled-components";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { breakpoints } from "@/styles/breakpoints";
import ProjectCard from "@/components/common/ProjectCard";
import { projectsData } from "@/components/common/projects.data";
import { device } from "@/styles/device";

gsap.registerPlugin(ScrollTrigger);

/* ================= STYLED COMPONENTS ================= */
const Section = styled.section`
  padding: 100px 10px;
  background: #1e1e1e;

  @media (max-width: ${breakpoints.md}) {
    padding: 80px 10px;
  }

  @media (max-width: ${breakpoints.sm}) {
    padding: 60px 10px;
  }
`;

const Container = styled.div`
  max-width: 1320px;
  margin: 0 auto;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32px;

  @media ${device.lg} { grid-template-columns: 1fr; gap: 20px; }
  @media ${device.sm} { gap: 16px; }
`;

/* ================= COMPONENT ================= */
const AllProjects: React.FC = () => {

    return (
        <Section>
            <Container>
                <Grid>
                    {projectsData.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </Grid>
            </Container>
        </Section>
    );
};

export default AllProjects;
