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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://moktubat.vercel.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Moktubat Jaman — Frontend Developer",
    template: "%s | Moktubat Jaman",
  },

  description:
    "Frontend Developer specializing in React, Next.js, and the MERN stack (MongoDB, Express.js, React, Node.js), with additional expertise in WordPress, Elementor, and WooCommerce. Building fast, modern, SEO-friendly, and high-performing websites.",

  keywords: [
    "Moktubat Jaman",
    "Frontend Developer",
    "React Developer",
    "React JS Developer",
    "Next.js Developer",
    "Node.js Developer",
    "Express.js Developer",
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
    title: "Moktubat Jaman — Frontend Developer",
    description:
      "Frontend Developer specializing in React, Next.js, and the MERN stack, with additional expertise in WordPress, Elementor, and WooCommerce.",
    url: siteUrl,
    siteName: "Moktubat Jaman",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Moktubat Jaman — Frontend Developer",
    description:
      "Frontend Developer specializing in React, Next.js, and the MERN stack, with additional expertise in WordPress, Elementor, and WooCommerce.",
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
              name: "Moktubat Jaman",
              jobTitle: "Frontend Developer",
              url: siteUrl,
              knowsAbout: [
                "React", "Next.js", "TypeScript", "Node.js", "Express.js",
                "MongoDB", "WordPress", "Elementor", "WooCommerce"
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
      </body>
    </html>
  );
}