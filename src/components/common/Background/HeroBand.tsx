'use client';

import { useEffect, useRef, memo } from 'react';
import styled from 'styled-components';

/*
 * Full-screen shader band behind the hero.
 *
 * This used to be drawn with three.js, which put the whole library (~0.5 MB of
 * minified JS) on the critical path of the home page just to draw one quad.
 * It now talks to WebGL directly: same shader, same uniforms, same 0.5 pixel
 * ratio and the same "render only while on screen" loop, so the output is
 * identical, without the library.
 */

const frag = `
precision mediump float;
uniform vec2 uCanvas;
uniform float uTime;
uniform float uSpeed;
uniform vec2 uRot;
uniform vec3 uColor;
uniform float uScale;
uniform float uFrequency;
uniform float uWarpStrength;
uniform float uBandWidth;
uniform float uYOffset;
uniform float uFadeTop;
uniform vec2 uPointer;
uniform float uMouseInfluence;
uniform int uIterations;
uniform float uIntensity;
varying vec2 vUv;

void main() {
  float t = uTime * uSpeed;
  vec2 uv = vUv;
  uv.y += uYOffset;
  vec2 p = uv * 2.0 - 1.0;
  vec2 rp = vec2(p.x * uRot.x - p.y * uRot.y, p.x * uRot.y + p.y * uRot.x);
  float aspect = uCanvas.x / uCanvas.y;
  vec2 q = vec2(rp.x * aspect, rp.y);
  float invScale = 1.0 / max(uScale, 0.0001);
  q *= invScale;
  q /= 0.5 + 0.2 * dot(q, q);
  q += (uPointer - rp) * uMouseInfluence * 0.2;
  q += 0.2 * cos(t) - 7.56;

  for (int i = 0; i < 5; i++) {
    if (i >= uIterations) break;
    vec2 r = sin(1.5 * (q.yx * uFrequency) + 2.0 * cos(q * uFrequency));
    q = q + (r - q) * uWarpStrength;
  }

  float m = length(q + sin(5.0 * q.y * uFrequency - 3.0 * t) * 0.25);

  float w = 1.0 - exp(-6.0 / exp(6.0 * m));
  w = pow(clamp(w, 0.0, 1.0), uBandWidth);
  w *= smoothstep(uFadeTop, 0.0, vUv.y);
  w *= uIntensity;

  vec3 col = uColor * w;
  col = clamp(col, 0.0, 1.0) * w;

  gl_FragColor = vec4(col, w);
}
`;

// Full-screen triangle pair; uv derived from position (same as the old PlaneGeometry(2, 2)).
const vert = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const PIXEL_RATIO = 0.5; // 4x cheaper, invisible difference for a soft glow

export interface BgBandProps {
    className?: string;
    style?: React.CSSProperties;
    color?: string;
    rotation?: number;
    speed?: number;
    scale?: number;
    frequency?: number;
    warpStrength?: number;
    bandWidth?: number;
    yOffset?: number;
    fadeTop?: number;
    mouseInfluence?: number;
    iterations?: number;
    intensity?: number;
}

interface Params {
    color: [number, number, number];
    rot: [number, number];
    speed: number;
    scale: number;
    frequency: number;
    warpStrength: number;
    bandWidth: number;
    yOffset: number;
    fadeTop: number;
    mouseInfluence: number;
    iterations: number;
    intensity: number;
}

const BandContainer = styled.div`
  width: 100%;
  height: 100%;
`;

function hexToRgb(color: string): [number, number, number] {
    const hex = color.replace('#', '').trim();
    return [
        parseInt(hex.slice(0, 2), 16) / 255,
        parseInt(hex.slice(2, 4), 16) / 255,
        parseInt(hex.slice(4, 6), 16) / 255,
    ];
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
    }
    return s;
}

