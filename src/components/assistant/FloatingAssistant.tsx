"use client";

import { usePathname } from "next/navigation";
import styled, { keyframes } from "styled-components";
import { FONT } from "@/styles/font";
import CatMascot from "./CatMascot";

const ORANGE = "#ff5948";
const INK = "#1e1e1e";
const ONLINE = "#3ddc84";

/* Everything that animates here is transform or opacity only: no layout, no repaint of the page behind. */
const enter = keyframes`from { opacity: 0; transform: translateY(10px) scale(0.85); } to { opacity: 1; transform: none; }`;
const breathe = keyframes`
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.9; transform: scale(1.14); }
`;
const ring = keyframes`
  0% { opacity: 0.55; transform: scale(1); }
  80%, 100% { opacity: 0; transform: scale(1.65); }
`;
const online = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(61, 220, 132, 0.55); }
  70%, 100% { box-shadow: 0 0 0 6px rgba(61, 220, 132, 0); }
`;

const Halo = styled.span`
  position: absolute;
  inset: -16px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 89, 72, 0.42) 0%, rgba(255, 89, 72, 0.14) 45%, rgba(255, 89, 72, 0) 70%);
  pointer-events: none;
  will-change: transform, opacity;
  animation: ${breathe} 3.6s ease-in-out infinite;
`;

const Pulse = styled.span<{ $delay?: string }>`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 1.5px solid ${ORANGE};
  pointer-events: none;
  will-change: transform, opacity;
  animation: ${ring} 3s ease-out infinite;
  animation-delay: ${(p) => p.$delay ?? "0s"};
`;

const Face = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  border-radius: 50%;
`;

const Chip = styled.span`
  position: absolute;
  z-index: 2;
  top: -7px;
  left: -7px;
  padding: 3px 6px 2px;
  border-radius: 100px;
  border: 2px solid ${INK};
  background: ${ORANGE};
  color: #fff;
  font-family: ${FONT.oktaNeue};
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1;
  transition: transform 0.25s cubic-bezier(0.65, 0, 0.35, 1);
`;

const Dot = styled.span`
  position: absolute;
  z-index: 2;
  right: 1px;
  bottom: 1px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: ${ONLINE};
  border: 2px solid ${INK};
  animation: ${online} 2.4s ease-out infinite;
`;

const Tip = styled.span`
  position: absolute;
  z-index: 3;
  right: calc(100% + 14px);
  top: 50%;
  transform: translate(8px, -50%);
  padding: 9px 13px;
  border-radius: 10px;
  background: ${INK};
  border: 1px solid rgba(255, 89, 72, 0.45);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  color: #fff;
  font-family: ${FONT.oktaNeue};
  font-size: 13px;
  line-height: 1;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.2s ease;
`;

const Link = styled.a`
  position: fixed;
  right: max(22px, env(safe-area-inset-right));
  bottom: max(22px, env(safe-area-inset-bottom));
  z-index: 9000;
  width: 62px;
  height: 62px;
  display: block;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 25%, #2d2d2d, ${INK} 70%);
  border: 1.5px solid rgba(255, 89, 72, 0.85);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.2), 0 0 22px rgba(255, 89, 72, 0.28);
  /* backwards (not both): a held final keyframe would pin transform and block the hover lift */
  animation: ${enter} 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.3s ease;

  @media (hover: hover) {
    &:hover {
      transform: translateY(-4px) scale(1.07);
      border-color: ${ORANGE};
      box-shadow: 0 16px 34px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(0, 0, 0, 0.2), 0 0 34px rgba(255, 89, 72, 0.55);
    }
    &:hover ${Halo} { animation-duration: 1.8s; }
    &:hover ${Chip} { transform: scale(1.12) rotate(-6deg); }
  }
  &:hover ${Tip}, &:focus-visible ${Tip} { opacity: 1; transform: translate(0, -50%); }
  &:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 4px;
    border-color: ${ORANGE};
    box-shadow: 0 0 34px rgba(255, 89, 72, 0.55);
  }

  /* touch screens have no hover, so a tooltip would never show */
  @media (hover: none) { ${Tip} { display: none; } }

  @media (max-width: 480px) {
    width: 56px;
    height: 56px;
    right: max(16px, env(safe-area-inset-right));
    bottom: max(16px, env(safe-area-inset-bottom));
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
    &:hover { transform: none; }
    ${Halo} { animation: none; opacity: 0.6; }
    ${Pulse} { animation: none; opacity: 0; }
    ${Dot} { animation: none; }
    ${Chip} { transition: none; }
  }
`;

/**
 * Floating entry point to the assistant. Opens /assistant in a NEW tab so visitors keep their place.
 * A plain <a> (not next/link) on purpose: the site's page-transition router must not intercept it.
 */
export default function FloatingAssistant() {
  const pathname = usePathname();
  if (pathname?.startsWith("/assistant")) return null;

  return (
    <Link
      href="/assistant"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with my AI Assistant (opens in a new tab)"
    >
      <Halo aria-hidden="true" />
      <Pulse aria-hidden="true" />
      <Pulse aria-hidden="true" $delay="1.5s" />
      <Face aria-hidden="true">
        <CatMascot size={38} />
      </Face>
      <Chip aria-hidden="true">AI</Chip>
      <Dot aria-hidden="true" />
      <Tip role="tooltip">Chat with my AI Assistant</Tip>
    </Link>
  );
}
