"use client";

import styled, { css, keyframes } from "styled-components";

const ORANGE = "#ff5948";
const FUR = "#2b2b2b";
const INK = "#151515";

const blink = keyframes`
  0%, 93%, 100% { transform: scaleY(1); }
  96% { transform: scaleY(0.08); }
`;
const twitch = keyframes`
  0%, 90%, 100% { transform: rotate(0deg); }
  93% { transform: rotate(-9deg); }
  96% { transform: rotate(3deg); }
`;
const bob = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
`;

const Svg = styled.svg<{ $animate: boolean }>`
  display: block;
  overflow: visible;

  .eye {
    transform-box: fill-box;
    transform-origin: center;
  }
  .ear-l {
    transform-origin: 20px 26px;
  }
  .pupils {
    /* moved by AssistantEffects to follow the pointer */
    transition: transform 0.12s ease-out;
  }

  ${(p) =>
    p.$animate &&
    css`
      .eye { animation: ${blink} 6s infinite; }
      .ear-l { animation: ${twitch} 9s infinite; }
      @media (prefers-reduced-motion: reduce) {
        .eye, .ear-l { animation: none; }
      }
    `}
  @media (prefers-reduced-motion: reduce) {
    .pupils { transition: none; }
  }
`;

/**
 * A small, flat cat face in the portfolio's ink + orange. Pure SVG/CSS, no assets or libraries.
 * Blinks and twitches an ear on its own; `data-cat-pupils` lets AssistantEffects steer the pupils toward the pointer.
 * It is decorative: hidden from assistive technology.
 */
export default function CatMascot({ size = 44, paws = false, animate = true }: { size?: number; paws?: boolean; animate?: boolean }) {
  return (
    <Svg
      $animate={animate}
      width={size}
      height={(size * 56) / 64}
      viewBox="0 0 64 56"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* ears */}
      <g className="ear-l">
        <path d="M11 28 L13 6 L29 18 Z" fill={FUR} stroke={ORANGE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M16 22 L17 12 L24 17 Z" fill={ORANGE} opacity="0.85" />
      </g>
      <g>
        <path d="M53 28 L51 6 L35 18 Z" fill={FUR} stroke={ORANGE} strokeWidth="2" strokeLinejoin="round" />
        <path d="M48 22 L47 12 L40 17 Z" fill={ORANGE} opacity="0.85" />
      </g>
      {/* head */}
      <ellipse cx="32" cy="34" rx="22" ry="17" fill={FUR} stroke={ORANGE} strokeWidth="2" />
      {/* eyes: sclera blinks, pupils follow the pointer */}
      <g className="eye">
        <ellipse cx="23.5" cy="32" rx="5" ry="5.4" fill={ORANGE} />
      </g>
      <g className="eye">
        <ellipse cx="40.5" cy="32" rx="5" ry="5.4" fill={ORANGE} />
      </g>
      <g className="pupils" data-cat-pupils="">
        <ellipse cx="23.5" cy="32" rx="1.6" ry="3.6" fill={INK} />
        <ellipse cx="40.5" cy="32" rx="1.6" ry="3.6" fill={INK} />
      </g>
      {/* nose, mouth, whiskers */}
      <path d="M30 39.5h4l-2 2.4z" fill={ORANGE} />
      <path d="M32 42c0 2.2-1.6 3.4-3.6 3M32 42c0 2.2 1.6 3.4 3.6 3" stroke={ORANGE} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M12 38l-7-1.2M12 41l-7 1.6M52 38l7-1.2M52 41l7 1.6" stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeLinecap="round" />
      {paws && (
        <>
          <ellipse cx="22" cy="53" rx="7" ry="3.6" fill={FUR} stroke={ORANGE} strokeWidth="2" />
          <ellipse cx="42" cy="53" rx="7" ry="3.6" fill={FUR} stroke={ORANGE} strokeWidth="2" />
        </>
      )}
    </Svg>
  );
}

/** The cat sitting on the top edge of a card, looking out at the page. */
export const PeekingCat = styled.div`
  position: absolute;
  right: 18px;
  bottom: calc(100% - 7px);
  z-index: 1;
  pointer-events: none;
  animation: ${bob} 4.5s ease-in-out infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`;
