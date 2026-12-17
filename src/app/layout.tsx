import type { Metadata, Viewport } from "next";
import LenisProvider from "@/components/provider/LenisProvider";
import "./globals.css";
import Footer from "@/components/layout/Footer";
import HydrationWrapper from "@/components/HydratedWrapper";
import StyledComponentsRegistry from "./registry";
import Navbar from "@/components/layout/Navbar";
import PageTransition from "@/components/provider/PageTransition";
import OnekoCat from "@/components/common/OnekoCat/OnekoCat";
import CustomCursor from "@/components/CustomCursor";
import FloatingAssistantLoader from "@/components/assistant/FloatingAssistantLoader";

import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SOCIAL_IMAGE, SOCIAL_PROFILES } from "./seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: SITE_TITLE,
    template: "%s | Moktubat Jaman",
  },

  description: SITE_DESCRIPTION,

  // Home page canonical; /projects sets its own in app/projects/layout.tsx.
  alternates: {
    canonical: `${SITE_URL}/`,
  },

  keywords: [
    "Moktubat Jaman",
    "Software Engineer",
    "Front-End Developer",
    "Frontend Developer",
    "React Developer",
    "React JS Developer",
    "Next.js Developer",
    "Node.js Developer",
    "Express.js Developer",
    "RESTful API Developer",
    "MongoDB Developer",
    "MERN Stack Developer",
    "TypeScript Developer",
    "JavaScript Developer",
    "WordPress Developer",
    "Elementor Expert",
    "WooCommerce Developer",
    "Full Stack Developer",
    "Web Developer",
    "Dhaka Frontend Developer",
    "Freelance Web Developer Bangladesh",
  ],

  authors: [{ name: "Moktubat Jaman" }],

  icons: {
    icon: [{ url: "/MJ-Logo.svg", type: "image/svg+xml" }],
  },

  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
    images: [SOCIAL_IMAGE],
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: SOCIAL_IMAGE.url, alt: SOCIAL_IMAGE.alt }],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: SITE_NAME,
              jobTitle: "Software Engineer (Front-End Development)",
              description:
                "Software Engineer specializing in front-end development with strong expertise in React.js, building modern, dynamic and responsive web applications. Also develops RESTful APIs with Node.js and Express.js, manages data with MongoDB, and builds WordPress websites with Elementor that clients can easily manage and update.",
              url: `${SITE_URL}/`,
              sameAs: SOCIAL_PROFILES,
              knowsAbout: [
                "Front-End Development", "React", "Next.js", "JavaScript", "TypeScript",
                "RESTful APIs", "Node.js", "Express.js", "MongoDB",
                "WordPress", "Elementor", "WooCommerce"
              ],
              address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
            }),
          }}
        />
      </head>
      <body>
        <StyledComponentsRegistry>
          <LenisProvider>
            <HydrationWrapper>
              <PageTransition>
                <Navbar />
                {children}
                <Footer />
              </PageTransition>
            </HydrationWrapper>
          </LenisProvider>
        </StyledComponentsRegistry>
        <CustomCursor />
        <OnekoCat />
        <FloatingAssistantLoader />
      </body>
    </html>
  );
}