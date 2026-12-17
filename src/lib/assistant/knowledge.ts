import { projectsData } from "@/components/common/projects.data";

/**
 * Structured knowledge base for MOKTUBAT_AGENT, in 14 categories. This file is the single source of truth:
 * the system prompt (prompt.ts) and the Q&A / offline FAQs (faq.ts) are both built from it.
 *
 * Source rule:
 *   - Facts from the portfolio itself (Experiences, Services, Skills, About counters, projects.data.ts, llms.txt).
 *   - Facts supplied directly by the owner (profile, exact employment dates, project roles, education, courses,
 *     availability). These are marked "owner-supplied" and win over the portfolio where they differ.
 * Where nothing is known the value is `NOT_PROVIDED`. Nothing is invented.
 * Anything unresolved lives in `pendingVerification` at the bottom and is NOT part of the assistant's prompt.
 *
 * Public information only. No private email address, phone number or home address belongs in this file.
 */

export const NOT_PROVIDED = "Not provided";

/* ───────── 1. Personal profile ───────── */
export const profile = {
  name: "Moktubat Jaman",
  agentOwner: "Moktubat",
  role: "Full-stack Developer",
  portfolioTitle: "Software Engineer",
  primaryFocus: "Full-stack Development",
  location: "Dhaka, Bangladesh",
  summary:
    "A Full-stack Developer based in Dhaka, Bangladesh. He builds web applications with React.js, Next.js and TypeScript on the front end, and REST APIs and admin dashboards with Node.js, Express.js and MongoDB on the back end. He also builds WordPress and WooCommerce stores.",
  workStyle:
    "A team player who enjoys solving problems, learning new technologies and collaborating to deliver efficient, high-quality digital solutions with a focus on performance and innovation.",
  stackHeadline: ["React", "Next.js", "TypeScript", "Node.js"],
  /** Owner-supplied. */
  typescript: "Approximately 2 years of TypeScript experience, with good working knowledge (self-reported).",
  /** Numbers shown in the portfolio's About section. Do not add them up or compare them with employment dates. */
  stats: { yearsExperience: "3+", projectsCompleted: "50+", happyClients: "30+" },
} as const;

