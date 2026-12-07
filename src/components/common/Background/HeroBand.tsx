'use client';

import { useEffect, useRef, useState, memo } from 'react';
import * as THREE from 'three';
import styled from 'styled-components';

function hasWebGL(): boolean {
    try {
        const c = document.createElement('canvas');
        return !!(c.getContext('webgl') || c.getContext('webgl2'));
    } catch {
        return false;
    }
}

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

const vert = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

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

const BandContainer = styled.div`
  width: 100%;
  height: 100%;
`;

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
    const materialRef = useRef<THREE.ShaderMaterial | null>(null);
    const rafRef = useRef<number | null>(null);

    const [supported] = useState(() => {
        if (typeof window === 'undefined') return false;
        return hasWebGL();
    });

    const pointerTarget = useRef(new THREE.Vector2(0, 0));
    const pointerCurrent = useRef(new THREE.Vector2(0, 0));
    const rectRef = useRef({ left: 0, top: 0, width: 1, height: 1 });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!supported) return;

        const container = containerRef.current;
        if (!container) return;

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const geometry = new THREE.PlaneGeometry(2, 2);

        const material = new THREE.ShaderMaterial({
            vertexShader: vert,
            fragmentShader: frag,
            uniforms: {
                uCanvas: { value: new THREE.Vector2(1, 1) },
                uTime: { value: 0 },
                uSpeed: { value: speed },
                uRot: { value: new THREE.Vector2(1, 0) },
                uColor: { value: new THREE.Vector3(0.66, 0.33, 0.97) },
                uScale: { value: scale },
                uFrequency: { value: frequency },
                uWarpStrength: { value: warpStrength },
                uBandWidth: { value: bandWidth },
                uYOffset: { value: yOffset },
                uFadeTop: { value: fadeTop },
                uPointer: { value: new THREE.Vector2(0, 0) },
                uMouseInfluence: { value: mouseInfluence },
                uIterations: { value: iterations },
                uIntensity: { value: intensity },
            },
            premultipliedAlpha: true,
            transparent: true,
        });
        materialRef.current = material;
        scene.add(new THREE.Mesh(geometry, material));

        let renderer: THREE.WebGLRenderer | null = null;
        let clock: THREE.Clock | null = null;
        let ro: ResizeObserver | undefined;
        let isInitialized = false;
        let isVisible = false;
        // Raw pointer position; converted to canvas space once per rendered frame
        // (calling getBoundingClientRect on every mousemove forced extra layouts).
        let clientX = -1;
        let clientY = -1;
        let hasPointer = false;

        const handleResize = () => {
            if (!renderer) return;
            const w = container.clientWidth || 1;
            const h = container.clientHeight || 1;
            renderer.setSize(w, h, false);
            material.uniforms.uCanvas.value.set(w, h);
            rectRef.current = container.getBoundingClientRect();
        };

        const handlePointer = (e: MouseEvent) => {
            clientX = e.clientX;
            clientY = e.clientY;
            hasPointer = true;
        };

        const initRenderer = () => {
            if (isInitialized) return;
            isInitialized = true;
            try {
                renderer = new THREE.WebGLRenderer({
                    antialias: false,
                    powerPreference: 'high-performance',
                    alpha: true,
                });
            } catch {
                return;
            }

            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.setPixelRatio(0.5); // 4x cheaper, invisible difference for soft glow
            renderer.setClearColor(0x000000, 0);
            renderer.domElement.style.width = '100%';
            renderer.domElement.style.height = '100%';
            renderer.domElement.style.display = 'block';
            container.appendChild(renderer.domElement);

            clock = new THREE.Clock();
            handleResize();

            if (typeof ResizeObserver !== 'undefined') {
                ro = new ResizeObserver(handleResize);
                ro.observe(container);
            } else {
                window.addEventListener('resize', handleResize);
            }

            window.addEventListener('mousemove', handlePointer, { passive: true });

            const loop = () => {
                if (!renderer || !clock || !isVisible) { rafRef.current = null; return; }
                const dt = clock.getDelta();

                if (hasPointer) {
                    const r = container.getBoundingClientRect();
                    pointerTarget.current.set(
                        ((clientX - r.left) / r.width) * 2 - 1,
                        -(((clientY - r.top) / r.height) * 2 - 1)
                    );
                    hasPointer = false;
                }
                material.uniforms.uTime.value = clock.elapsedTime;

                const amt = Math.min(1, dt * 4);
                pointerCurrent.current.lerp(pointerTarget.current, amt);
                material.uniforms.uPointer.value.copy(pointerCurrent.current);

                renderer.render(scene, camera);
                rafRef.current = requestAnimationFrame(loop);
            };
            startLoop = () => {
                if (rafRef.current === null && isVisible) {
                    if (clock) clock.elapsedTime -= clock.getDelta(); // resume where it paused, no jump
                    rafRef.current = requestAnimationFrame(loop);
                }
            };
            startLoop();
        };
        let startLoop = () => {};

        // Init lazily, then keep observing: the shader only renders while on screen
        // (it used to keep rendering full-screen every frame after scrolling away).
        const io = new IntersectionObserver(
            ([entry]) => {
                isVisible = entry.isIntersecting;
                if (isVisible) {
                    initRenderer();
                    startLoop();
                }
            },
            { rootMargin: '200px' }
        );
        io.observe(container);

        return () => {
            io.disconnect();
            if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

            if (ro) {
                ro.disconnect();
            } else {
                window.removeEventListener('resize', handleResize);
            }
            window.removeEventListener('mousemove', handlePointer);

            if (renderer) {
                geometry.dispose();
                material.dispose();
                renderer.dispose();
                renderer.forceContextLoss();
                if (renderer.domElement?.parentElement === container) {
                    container.removeChild(renderer.domElement);
                }
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [supported]);

    useEffect(() => {
        const mat = materialRef.current;
        if (!mat) return;

        mat.uniforms.uSpeed.value = speed;
        mat.uniforms.uScale.value = scale;
        mat.uniforms.uFrequency.value = frequency;
        mat.uniforms.uWarpStrength.value = warpStrength;
        mat.uniforms.uBandWidth.value = bandWidth;
        mat.uniforms.uYOffset.value = yOffset;
        mat.uniforms.uFadeTop.value = fadeTop;
        mat.uniforms.uMouseInfluence.value = mouseInfluence;
        mat.uniforms.uIterations.value = iterations;
        mat.uniforms.uIntensity.value = intensity;

        const hex = color.replace('#', '').trim();
        const r = parseInt(hex.slice(0, 2), 16) / 255;
        const g = parseInt(hex.slice(2, 4), 16) / 255;
        const b = parseInt(hex.slice(4, 6), 16) / 255;
        mat.uniforms.uColor.value.set(r, g, b);

        const rad = (rotation * Math.PI) / 180;
        mat.uniforms.uRot.value.set(Math.cos(rad), Math.sin(rad));
    }, [color, rotation, speed, scale, frequency, warpStrength, bandWidth, yOffset, fadeTop, mouseInfluence, iterations, intensity]);

    if (!supported) return <BandContainer className={className} style={style} />;

    return <BandContainer ref={containerRef} className={className} style={style} />;
});

export default BgBand;