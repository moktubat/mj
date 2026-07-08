import type { Metadata, Viewport } from "next";
import LenisProvider from "@/components/provider/LenisProvider";
import "./globals.css";
import Footer from "@/components/layout/Footer";
import HydrationWrapper from "@/components/HydratedWrapper";
import StyledComponentsRegistry from "./registry";
import Navbar from "@/components/layout/Navber";
import PageTransition from "@/components/provider/PageTransition";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL!;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Moktubat Jaman — Frontend Developer",
    template: "%s | Moktubat Jaman",
  },

  description:
    "Frontend Developer specializing in React, Next.js, TypeScript, Tailwind CSS, and the MERN stack. Building fast, modern, and responsive web applications.",

  keywords: [
    "Moktubat Jaman",
    "Frontend Developer",
    "Next.js Developer",
    "React Developer",
    "TypeScript Developer",
    "MERN Stack Developer",
    "JavaScript Developer",
    "Web Developer",
    "Dhaka Frontend Developer",
  ],

  authors: [{ name: "Moktubat Jaman" }],

  openGraph: {
    title: "Moktubat Jaman — Frontend Developer",
    description:
      "Frontend Developer specializing in React, Next.js, TypeScript, Tailwind CSS, and the MERN stack.",
    url: siteUrl,
    siteName: "Moktubat Jaman",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Moktubat Jaman — Frontend Developer",
    description:
      "Frontend Developer specializing in React, Next.js, TypeScript, Tailwind CSS, and the MERN stack.",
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
      </body>
    </html>
  );
}