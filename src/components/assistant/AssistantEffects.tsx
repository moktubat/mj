"use client";

import { useEffect, useRef } from "react";
import styled from "styled-components";

const ORANGE = "#ff5948";

/**
 * Scoped to /assistant: a soft orange ring that trails the pointer, and the cat's pupils that look toward it.
 *
 * - The system pointer stays in charge (see the cursor overrides in AssistantApp): this ring only decorates it,
 *   so clicking, text selection and the text caret behave natively.
 * - Off on touch / coarse pointers and when the visitor prefers reduced motion.
 * - State is written straight to the DOM (data-attributes + transform) so moving the mouse never re-renders React.
 */
const Ring = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 30px;
  height: 30px;
  margin: -15px 0 0 -15px;
  border: 1.5px solid ${ORANGE};
  border-radius: 50%;
  pointer-events: none;
  z-index: 10001;
  opacity: 0;
  will-change: transform;
  transition: opacity 0.2s ease, width 0.2s ease, height 0.2s ease, margin 0.2s ease, background-color 0.2s ease;

  &[data-on="true"] { opacity: 0.75; }
  &[data-hover="true"] {
    width: 46px;
    height: 46px;
    margin: -23px 0 0 -23px;
    background: rgba(255, 89, 72, 0.14);
    opacity: 1;
  }
  /* over text fields the system caret is the right cue: stay out of the way */
  &[data-field="true"] { opacity: 0; }

  @media (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce) { display: none; }
`;

const HOVERABLE = "a, button, [role='button'], summary, select, label[for]";
const FIELD = "textarea, input, [contenteditable='true']";
const FOLLOW = 0.22;

export default function AssistantEffects() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!ring || !fine || reduced) return;

    let tx = -100, ty = -100, x = -100, y = -100;
    let raf = 0;
    let last = 0;
    let eyesDirty = false;

    const look = () => {
      eyesDirty = false;
      document.querySelectorAll<SVGGElement>("[data-cat-pupils]").forEach((g) => {
        const svg = g.ownerSVGElement;
        if (!svg) return;
        const r = svg.getBoundingClientRect();
        if (!r.width) return;
        const dx = Math.max(-1, Math.min(1, (tx - (r.left + r.width / 2)) / 260));
        const dy = Math.max(-1, Math.min(1, (ty - (r.top + r.height / 2)) / 260));
        g.style.transform = `translate(${(dx * 2).toFixed(2)}px, ${(dy * 1.6).toFixed(2)}px)`;
      });
    };

    const tick = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(t - last, 64) : 16.7;
      last = t;
      const k = 1 - Math.pow(1 - FOLLOW, dt / 16.7); // same feel at 60 / 120 / 144 Hz
      x += (tx - x) * k;
      y += (ty - y) * k;
      ring.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (eyesDirty) look();
      if (Math.abs(tx - x) > 0.2 || Math.abs(ty - y) > 0.2) raf = requestAnimationFrame(tick);
      else last = 0; // settled: sleep until the next move
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (ring.dataset.on !== "true") {
        x = tx = e.clientX; // appear where the pointer is, not sweeping in from the corner
        y = ty = e.clientY;
        ring.dataset.on = "true";
      }
      tx = e.clientX;
      ty = e.clientY;
      const el = e.target instanceof Element ? e.target : null;
      ring.dataset.hover = String(!!el?.closest(HOVERABLE));
      ring.dataset.field = String(!!el?.closest(FIELD));
      eyesDirty = true;
      wake();
    };
    const onLeave = () => {
      ring.dataset.on = "false";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <Ring ref={ringRef} aria-hidden="true" />;
}