/* ───────── 2. Technical skills (owner-supplied list, plus the portfolio's own skills) ───────── */
export const skills = {
  Frontend: ["React.js", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Styled Components", "GSAP", "Responsive UI development", "Figma-to-UI implementation"],
  Backend: ["Node.js", "Express.js", "NestJS", "REST API development", "Authentication", "Admin dashboards"],
  Database: ["MongoDB", "PostgreSQL", "Prisma"],
  "E-commerce and CMS": ["WordPress", "Elementor", "WooCommerce", "SSLCommerz integration", "Pathao integration", "Steadfast integration"],
  SEO: ["SEO research", "SEO optimization", "Backlink building", "SEO-friendly content", "Web publishing"],
  "Animation and interaction": ["GSAP", "Framer Motion", "Three.js"],
  Tools: ["Git", "GitHub"],
} as const;

/* ───────── 3-6, 10-11. Topic notes ───────── */
export const topics = {
  frontend: {
    summary:
      "He builds responsive web applications with React.js, Next.js, TypeScript and Tailwind CSS, and converts Figma designs into pixel-perfect interfaces with GSAP animations.",
    details: [
      "At Jamroll Studio: builds responsive web applications with Next.js, React.js, TypeScript and Tailwind CSS, and converts Figma designs into pixel-perfect user interfaces with GSAP animations.",
      "At Prayers Connect: developed frontend features with React.js, Next.js and TypeScript, and responsive interfaces with Material UI (MUI).",
      "Other tools listed in the portfolio: Styled Components, Framer Motion, Three.js.",
    ],
  },
  typescript: {
    summary: "Approximately 2 years of TypeScript experience, with good working knowledge (self-reported).",
    details: [
      "Used at Jamroll Studio (Next.js, React.js, TypeScript, Tailwind CSS) and at Prayers Connect (React.js, Next.js, TypeScript).",
      "Listed with TypeScript in the portfolio's projects, for example Kazi Sports, Proshar, Inkam App and CraftCV.",
    ],
  },
  backend: {
    summary:
      "Backend work centres on Node.js, Express.js and MongoDB (REST APIs and admin dashboards). NestJS is also on his skill list. PostgreSQL and Prisma are listed in the portfolio.",
    details: [
      "At Jamroll Studio: creates REST APIs and admin dashboards with Node.js, Express.js and MongoDB.",
      "Kazi Sports (real client project): he developed the full website independently, frontend and backend.",
      "Roopelle (an online beauty store): frontend built with Next.js and backend built with NestJS. His specific role on it, and whether it was a client or personal project, are not provided.",
    ],
  },
  restApi: {
    summary: "REST API development with Node.js, Express.js and MongoDB, together with admin dashboards.",
    details: [
      "At Jamroll Studio: creates REST APIs and admin dashboards using Node.js, Express.js and MongoDB.",
      "The portfolio lists REST APIs and authentication among his services.",
    ],
  },
  payments: {
    summary:
      "At Jamroll Studio he builds WordPress and WooCommerce stores with SSLCommerz (payment gateway) and Pathao and Steadfast (courier) integrations. Kazi Sports, a real client project he developed independently, is described as a booking platform with secure online payments.",
    notProvided:
      "Which payment provider Kazi Sports uses, and any other payment integrations beyond SSLCommerz, are not provided.",
  },
  ecommerce: {
    summary:
      "WordPress and WooCommerce: at Jamroll Studio he builds stores with SSLCommerz, Pathao and Steadfast integrations. The portfolio also lists Elementor and WooCommerce among his CMS skills.",
  },
  seo: {
    summary:
      "SEO and web publishing was his role at TechnoBizz Solutions Limited (Executive Officer, SEO & Web Publishing, September 2020 – January 2024).",
  },
  devops: {
    summary:
      "Docker, Kubernetes and DevOps are listed as professional interests. Hands-on DevOps experience has not been confirmed. Docker does appear among the tools shown on his portfolio.",
    notProvided:
      "He does not claim proficiency in Docker or Kubernetes, and what he has used Docker for is not provided.",
  },
} as const;

/* ───────── Services (portfolio Services section) ───────── */
export const services = [
  {
    title: "Front-End Development",
    tags: ["React", "Next.js", "GSAP", "Responsive UI", "Performance Optimization"],
    description:
      "Fast, responsive, scalable front-end interfaces with modern JavaScript, TypeScript and GSAP-powered animations, optimized for performance and SEO.",
  },
  {
    title: "UI/UX Integration",
    tags: ["Figma to Code", "Framer", "Tailwind CSS", "Pixel-Perfect UI", "Design Systems"],
    description:
      "Converts Figma and Adobe XD designs into pixel-perfect, fully responsive React/Next.js interfaces using Tailwind CSS.",
  },
  {
    title: "Full-Stack Development",
    tags: ["Node.js", "Express.js", "MongoDB", "REST APIs", "Authentication"],
    description:
      "Secure RESTful APIs, authentication systems and full-stack MERN applications from database to deployment.",
  },
  {
    title: "WordPress Development",
    tags: ["WordPress", "Elementor", "WooCommerce", "Custom Themes", "SEO Ready"],
    description:
      "WordPress websites and WooCommerce online stores built with Elementor, focused on performance, flexibility and SEO-friendly, easy-to-manage designs.",
  },
] as const;

/* ───────── 8-9. Working experiences. Periods are owner-supplied and kept exactly as given. ───────── */
export const experiences = [
  {
    company: "Jamroll Studio",
    place: "Mirpur DOHS",
    title: "Software Engineer",
    period: "February 2024 – Present",
    website: null,
    responsibilities: [
      "Built responsive web applications using Next.js, React.js, TypeScript, and Tailwind CSS.",
      "Built WordPress and WooCommerce stores with SSLCommerz, Pathao, and Steadfast integrations.",
      "Created REST APIs and admin dashboards using Node.js, Express.js, and MongoDB.",
      "Converted Figma designs into pixel-perfect user interfaces with GSAP animations.",
      "Maintained websites, fixed bugs, and improved performance.",
    ],
  },
  {
    company: "Prayers Connect",
    place: "US based company",
    title: "Software Engineer (Intern)",
    period: "December 2023 – June 2024",
    website: "https://prayersconnect.com/",
    responsibilities: [
      "Developed frontend features using React.js, Next.js, and TypeScript.",
      "Built responsive user interfaces with Material UI (MUI).",
      "Assisted with unit testing and debugging application features.",
      "Maintained production features and localization consistency.",
      "Collaborated with the engineering team using Agile practices.",
    ],
  },
  {
    company: "TechnoBizz Solutions Limited",
    place: "Banasree, Dhaka",
    title: "Executive Officer (SEO & Web Publishing)",
    period: "September 2020 – January 2024",
    website: null,
    responsibilities: [
      "Conducted SEO research and implemented optimization strategies.",
      "Built quality backlinks to improve website ranking and authority.",
      "Created SEO-friendly content.",
      "Managed web publishing and website uploads.",
      "Coordinated with publishers to deliver placements on schedule.",
    ],
  },
] as const;

/* ───────── 7. Projects (from the portfolio's data file, so they cannot disagree) ───────── */
/**
 * Owner-confirmed corrections that win over projects.data.ts for the assistant ONLY. The portfolio's own project
 * entry is deliberately left untouched until the owner approves changing it (see pendingVerification).
 * `link: null` means the portfolio's link is not repeated, because it is unconfirmed that it points at this build.
 */
const projectOverrides: Record<string, { tags: string[]; link: null; stack: string }> = {
  Roopelle: {
    tags: ["Next.js", "NestJS"],
    link: null,
    stack: "Frontend: Next.js. Backend: NestJS (owner-confirmed). Nothing else about its stack is confirmed: never say it does or does not use any other technology, for example WordPress or WooCommerce",
  },
};

export const projects = projectsData.map((p) => {
  const o = projectOverrides[p.title];
  return {
    title: p.title,
    category: p.category,
    tags: o ? o.tags : p.tags,
    description: p.description,
    link: o ? o.link : p.link === "#" ? null : p.link,
    stack: o?.stack ?? null,
  };
});

/**
 * Owner-supplied classification for the projects whose role is known. Keyed by the title in projects.data.ts.
 * Every other project: its role is NOT broken down. Do not call them individual, client or paid projects.
 */
export const projectRoles: Record<string, { type: string; role: string; note?: string; alias?: string }> = {
  "Kazi Sports": {
    type: "Real client project",
    role: "Independently developed the full website: frontend development, backend development, full-stack implementation.",
  },
  "Loop Space": {
    alias: "Loop Space Studio",
    type: "Portfolio showcase project",
    role: "Independently developed the frontend.",
    note: "Dummy data is used for showcase purposes. A live URL has not been provided.",
  },
};

/* ───────── 12. Education and courses (owner-supplied) ───────── */
export const education = {
  degrees: [
    {
      name: "Bachelor of Science (B.Sc.)",
      institution: "Bangladesh University",
      department: "Computer Science and Engineering",
      passingYear: "2024",
      cgpa: "3.59",
    },
    {
      name: "Diploma in Engineering",
      institution: "Naogaon Polytechnic Institute",
      department: "Computer Technology",
      duration: "Four years",
      board: "Bangladesh Technical Education Board, Dhaka",
      passingYear: "2017",
      cgpa: "3.05",
    },
    {
      name: "Secondary School Certificate (SSC)",
      institution: "Ghughudanga High School and College",
      group: "Science",
      board: "Dinajpur",
      passingYear: "2013",
      cgpa: NOT_PROVIDED,
    },
  ],
  courses: [
    {
      name: "Complete Web Development Course",
      provider: "Programming Hero (Jhankar Mahbub)",
      duration: "Six months",
      year: "2023",
    },
  ],
  experienceCertificates: ["TechnoBizz Solutions Limited", "Prayers Connect Inc."],
  professionalCertifications: NOT_PROVIDED,
} as const;

/* ───────── 14. Contact and availability ───────── */
export const contact = {
  /** A public professional email has not been provided. Do not give out any email address. */
  email: NOT_PROVIDED,
  location: "Dhaka, Bangladesh",
  github: "https://github.com/moktubat",
  linkedin: "https://www.linkedin.com/in/moktubat/",
  x: "https://x.com/moktubat",
  facebook: "https://www.facebook.com/moktubat/",
  portfolio: "https://moktubat.vercel.app",
  contactSection: "https://moktubat.vercel.app/#contact",
  availability: {
    open: true,
    summary: "He is open to professional opportunities.",
    terms: NOT_PROVIDED,
    unconfirmed: ["Freelance", "Full-time", "Remote", "On-site", "Contract"],
  },
} as const;

/* ───────── 13. Professional interests. Interests are NOT claims of experience. ───────── */
export const interests = [
  "Docker",
  "Kubernetes",
  "DevOps",
  "Backend architecture",
  "Payment integrations",
  "Scalable applications",
] as const;

/** What is NOT known. The assistant must not fill these gaps. */
export const notDocumented = [
  "A public professional email address (never give out any email address)",
  "Phone number, home address and other private details",
  "Which employment arrangements he accepts: freelance, full-time, remote, on-site or contract (only that he is open to opportunities)",
  "Hands-on Docker, Kubernetes or wider DevOps proficiency (interests only)",
  "Professional certifications (only the course and experience certificates listed above)",
  "CGPA for the SSC",
  "A live URL for Loop Space Studio",
  "Karughor (details unresolved)",
  "His specific role on Roopelle, whether it was a client or personal project, and its live URL (only its stack is confirmed)",
  "Roles on the other listed projects (only Kazi Sports and Loop Space are classified)",
  "Which payment provider Kazi Sports uses",
  "Hosting, CDN, email, image or validation services used in any project",
  "Salary, rates or hiring terms",
  "Seniority level: he is not described as a senior developer",
] as const;

/**
 * Unresolved facts. NOT used by the assistant. To publish one, confirm it, then move it into the relevant section
 * above with the exact wording approved.
 */
export const pendingVerification = [
  'Roopelle: the owner confirmed it uses Next.js (frontend) and NestJS (backend). The portfolio entry (projects.data.ts, "project-2") still lists WordPress, Elementor and WooCommerce and links https://roopelle.com/. It is unconfirmed whether that link is the Next.js/NestJS build, whether any WordPress/WooCommerce part remains, and what his role was (client or personal, independent or team). The assistant states only the confirmed stack and omits the link.',
  "Karughor: the submitted details were ambiguous and repeated another project's URL. Nothing is claimed.",
  'Loop Space Studio: live URL pending. (The submitted URL belonged to Kazi Sports and must not be assigned to it.) The portfolio lists the project as "Loop Space"; the name "Loop Space Studio" is treated as the same project.',
  "bKash Tokenized Payment, Mongoose, Cloudinary, Resend, Zod, Hostinger Node.js hosting, Cloudflare: suggested earlier, never confirmed, not used.",
  'The names "Kazi Turf" / "Kazi Sports Arena" (the portfolio lists "Kazi Sports").',
  "Employment arrangements accepted (freelance, full-time, remote, on-site, contract).",
  "A public professional email address.",
  "Hands-on Docker / Kubernetes / DevOps experience, if any.",
  "SSC CGPA.",
  "Date mismatch on the public portfolio: its Experiences section still shows TechnoBizz 2022 to 2024, Prayers Connect 2023 to 2024 and Jamroll 2024 to Present, while the owner supplied the exact dates above. The assistant uses the owner-supplied dates.",
] as const;

/* ───────── Prompt rendering ───────── */
const bullets = (items: readonly string[]) => items.map((s) => `    * ${s}`).join("\n");

/** Plain-text rendering of the knowledge base, used inside the system prompt. */
export function buildKnowledgeText(): string {
  const L: string[] = [];

  L.push("## 1. PERSONAL PROFILE");
  L.push(`Name: ${profile.name} (the owner; the agent calls him "Moktubat")`);
  L.push(`Role: ${profile.role}`);
  L.push(`Primary focus: ${profile.primaryFocus}`);
  L.push(`Location: ${profile.location}`);
  L.push(`Summary: ${profile.summary}`);
  L.push(`TypeScript: ${profile.typescript}`);
  L.push(
    `Portfolio About-section numbers: ${profile.stats.yearsExperience} years of experience, ${profile.stats.projectsCompleted} projects completed, ${profile.stats.happyClients} happy clients (quote them as portfolio figures only; never add up or compare them with the employment dates). ${projects.length} projects are featured in detail.`,
  );
  L.push(`Working style: ${profile.workStyle}`);

  L.push("\n## 2. TECHNICAL SKILLS (self-reported; do not call him an expert in any of them)");
  for (const [group, items] of Object.entries(skills)) L.push(`${group}: ${items.join(", ")}`);
  L.push("Services offered:");
  for (const s of services) L.push(`  - ${s.title} (${s.tags.join(", ")}): ${s.description}`);

  L.push("\n## 3. FRONTEND DEVELOPMENT");
  L.push(topics.frontend.summary);
  L.push(bullets(topics.frontend.details));
  L.push(`TypeScript: ${topics.typescript.summary}`);
  L.push(bullets(topics.typescript.details));

  L.push("\n## 4. BACKEND DEVELOPMENT");
  L.push(topics.backend.summary);
  L.push(bullets(topics.backend.details));

  L.push("\n## 5. REST API DEVELOPMENT");
  L.push(topics.restApi.summary);
  L.push(bullets(topics.restApi.details));

  L.push("\n## 6. PAYMENT INTEGRATIONS AND E-COMMERCE");
  L.push(topics.payments.summary);
  L.push(`Not provided: ${topics.payments.notProvided}`);
  L.push(topics.ecommerce.summary);

  L.push(`\n## 7. PROJECTS (${projects.length} listed in the portfolio)`);
  L.push("Roles are known ONLY for the projects marked [ROLE]. For every other project his role is not broken down: never call it individual, client, paid or team work.");
  for (const p of projects) {
    const r = projectRoles[p.title];
    const role = r ? ` [ROLE: ${r.type}. ${r.role}${r.note ? " " + r.note : ""}${r.alias ? ` Also called "${r.alias}".` : ""}]` : "";
    L.push(`- ${p.title} [${p.category}] tech: ${p.tags.join(", ")}${p.stack ? ` (${p.stack})` : ""}${p.link ? ` | ${p.link}` : ""} | ${p.description}${role}`);
  }

  L.push("\n## 8. WORKING EXPERIENCES (exact periods as supplied by the owner; do not compute totals or comment on overlaps)");
  for (const e of experiences) L.push(`- ${e.company} (${e.place}) | ${e.title} | ${e.period}${e.website ? ` | ${e.website}` : ""}`);

  L.push("\n## 9. RESPONSIBILITIES (no other achievements or metrics are documented)");
  for (const e of experiences) {
    L.push(`- ${e.company}:`);
    L.push(bullets(e.responsibilities));
  }

  L.push("\n## 10. SEO AND WEB PUBLISHING");
  L.push(topics.seo.summary);

  L.push("\n## 11. DEVOPS AND TOOLS");
  L.push(`Tools: ${skills.Tools.join(", ")}`);
  L.push(topics.devops.summary);
  L.push(`Not provided: ${topics.devops.notProvided}`);

  L.push("\n## 12. EDUCATION, COURSES AND CERTIFICATES (owner-supplied; he is happy for these to be shared)");
  for (const d of education.degrees) {
    const parts = [
      d.name,
      d.institution,
      "department" in d ? `Department: ${d.department}` : "group" in d ? `Group: ${d.group}` : "",
      "duration" in d ? `Duration: ${d.duration}` : "",
      "board" in d ? `Board: ${d.board}` : "",
      `Passing year: ${d.passingYear}`,
      `CGPA: ${d.cgpa}`,
    ].filter(Boolean);
    L.push(`- ${parts.join(" | ")}`);
  }
  for (const c of education.courses) L.push(`- Course: ${c.name} | ${c.provider} | ${c.duration} | ${c.year}`);
  L.push(`- Experience certificates from: ${education.experienceCertificates.join(" and ")}`);
  L.push(`- Professional certifications: ${education.professionalCertifications}`);

  L.push("\n## 13. PROFESSIONAL INTERESTS (interests only; NOT experience, NOT proficiency)");
  L.push(interests.join(", "));

  L.push("\n## 14. CONTACT AND AVAILABILITY");
  L.push("Email: not provided publicly. NEVER give out an email address, phone number or home address.");
  L.push(`Location: ${contact.location}`);
  L.push(`LinkedIn: ${contact.linkedin}`);
  L.push(`GitHub: ${contact.github}`);
  L.push(`X: ${contact.x}`);
  L.push(`Facebook: ${contact.facebook}`);
  L.push(`Portfolio: ${contact.portfolio} (contact section: ${contact.contactSection})`);
  L.push(`Availability: ${contact.availability.summary} The specific terms (${contact.availability.unconfirmed.join(", ")}) are not confirmed: do not say he accepts any particular arrangement.`);

  L.push("\n## NOT PROVIDED (say so politely if asked; never guess)");
  for (const n of notDocumented) L.push(`- ${n}`);

  return L.join("\n");
}
