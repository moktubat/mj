"use client";

import styled from "styled-components";
import DotField from "@/components/common/Background/DotField";
import BgBand from "@/components/common/Background/HeroBand";

const BandLayer = styled(BgBand).withConfig({
    shouldForwardProp: (prop) => prop !== "$pin",
}) <{ $pin: "top" | "bottom" }>`
  position: absolute;
  mix-blend-mode: screen;
  height: 150%;
  pointer-events: none;
  z-index: 1;

  ${({ $pin }) =>
        $pin === "bottom"
            ? `bottom: 0; left: 0; right: 0;`
            : `inset: 0;`}
`;

const BottomFadeSvg = styled.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
`;

export interface SectionBackgroundProps {
    id: string;
    pin?: "top" | "bottom";
    fadeColor?: string;
}

const SectionBackground: React.FC<SectionBackgroundProps> = ({
    id,
    pin = "top",
    fadeColor = "#1e1e1e",
}) => {
    return (
        <>
            <DotField
                dotRadius={1.5}
                dotSpacing={22} /* Increased from 14 to cut dot count by ~2.5x */
                cursorRadius={500}
                cursorForce={0.1}
                bulgeOnly
                bulgeStrength={67}
                glowRadius={160}
                sparkle={false}
                waveAmplitude={0}
                gradientFrom="rgba(255, 89, 72, 0.35)"
                gradientTo="rgba(255, 140, 100, 0.20)"
            />

            <BandLayer
                $pin={pin}
                color="#ff5948"
                speed={0.2}
                frequency={1}
                bandWidth={0.14}
                rotation={90}
                fadeTop={0.75}
                iterations={1}
                intensity={1.25}
                scale={1}
                warpStrength={1}
                yOffset={0.3}
                mouseInfluence={0.3}
            />

            <BottomFadeSvg preserveAspectRatio="none" viewBox="0 0 1 1">
                <defs>
                    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={fadeColor} stopOpacity="0" />
                        <stop offset="50%" stopColor={fadeColor} stopOpacity="0" />
                        <stop offset="60%" stopColor={fadeColor} stopOpacity="0.03" />
                        <stop offset="68%" stopColor={fadeColor} stopOpacity="0.1" />
                        <stop offset="74%" stopColor={fadeColor} stopOpacity="0.22" />
                        <stop offset="80%" stopColor={fadeColor} stopOpacity="0.38" />
                        <stop offset="85%" stopColor={fadeColor} stopOpacity="0.55" />
                        <stop offset="90%" stopColor={fadeColor} stopOpacity="0.72" />
                        <stop offset="94%" stopColor={fadeColor} stopOpacity="0.87" />
                        <stop offset="97%" stopColor={fadeColor} stopOpacity="0.95" />
                        <stop offset="100%" stopColor={fadeColor} stopOpacity="1" />
                    </linearGradient>
                </defs>

                <rect width="1" height="1" fill={`url(#${id})`} />
            </BottomFadeSvg>
        </>
    );
};

export default SectionBackground;