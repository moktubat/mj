'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, cubicBezier, LazyMotion, m as motion } from 'framer-motion';
import Magnetic from '@/components/common/Magnetic';
import styled from 'styled-components';
import { breakpoints } from '@/styles/breakpoints';
import { FONT } from '@/styles/font';
import Link from 'next/link';
import { device } from '@/styles/device';
import { getLenis } from '@/hooks/useLenis';

// The menu's animation code is fetched after the page loads instead of shipping with it.
const loadMotionFeatures = () => import('@/utils/motionFeatures').then((mod) => mod.default);

/* ─── Animations ─── */
const menuSlide = {
  initial: { x: 'calc(100% + 100px)' },
  enter: { x: '0', transition: { duration: 0.8, ease: cubicBezier(0.76, 0, 0.24, 1) } },
  exit: { x: 'calc(100% + 100px)', transition: { duration: 0.8, ease: cubicBezier(0.76, 0, 0.24, 1) } },
};

const slide = {
  initial: { x: 80 },
  enter: (i: number) => ({ x: 0, transition: { duration: 0.8, ease: cubicBezier(0.76, 0, 0.24, 1), delay: 0.05 * i }, }),
  exit: (i: number) => ({ x: 80, transition: { duration: 0.8, ease: cubicBezier(0.76, 0, 0.24, 1), delay: 0.05 * i }, }),
};

const scale = {
  open: { scale: 1, transition: { duration: 0.3 } },
  closed: { scale: 0, transition: { duration: 0.4 } },
};

/* ─── Data ─── */
const navItems = [
  { title: 'Home', href: '/' },
  { title: 'About', href: '/#about' },
  { title: 'Projects', href: '/projects' },
  { title: 'Services', href: '/#services' },
  { title: 'Experience', href: '/#experience' },
  { title: 'Contact', href: '/#contact' },
];

const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/moktubat/' },
  { label: 'GitHub', href: 'https://github.com/moktubat' },
  { label: 'Twitter', href: 'https://x.com/moktubat' },
  { label: 'Resume', href: 'https://drive.google.com/file/d/1L1WMy0F2QvBhxhumRD6W1VNAQ6ZOkveA/view?usp=drive_link' },
];

/* ─── Header ─── */
const HeaderBar = styled.header`
  position: fixed;
  top: 0; left: 0; right: 0;
  z-index: 9900;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;

  @media ${device.md} { padding: 16px 10px; }
  @media ${device.sm} { padding: 12px 10px; }
  @media ${device.shortLandscape} { padding: 12px 10px; }
`;


const MenuBtn = styled.button`
  cursor: pointer;
  padding: 6px 0;
  background: none;
  border: none;
  appearance: none;
`;


/* ─── Slide-out Menu Panel ─── */
const Menu = styled(motion.div)`
  height: 100vh;
  height: 100dvh;
  background-color: rgb(41, 41, 41);
  position: fixed;
  right: 0; top: 0;
  color: white;
  z-index: 150;
  width: 100%;
  max-width: 580px;

  @media ${device.md} {
    width: 70%;
  }
`;

const NavWrapper = styled.div`
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  touch-action: pan-y;
  &::-webkit-scrollbar { display: none; }
  -ms-overflow-style: none;
  scrollbar-width: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  /* vertical spacing scales with viewport height so short laptop screens fit */
  gap: clamp(24px, 4vh, 40px);
  padding: clamp(72px, 9vh, 80px) 110px clamp(24px, 6vh, 64px);

  @media ${device.xl} { padding-left: 80px; padding-right: 80px; }
  @media ${device.lg} { padding-left: 64px; padding-right: 64px; }
  @media ${device.md} { padding: 56px 40px 32px; }
  @media ${device.sm} { padding: 48px 32px 24px; }
  @media ${device.shortLandscape} { padding-top: 56px; padding-bottom: 20px; gap: 16px; }
`;

const NavList = styled.div`
  display: flex;
  flex-direction: column;
  color: #d9d9d9;
  gap: clamp(0px, 0.8vh, 8px);
  margin-top: clamp(8px, 3vh, 40px);
`;

const SectionHeader = styled.div`
  color: #d9d9d9;
  border-bottom: 1px solid rgb(153, 153, 153);
  font-family: ${FONT.oktaNeue};
  font-size: 14px;
  text-transform: uppercase;
  padding-bottom: 12px;
  margin-bottom: 12px;

  @media screen and (max-width: ${breakpoints.md}) {
    font-size: 11px;
  }
`;

const SocialList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 24px;

  @media ${device.md} { gap: 12px 16px; }
`;

const SocialLink = styled(Link)`
  text-decoration: none;
  color: #999;
  font-family: ${FONT.oktaNeue};
  font-size: 14px;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: color 0.2s ease;

  &:hover {
    color: #ff5948;
  }

  @media screen and (max-width: ${breakpoints.md}) {
    font-size: 12px;
  }
`;

const LinkWrapper = styled(motion.div)`
  position: relative;
  display: flex;
  align-items: center;
`;

const Indicator = styled(motion.div)`
  width: 15px;
  height: 15px;
  background-color: white;
  border-radius: 50%;
  position: absolute;
  left: -25px;
