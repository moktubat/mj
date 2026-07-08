'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, cubicBezier, motion } from 'framer-motion';
import Magnetic from '@/components/common/Magnetic';
import styled from 'styled-components';
import { breakpoints } from '@/styles/breakpoints';
import { FONT } from '@/styles/font';
import Link from 'next/link';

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
  { label: 'LinkedIn', href: '#' },
  { label: 'GitHub', href: '#' },
  { label: 'Twitter', href: '#' },
  { label: 'Resume', href: '#' },
];

/* ─── Header ─── */
const HeaderBar = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9900;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px;

  @media screen and (max-width: ${breakpoints.md}) {
    padding: 16px 24px;
  }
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
  font-family: Lexend, sans-serif;
  height: 100vh;
  background-color: rgb(41, 41, 41);
  position: fixed;
  right: 0;
  top: 0;
  color: white;
  z-index: 150;
  min-width: 400px;

  @media screen and (max-width: ${breakpoints.md}) {
    min-width: 100vw;
  }
`;

const NavWrapper = styled.div`
  box-sizing: border-box;
  height: 100%;
  padding: 80px 110px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  @media screen and (max-width: ${breakpoints.md}) {
    padding: 50px;
  }
`;

const NavList = styled.div`
  display: flex;
  flex-direction: column;
  color: #d9d9d9;
  gap: 8px;
  margin-top: 40px;

  @media screen and (max-width: ${breakpoints.md}) {
    font-size: 36px;
  }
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
  gap: 24px;

  @media screen and (max-width: ${breakpoints.md}) {
    gap: 16px;
  }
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
  font-size: 48px;
  line-height: 60px;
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

  @media screen and (max-width: ${breakpoints.md}) {
    font-size: 32px;
    line-height: 44px;
  }
`;

const MenuLabelWrapper = styled.div`
  position: relative;
  overflow: hidden;
`;

const MenuLabelBase = styled.span`
  font-family: ${FONT.oktaNeue};
  font-size: 32px;
  font-weight: 400;
  letter-spacing: -0.64px;
  text-transform: uppercase;
  display: block;
  white-space: nowrap;

  @media screen and (max-width: ${breakpoints.md}) {
    font-size: 20px;
  }
`;

const MenuLabelDark = styled(MenuLabelBase)`
  color: #e7e7e7;
`;

const MenuLabelLight = styled(MenuLabelBase)`
  color: #1e1e1e;
  position: absolute;
  inset: 0;
`;

const LogoWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const LogoBase = styled(Link)`
  display: flex;
  align-items: center;

  svg {
    width: 61px;
    height: 68px;
  }

  @media screen and (max-width: ${breakpoints.md}) {
    svg {
      width: 44px;
      height: 49px;
    }
  }
`;

const LogoDark = styled(LogoBase)`
  color: #e7e7e7;
