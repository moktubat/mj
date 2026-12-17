"use client";

import dynamic from "next/dynamic";

// Loaded after the page is interactive, in its own chunk, so it never delays the portfolio's first paint.
// The button is position: fixed, so it cannot cause layout shift when it appears.
const FloatingAssistant = dynamic(() => import("./FloatingAssistant"), { ssr: false });

export default function FloatingAssistantLoader() {
  return <FloatingAssistant />;
}
