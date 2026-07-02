'use client';

import styled from "styled-components";
import AllProjects from "@/components/page/Projects/AllProjects";
import ProjectsHeader from "@/components/page/Projects/ProjectsHeader";

const PageWrapper = styled.div`
  position: relative;
  z-index: 10;
`;

const ProjectsPage = () => {
    return (
        <PageWrapper>
            <ProjectsHeader />
            <AllProjects />
        </PageWrapper>
    );
};

export default ProjectsPage;