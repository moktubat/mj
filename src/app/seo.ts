// Shared SEO values (used by the root layout, /projects layout, sitemap and robots).
// Production domain; NEXT_PUBLIC_SITE_URL can override it (e.g. for a custom domain).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://moktubat.vercel.app").replace(/\/+$/, "");

export const SITE_NAME = "Moktubat Jaman";

export const SITE_TITLE = "Moktubat Jaman — Software Engineer & Front-End Developer";

export const SITE_DESCRIPTION =
  "Software Engineer specializing in front-end development with React and Next.js, plus Node.js/Express REST APIs, MongoDB and WordPress/Elementor. Based in Dhaka.";

// Social sharing card (public/social_thumb.jpg, served as-is; its real size is 1188 × 624).
export const SOCIAL_IMAGE = {
  url: `${SITE_URL}/social_thumb.jpg`,
  width: 1188,
  height: 624,
  type: "image/jpeg",
  alt: "Moktubat Jaman — Front-End Developer: React, Next.js, MERN Stack. Dhaka, Bangladesh.",
};

export const SOCIAL_PROFILES = [
  "https://www.facebook.com/moktubat/",
  "https://github.com/moktubat",
  "https://www.linkedin.com/in/moktubat/",
  "https://x.com/moktubat",
];
