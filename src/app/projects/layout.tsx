import type { Metadata } from "next";
import { SITE_URL, SITE_NAME, SOCIAL_IMAGE } from "../seo";

// Server-side metadata for /projects (the page itself is a client component).
// Gives this route its own canonical URL and og:url instead of inheriting the home page's.
const title = "Projects";
const description = "Selected projects and case studies by Moktubat Jaman — Software Engineer & Front-End Developer.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE_URL}/projects`,
  },
  openGraph: {
    title: `${title} | ${SITE_NAME}`,
    description,
    url: `${SITE_URL}/projects`,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | ${SITE_NAME}`,
    description,
    images: [{ url: SOCIAL_IMAGE.url, alt: SOCIAL_IMAGE.alt }],
  },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