`;

const LogoLight = styled(LogoBase)`
  position: absolute;
  inset: 0;
  color: #1e1e1e;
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
`;

const MJLogoSVG = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="61" height="68" viewBox="0 0 61 68" fill="none">
    <g clipPath="url(#clip0_2249_7747)">
      <path d="M42.2932 0L42.0757 30.7923C42.0757 40.7828 33.9801 48.9683 23.8172 48.9683L0.00195312 49.1826V68L23.9496 67.7857C44.327 67.7857 61.0004 51.395 61.0004 31.3628V0H42.2932Z" fill="currentColor" />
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
  const [navTheme, setNavTheme] = useState<'light' | 'dark'>('dark');
  const [clipY, setClipY] = useState<{ y: number; incomingTheme: 'light' | 'dark' } | null>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const [logoClipY, setLogoClipY] = useState<{ y: number; incomingTheme: 'light' | 'dark' } | null>(null);


  useEffect(() => {
    const update = () => {
      if (!labelRef.current || !logoRef.current) return;

      const sections = document.querySelectorAll<HTMLElement>("[data-navbar-theme]");

      const labelRect = labelRef.current.getBoundingClientRect();
      const logoRect = logoRef.current.getBoundingClientRect();

      const labelMid = labelRect.top + labelRect.height / 2;

      let nextTheme: "light" | "dark" = "dark";

      let nextClip: { y: number; incomingTheme: "light" | "dark" } | null = null;
      let nextLogoClip: { y: number; incomingTheme: "light" | "dark" } | null = null;

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const theme = section.dataset.navbarTheme as "light" | "dark";

        if (rect.top <= labelMid && rect.bottom >= labelMid) {
          nextTheme = theme;
        }

        if (!isActive) {
          const labelOverlap =
            Math.min(rect.bottom, labelRect.bottom) -
            Math.max(rect.top, labelRect.top);

          if (labelOverlap > 0 && !nextClip) {
            const y =
              ((Math.max(rect.top, labelRect.top) - labelRect.top) /
                labelRect.height) *
              100;

            nextClip = {
              y,
              incomingTheme: theme,
            };
          }

          const logoOverlap =
            Math.min(rect.bottom, logoRect.bottom) -
            Math.max(rect.top, logoRect.top);

          if (logoOverlap > 0 && !nextLogoClip) {
            const y =
              ((Math.max(rect.top, logoRect.top) - logoRect.top) /
                logoRect.height) *
              100;

            nextLogoClip = {
              y,
              incomingTheme: theme,
            };
          }
        }
      });

      if (!isActive) {
        setNavTheme(nextTheme);
        setClipY(nextClip);
        setLogoClipY(nextLogoClip);
      }
    };

    update();

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);

    document.fonts?.ready.then(update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("load", update);
    };
  }, [isActive]);

  const height = typeof window !== 'undefined' ? window.innerHeight : 800;
  const initialPath = `M100 0 L100 ${height} Q-100 ${height / 2} 100 0`;
  const targetPath = `M100 0 L100 ${height} Q100 ${height / 2} 100 0`;
  const curve = {
    initial: { d: initialPath },
    enter: { d: targetPath, transition: { duration: 1, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] } },
    exit: { d: initialPath, transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] as [number, number, number, number] } },
  };



  return (
    <>
      <HeaderBar>
        <LogoWrapper ref={logoRef}>
          <LogoDark href="/">
            <MJLogoSVG />
          </LogoDark>
          <LogoLight
            href="/"
            style={{
              clipPath: isActive
                ? 'inset(0 0 100% 0)'
                : logoClipY !== null
                  ? logoClipY.incomingTheme === 'light'
                    ? `inset(${logoClipY.y}% 0 0 0)`
                    : `inset(0 0 ${100 - logoClipY.y}% 0)`
                  : navTheme === 'light'
                    ? 'inset(0 0 0 0)'
                    : 'inset(0 0 100% 0)',
            }}
          >
            <MJLogoSVG />
          </LogoLight>
        </LogoWrapper>
        <Magnetic>
          <MenuBtn
            onClick={() => setIsActive((prev) => !prev)}
            aria-expanded={isActive}
            aria-label={isActive ? "Close menu" : "Open menu"}
          >
            <MenuLabelWrapper ref={labelRef}>
              <MenuLabelDark>{isActive ? 'Close' : 'Menu'}</MenuLabelDark>
              <MenuLabelLight
                style={{
                  clipPath: isActive
                    ? 'inset(0 0 100% 0)'
                    : clipY !== null
                      ? clipY.incomingTheme === 'light'
                        ? `inset(${clipY.y}% 0 0 0)`
                        : `inset(0 0 ${100 - clipY.y}% 0)`
                      : navTheme === 'light'
                        ? 'inset(0 0 0 0)'
                        : 'inset(0 0 100% 0)',
                }}
              >
                {isActive ? 'Close' : 'Menu'}
              </MenuLabelLight>
            </MenuLabelWrapper>
          </MenuBtn>
        </Magnetic>
      </HeaderBar>

      <AnimatePresence mode="wait">
        {isActive && (
          <Menu variants={menuSlide} initial="initial" animate="enter" exit="exit">
            <NavWrapper>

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
                    <SocialLink key={item.label} href={item.href}>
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
    </>
  );
}