`;

const NavLink = styled(Link)`
  text-decoration: none;
  color: #d9d9d9;
  font-family: ${FONT.alphaLyrae};
  /* capped by width breakpoints, shrinks with viewport height */
  font-size: clamp(24px, 5.5vh, 48px);
  line-height: 1.25;
  font-weight: 500;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.4s cubic-bezier(0.76, 0, 0.24, 1),
              transform 0.4s cubic-bezier(0.76, 0, 0.24, 1);
  display: inline-block;

  &:hover {
    color: #ff5948;
    text-decoration: none;
  }

  @media ${device.lg} { font-size: clamp(24px, 5vh, 40px); }
  @media ${device.md} { font-size: clamp(22px, 5vh, 32px); }
  @media ${device.sm} { font-size: clamp(20px, 4.5vh, 24px); }
  @media ${device.shortLandscape} { font-size: 20px; }
`;

const MenuLabel = styled.span`
  font-family: ${FONT.oktaNeue};
  font-size: 32px;
  font-weight: 400;
  letter-spacing: -0.64px;
  text-transform: uppercase;
  display: block;
  white-space: nowrap;
  color: #FF5948;

  @media screen and (max-width: ${breakpoints.md}) {
    font-size: 20px;
  }

  @media screen and (max-width: ${breakpoints.sm}) {
    font-size: 16px;
  }

  @media ${device.shortLandscape} { font-size: 20px; }
`;

const LogoWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  color: #e7e7e7; /* fixed color, no theme switching */

  svg {
    width: 61px;
    height: 68px;
  }

  @media ${device.md} { svg { width: 44px; height: 49px; } }
  @media ${device.sm} { svg { width: 36px; height: 40px; } }
  @media ${device.shortLandscape} { svg { width: 36px; height: 40px; } }
`;

/* ─── SVG Curve ─── */
const SvgCurve = styled.svg`
  position: absolute;
  top: 0;
  left: -99px;
  width: 100px;
  height: 100%;
  stroke: none;
  fill: rgb(41, 41, 41);

  @media ${device.md} {
    display: none;
  }
`;

const MJLogoSVG = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="61" height="68" viewBox="0 0 61 68" fill="none">
    <g clipPath="url(#clip0_2249_7747)">
      <path d="M42.2932 0L42.0757 30.7923C42.0757 40.7828 33.9801 48.9683 23.8172 48.9683L0.00195312 49.1826V68L23.9496 67.7857C44.327 67.7857 61.0004 51.395 61.0004 31.3628V0H42.2932Z" fill="#FF5948" />
      <path d="M39.6599 28.5075V0L21.123 17.8953V46.4028C31.3604 46.4028 39.6599 39.5362 39.6599 28.5075Z" fill="#FF5948" />
      <path d="M18.5368 17.8953L0 0V46.4028H18.5368V17.8953Z" fill="#FF5948" />
    </g>
    <defs>
      <clipPath id="clip0_2249_7747">
        <rect width="61" height="68" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

/* ════════════════════════════════════════
   Main Component
════════════════════════════════════════ */
export default function Navbar() {
  const [isActive, setIsActive] = useState(false);
  const pathname = usePathname();
  const [selectedIndicator, setSelectedIndicator] = useState(pathname);
  const height = typeof window !== 'undefined' ? window.innerHeight : 800;

  useEffect(() => {
    // Lenis scrolls the page from JS, so overflow:hidden alone doesn't stop it — pause it too.
    if (isActive) {
      getLenis()?.stop();
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      getLenis()?.start();
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      getLenis()?.start();
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isActive]);

  const initialPath = `M100 0 L100 ${height} Q-100 ${height / 2} 100 0`;
  const targetPath = `M100 0 L100 ${height} Q100 ${height / 2} 100 0`;
  const curve = {
    initial: { d: initialPath },
    enter: { d: targetPath, transition: { duration: 1, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] } },
    exit: { d: initialPath, transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] } },
  };



  return (
    <LazyMotion features={loadMotionFeatures}>
      <HeaderBar>
        <LogoWrapper>
          <Logo href="/">
            <MJLogoSVG />
          </Logo>
        </LogoWrapper>
        <Magnetic>
          <MenuBtn
            onClick={() => setIsActive((prev) => !prev)}
            aria-expanded={isActive}
            aria-label={isActive ? "Close menu" : "Open menu"}
          >
            <MenuLabel>{isActive ? 'Close' : 'Menu'}</MenuLabel>
          </MenuBtn>
        </Magnetic>
      </HeaderBar>

      <AnimatePresence mode="wait">
        {isActive && (
          <Menu variants={menuSlide} initial="initial" animate="enter" exit="exit">
            <NavWrapper data-lenis-prevent>

              {/* Nav links */}
              <NavList onMouseLeave={() => setSelectedIndicator(pathname)}>
                <SectionHeader>Navigation</SectionHeader>
                {navItems.map((item, index) => (
                  <LinkWrapper
                    key={item.href}
                    onMouseEnter={() => setSelectedIndicator(item.href)}
                    custom={index}
                    variants={slide}
                    initial="initial"
                    animate="enter"
                    exit="exit"
                  >
                    <Indicator variants={scale} animate={selectedIndicator === item.href ? 'open' : 'closed'} />
                    <NavLink href={item.href} onClick={() => setIsActive(false)}>
                      {item.title}
                    </NavLink>
                  </LinkWrapper>
                ))}
              </NavList>

              {/* Social Links */}

              <div>
                <SectionHeader>Socials</SectionHeader>
                <SocialList>
                  {socialLinks.map((item) => (
                    <SocialLink
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item.label}
                    </SocialLink>
                  ))}
                </SocialList>
              </div>
            </NavWrapper>

            <SvgCurve>
              <motion.path variants={curve} initial="initial" animate="enter" exit="exit" />
            </SvgCurve>
          </Menu>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}