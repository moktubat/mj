'use client';

import { useEffect, useRef } from 'react';

export interface AnimatedCounterProps {
    /** Final value. */
    value: number;
    /** Text before the number, e.g. "$". */
    prefix?: string;
    /** Text after the number, e.g. "+", "%", "K". */
    suffix?: string;
    /** Minimum integer digits, zero-padded: pad={2} renders 3 as "03". */
    pad?: number;
    /** Decimal places to show. */
    decimals?: number;
    /** Insert thousands separators (19000 → 19,000). */
    separator?: boolean;
    /** Animation length in ms. */
    duration?: number;
    /** How much of the element must be visible before it starts (0–1). */
    threshold?: number;
}

const format = (n: number, { prefix = '', suffix = '', pad = 0, decimals = 0, separator = false }: AnimatedCounterProps) => {
    const fixed = n.toFixed(decimals);
    const [intPart, frac] = fixed.split('.');
    let int = intPart.padStart(pad, '0');
    if (separator) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return `${prefix}${int}${frac ? `.${frac}` : ''}${suffix}`;
};

/** easeOutExpo: fast start, long gentle settle. */
const ease = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/**
 * Counts from 0 to `value` once, the first time it scrolls into view.
 *
 * - Writes straight to the DOM on each frame: no React re-renders.
 * - An invisible copy of the final text reserves the width, so the layout never shifts.
 * - Screen readers get the final value only; reduced-motion users see it immediately.
 * - Inherits all typography from its parent, so it can replace a plain number anywhere.
 */
export default function AnimatedCounter(props: AnimatedCounterProps) {
    const { value, duration = 2000, threshold = 0.4 } = props;
    const numberRef = useRef<HTMLSpanElement>(null);
    const finalText = format(value, props);

    useEffect(() => {
        const el = numberRef.current;
        if (!el) return;

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            el.textContent = finalText;
            return;
        }

        let rafId = 0;
        const run = () => {
            const start = performance.now();
            const tick = (now: number) => {
                const t = Math.min((now - start) / duration, 1);
                // Round down so the final digit only appears when the count lands.
                const step = 10 ** (props.decimals ?? 0);
                el.textContent = format(t === 1 ? value : Math.floor(value * ease(t) * step) / step, props);
                if (t < 1) rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        };

        // Fire once, then stop observing: scrolling back up won't restart it.
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    io.disconnect();
                    run();
                }
            },
            { threshold }
        );
        io.observe(el);

        return () => {
            io.disconnect();
            cancelAnimationFrame(rafId);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [finalText, duration, threshold]);

    return (
        <span aria-label={finalText} style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
            {/* The invisible final text alone sizes the box; the moving number sits on top
                out of flow, so wider in-between digits ("00+" vs "50+") can't shift the layout. */}
            <span aria-hidden="true" style={{ visibility: 'hidden' }}>
                {finalText}
            </span>
            <span ref={numberRef} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0 }}>
                {format(0, props)}
            </span>
        </span>
    );
}
