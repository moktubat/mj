import type { Metadata } from "next";
import { SITE_URL } from "../seo";

// An app screen, not content: keep it out of search results (opening it can also spend AI quota).
export const metadata: Metadata = {
  title: "MOKTUBAT_AGENT — AI assistant",
  description: "Ask MOKTUBAT_AGENT about Moktubat Jaman's projects, skills and work experience.",
  alternates: { canonical: `${SITE_URL}/assistant` },
  robots: { index: false, follow: false },
};

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
  return children;
}