const BgBand = memo(function BgBand({
    className,
    style,
    color = '#A855F7',
    rotation = 90,
    speed = 0.2,
    scale = 1,
    frequency = 1,
    warpStrength = 1,
    bandWidth = 0.14,
    yOffset = 0.3,
    fadeTop = 0.75,
    mouseInfluence = 0.3,
    iterations = 1,
    intensity = 1.25,
}: BgBandProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const paramsRef = useRef<Params | null>(null);

    // Props are read by the render loop through a ref, so changing them never restarts WebGL.
    useEffect(() => {
        const rad = (rotation * Math.PI) / 180;
        paramsRef.current = {
            color: hexToRgb(color),
            rot: [Math.cos(rad), Math.sin(rad)],
            speed, scale, frequency, warpStrength, bandWidth, yOffset, fadeTop, mouseInfluence, iterations, intensity,
        };
    }, [color, rotation, speed, scale, frequency, warpStrength, bandWidth, yOffset, fadeTop, mouseInfluence, iterations, intensity]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let canvas: HTMLCanvasElement | null = null;
        let gl: WebGLRenderingContext | null = null;
        let program: WebGLProgram | null = null;
        let buffer: WebGLBuffer | null = null;
        let u: Record<string, WebGLUniformLocation | null> = {};
        let raf: number | null = null;
        let ro: ResizeObserver | undefined;
        let initialized = false;
        let isVisible = false;
        let cssW = 1;
        let cssH = 1;

        // Clock: elapsed seconds, paused while off screen (resumes without a jump).
        let elapsed = 0;
        let last = 0;

        // Raw pointer position; converted to canvas space once per rendered frame.
        let clientX = -1;
        let clientY = -1;
        let hasPointer = false;
        const pointerTarget = [0, 0];
        const pointerCurrent = [0, 0];

        const handleResize = () => {
            if (!canvas || !gl) return;
            cssW = container.clientWidth || 1;
            cssH = container.clientHeight || 1;
            canvas.width = Math.floor(cssW * PIXEL_RATIO);
            canvas.height = Math.floor(cssH * PIXEL_RATIO);
            gl.viewport(0, 0, canvas.width, canvas.height);
        };

        const handlePointer = (e: MouseEvent) => {
            clientX = e.clientX;
            clientY = e.clientY;
            hasPointer = true;
        };

        const loop = (now: number) => {
            if (!gl || !program || !isVisible) { raf = null; return; }
            const dt = Math.max(0, (now - last) / 1000);
            last = now;
            elapsed += dt;

            if (hasPointer) {
                const r = container.getBoundingClientRect();
                pointerTarget[0] = ((clientX - r.left) / r.width) * 2 - 1;
                pointerTarget[1] = -(((clientY - r.top) / r.height) * 2 - 1);
                hasPointer = false;
            }
            const amt = Math.min(1, dt * 4);
            pointerCurrent[0] += (pointerTarget[0] - pointerCurrent[0]) * amt;
            pointerCurrent[1] += (pointerTarget[1] - pointerCurrent[1]) * amt;

            const p = paramsRef.current;
            if (p) {
                gl.uniform2f(u.uCanvas, cssW, cssH);
                gl.uniform1f(u.uTime, elapsed);
                gl.uniform1f(u.uSpeed, p.speed);
                gl.uniform2f(u.uRot, p.rot[0], p.rot[1]);
                gl.uniform3f(u.uColor, p.color[0], p.color[1], p.color[2]);
                gl.uniform1f(u.uScale, p.scale);
                gl.uniform1f(u.uFrequency, p.frequency);
                gl.uniform1f(u.uWarpStrength, p.warpStrength);
                gl.uniform1f(u.uBandWidth, p.bandWidth);
                gl.uniform1f(u.uYOffset, p.yOffset);
                gl.uniform1f(u.uFadeTop, p.fadeTop);
                gl.uniform2f(u.uPointer, pointerCurrent[0], pointerCurrent[1]);
                gl.uniform1f(u.uMouseInfluence, p.mouseInfluence);
                gl.uniform1i(u.uIterations, p.iterations);
                gl.uniform1f(u.uIntensity, p.intensity);
            }

            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
            raf = requestAnimationFrame(loop);
        };

        const startLoop = () => {
            if (raf === null && isVisible && gl) {
                last = performance.now(); // skip the time spent off screen
                raf = requestAnimationFrame(loop);
            }
        };

        const init = () => {
            if (initialized) return;
            initialized = true;

            canvas = document.createElement('canvas');
            gl = canvas.getContext('webgl', {
                alpha: true,
                antialias: false,
                premultipliedAlpha: true,
                depth: false,
                stencil: false,
                powerPreference: 'high-performance',
            });
            if (!gl) { canvas = null; return; } // no WebGL: leave the (empty) layer, as before

            const vs = compile(gl, gl.VERTEX_SHADER, vert);
            const fs = compile(gl, gl.FRAGMENT_SHADER, frag);
            const prog = gl.createProgram();
            if (!vs || !fs || !prog) { gl = null; canvas = null; return; }
            gl.attachShader(prog, vs);
            gl.attachShader(prog, fs);
            gl.linkProgram(prog);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; canvas = null; return; }
            program = prog;
            gl.useProgram(program);

            buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
            const loc = gl.getAttribLocation(program, 'position');
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

            // Premultiplied-alpha blending, as three.js used for this material.
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

            u = {};
            for (const name of ['uCanvas', 'uTime', 'uSpeed', 'uRot', 'uColor', 'uScale', 'uFrequency', 'uWarpStrength',
                'uBandWidth', 'uYOffset', 'uFadeTop', 'uPointer', 'uMouseInfluence', 'uIterations', 'uIntensity']) {
                u[name] = gl.getUniformLocation(program, name);
            }

            canvas.style.width = '100%';
            canvas.style.height = '100%';
            canvas.style.display = 'block';
            container.appendChild(canvas);
            handleResize();

            if (typeof ResizeObserver !== 'undefined') {
                ro = new ResizeObserver(handleResize);
                ro.observe(container);
            } else {
                window.addEventListener('resize', handleResize);
            }
            window.addEventListener('mousemove', handlePointer, { passive: true });
        };

        // Init lazily, then keep observing: the shader only renders while on screen.
        const io = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting;
                if (isVisible) {
                    init();
                    startLoop();
                }
            },
            { rootMargin: '200px' }
        );
        io.observe(container);

        return () => {
            io.disconnect();
            if (raf !== null) cancelAnimationFrame(raf);
            if (ro) ro.disconnect();
            else window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handlePointer);

            if (gl) {
                if (buffer) gl.deleteBuffer(buffer);
                if (program) gl.deleteProgram(program);
                gl.getExtension('WEBGL_lose_context')?.loseContext();
            }
            if (canvas?.parentElement === container) container.removeChild(canvas);
        };
    }, []);

    return <BandContainer ref={containerRef} className={className} style={style} />;
});

export default BgBand;
