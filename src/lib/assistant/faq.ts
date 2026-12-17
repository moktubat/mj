import { contact, education, experiences, interests, NOT_PROVIDED, profile, projectRoles, projects, services, skills, topics } from "./knowledge";

/**
 * Question-and-answer knowledge base, built from knowledge.ts (the single source of truth).
 *
 * Used three ways:
 *  1. The suggested-question cards and topic badges (`suggested: true`): every card is guaranteed an answer here.
 *  2. The offline fallback when the AI is unavailable (quota, no key, network).
 *  3. Reference answers inside the system prompt, so the model's answers (and its "not provided" answers) stay consistent.
 *
 * Questions whose facts have not been provided answer politely that the information has not been provided.
 */
export type Faq = { id: string; question: string; answer: string; keywords: string[]; suggested?: boolean };

const [jamroll, prayers, technobizz] = experiences;
const [bsc, diploma, ssc] = education.degrees;
const list = (items: readonly string[]) => items.map((s) => `- ${s}`).join("\n");
const project = (title: string) => projects.find((p) => p.title === title)!;
const withTag = (tag: string) => projects.filter((p) => p.tags.includes(tag as never)).length;

/** No email is given out: a public professional address has not been provided. */
const reach = `You can reach him on LinkedIn (${contact.linkedin}) or through the contact section of his portfolio (${contact.contactSection}).`;

const techCount = (() => {
  const counts = new Map<string, number>();
  projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
})();

const example = (names: string[]) =>
  list(
    names.map((name) => {
      const p = project(name);
      return `**${p.title}** (${p.category}): ${p.tags.join(", ")}`;
    }),
  );

const jobLine = (e: (typeof experiences)[number]) => `**${e.company}**: ${e.title} (${e.period})`;
const degreeLine = (d: (typeof education.degrees)[number]) =>
  `**${d.name}**, ${d.institution}${"department" in d ? `, Department of ${d.department}` : "group" in d ? `, ${d.group} group` : ""}, passed ${d.passingYear}`;

export const FAQS: Faq[] = [
  {
    id: "who",
    question: "Who is Moktubat?",
    keywords: ["who", "moktubat", "introduce", "yourself"],
    suggested: true,
    answer: `Moktubat Jaman is a ${profile.role} based in ${profile.location}. ${profile.summary}\nHe works as a Software Engineer at ${jamroll.company} (since February 2024) and holds a B.Sc. in Computer Science and Engineering (${bsc.passingYear}).`,
  },
  {
    id: "background",
    question: "Tell me about his professional background.",
    keywords: ["background", "professional", "career", "history", "journey"],
    answer: `${list(experiences.map(jobLine))}\nHis work spans full-stack web development (React.js, Next.js, TypeScript, Node.js, Express.js, MongoDB), WordPress and WooCommerce e-commerce with local payment and courier integrations, and SEO and web publishing. He holds a B.Sc. in Computer Science and Engineering (${bsc.passingYear}), and completed the Complete Web Development Course by Programming Hero in 2023.`,
  },
  {
    id: "experience",
    question: "Tell me about his Working Experiences.",
    keywords: ["experience", "experiences", "worked", "employment", "company", "companies", "jobs", "job", "work"],
    suggested: true,
    answer: `${list(experiences.map(jobLine))}\nAsk about any of them for the responsibilities.`,
  },
  {
    id: "jamroll",
    question: "What does he do at Jamroll Studio?",
    keywords: ["jamroll", "studio", "currently", "now", "present", "responsibilities", "dashboards"],
    suggested: true,
    answer: `He is a ${jamroll.title} at **${jamroll.company}** (${jamroll.period}):\n${list(jamroll.responsibilities)}`,
  },
  {
    id: "prayers",
    question: "What did he work on at Prayers Connect?",
    keywords: ["prayers", "connect", "intern", "internship", "mui", "material", "agile", "testing", "localization"],
    suggested: true,
    answer: `He was a ${prayers.title} at **${prayers.company}** (${prayers.period}, ${prayers.website}):\n${list(prayers.responsibilities)}`,
  },
  {
    id: "technobizz",
    question: "What did he do at TechnoBizz Solutions?",
    keywords: ["technobizz", "techno", "bizz", "executive", "officer"],
    suggested: true,
    answer: `He was an ${technobizz.title} at **${technobizz.company}** (${technobizz.period}):\n${list(technobizz.responsibilities)}`,
  },
  {
    id: "projects",
    question: "What projects has he developed?",
    keywords: ["project", "projects", "developed", "built", "portfolio", "websites", "apps", "created"],
    suggested: true,
    answer: `The portfolio features ${projects.length} projects in detail (and states ${profile.stats.projectsCompleted} projects completed overall). Two have a confirmed role:\n- **Kazi Sports**: a real client project he developed independently, frontend and backend.\n- **Loop Space Studio**: a portfolio showcase project whose frontend he developed independently, with dummy data.\nOther examples:\n${example(["Roopelle", "Proshar", "Inkam App", "CraftCV", "Shin Shin Group"])}\nHis exact role on the other projects is not broken down. The Projects page of the portfolio has the full list.`,
  },
  {
    id: "kazi",
    question: "Tell me about Kazi Sports.",
    keywords: ["kazi", "sports", "turf", "booking", "venue", "venues"],
    suggested: true,
    answer: `**Kazi Sports** (${project("Kazi Sports").link}) is a ${projectRoles["Kazi Sports"].type.toLowerCase()}. He independently developed the full website, covering frontend development, backend development and the full-stack implementation.\nThe portfolio describes it as a sports facility booking and management platform where users explore venues, check real-time slot availability, book sessions and make secure online payments. It is listed with ${project("Kazi Sports").tags.join(", ")}.`,
  },
  {
    id: "loop-space",
    question: "Tell me about Loop Space Studio.",
    keywords: ["loop", "space", "coworking", "showcase"],
    answer: `**Loop Space Studio** is a ${projectRoles["Loop Space"].type.toLowerCase()}. He independently developed the frontend, using dummy data for showcase purposes. The portfolio lists it (as "Loop Space") with ${project("Loop Space").tags.join(", ")}, described as a coworking and creative workspace website.\nA live URL has not been provided.`,
  },
  {
    id: "react-next",
    question: "What is his experience with React and Next.js?",
    keywords: ["react", "next", "nextjs", "reactjs", "frontend", "front-end", "interface", "ui", "gsap", "tailwind", "responsive", "figma"],
    suggested: true,
    answer: `${topics.frontend.summary}\n${list(topics.frontend.details)}\nIn the portfolio, ${withTag("Next.js")} featured projects list Next.js and ${withTag("React")} list React.`,
  },
  {
    id: "typescript",
    question: "What is his TypeScript experience?",
    keywords: ["typescript", "ts", "types", "typed"],
    suggested: true,
    answer: `${topics.typescript.summary}\n${list(topics.typescript.details)}`,
  },
  {
    id: "backend",
    question: "What backend technologies does he use?",
    keywords: ["backend", "back-end", "node", "express", "mongodb", "database", "server", "mern", "technologies"],
    suggested: true,
    answer: `${topics.backend.summary}\n${list(topics.backend.details)}`,
  },
  {
    id: "nestjs",
    question: "Does he have experience with NestJS?",
    keywords: ["nestjs", "nest", "framework"],
    answer: `Yes. NestJS is on his list of skills, alongside Node.js and Express.js (self-reported), and the backend of his **Roopelle** project is built with NestJS (with a Next.js frontend). His specific role on Roopelle has not been provided. For details, ${reach.charAt(0).toLowerCase()}${reach.slice(1)}`,
  },
  {
    id: "rest",
    question: "What REST API experience does he have?",
    keywords: ["rest", "api", "apis", "restful", "endpoints", "authentication"],
    answer: `${topics.restApi.summary}\n${list(topics.restApi.details)}`,
  },
  {
    id: "payments",
    question: "What payment integrations has he implemented?",
    keywords: ["payment", "payments", "pay", "gateway", "sslcommerz", "pathao", "steadfast", "courier", "bkash", "checkout"],
    suggested: true,
    answer: `${topics.payments.summary}\n${topics.payments.notProvided}`,
  },
  {
    id: "woocommerce",
    question: "What is his WordPress and WooCommerce experience?",
    keywords: ["wordpress", "woocommerce", "woo", "elementor", "ecommerce", "e-commerce", "store", "stores", "shop", "cms"],
    suggested: true,
    answer: `${topics.ecommerce.summary}\n${services[3].description}\nExamples of portfolio projects built with WordPress and Elementor: Textile Hack, PTI Development, Bangladesh Denim Expo and Denim Expert Limited.`,
  },
  {
    id: "seo",
    question: "What is his SEO experience?",
    keywords: ["seo", "backlink", "backlinks", "publishing", "ranking", "optimization", "optimisation", "content"],
    suggested: true,
    answer: `${topics.seo.summary}\n${list(technobizz.responsibilities)}`,
  },
  {
    id: "devops",
    question: "Does he have experience with Docker and Kubernetes?",
    keywords: ["docker", "kubernetes", "k8s", "container", "containers", "devops", "deployment", "orchestration"],
    suggested: true,
    answer: `Docker, Kubernetes and DevOps are listed as his professional interests. His hands-on DevOps experience has not been confirmed, so he does not claim proficiency in Docker or Kubernetes. (Docker does appear among the tools shown on his portfolio.)\nHis other interests: ${interests.filter((i) => !["Docker", "Kubernetes", "DevOps"].includes(i)).join(", ")}.`,
  },
  {
    id: "education",
    question: "What is his educational background?",
    keywords: ["education", "educational", "degree", "degrees", "university", "college", "school", "graduate", "qualification", "qualifications"],
    suggested: true,
    answer: `${list(education.degrees.map(degreeLine))}\nHe also completed the Complete Web Development Course by Programming Hero (2023).`,
  },
  {
    id: "study",
    question: "What did he study?",
    keywords: ["study", "studied", "major", "subject", "department", "computer", "science", "engineering"],
    answer: `He earned a B.Sc. in Computer Science and Engineering at ${bsc.institution} (${bsc.passingYear}), a four-year Diploma in Engineering in Computer Technology at ${diploma.institution} (${diploma.passingYear}), and his SSC in the ${ssc.group} group at ${ssc.institution} (${ssc.passingYear}).`,
  },
  {
    id: "cgpa",
    question: "What was his CGPA?",
    keywords: ["cgpa", "gpa", "grade", "grades", "result", "results", "marks"],
    answer: `- B.Sc. in Computer Science and Engineering (${bsc.passingYear}): CGPA ${bsc.cgpa}\n- Diploma in Engineering, Computer Technology (${diploma.passingYear}): CGPA ${diploma.cgpa}\n- SSC (${ssc.passingYear}): CGPA ${NOT_PROVIDED.toLowerCase()}`,
  },
  {
    id: "courses",
    question: "What courses has he completed?",
    keywords: ["course", "courses", "certificate", "certificates", "certification", "certifications", "training", "bootcamp", "programming", "hero"],
    answer: `He completed the **${education.courses[0].name}** by ${education.courses[0].provider}, a ${education.courses[0].duration.toLowerCase()} course, in ${education.courses[0].year}.\nHe also holds experience certificates from ${education.experienceCertificates.join(" and ")}. No professional certifications have been provided.`,
  },
  {
    id: "opportunities",
    question: "Is he open to professional opportunities?",
    keywords: ["open", "available", "availability", "opportunities", "opportunity", "hire", "hiring", "freelance", "full-time", "fulltime", "remote", "contract", "job", "looking"],
    suggested: true,
    answer: `Yes, he is open to professional opportunities. The specific arrangements (freelance, full-time, remote, on-site or contract) have not been confirmed, so it's best to discuss them with him directly. ${reach}`,
  },
  {
    id: "contact",
    question: "How can someone contact him?",
    keywords: ["contact", "email", "reach", "linkedin", "github", "social", "message", "phone", "touch"],
    answer: `A public professional email address has not been provided. You can contact him here:\n- LinkedIn: ${contact.linkedin}\n- GitHub: ${contact.github}\n- X: ${contact.x}\n- Portfolio contact section: ${contact.contactSection}\nHe is based in ${contact.location}.`,
  },
  {
    id: "roopelle",
    question: "Tell me about the Roopelle project.",
    keywords: ["roopelle", "beauty", "skincare", "makeup"],
    answer: `**Roopelle** is listed in the portfolio as an online store for premium skincare, makeup, haircare and beauty essentials. Its frontend is built with Next.js and its backend with NestJS.\nThose are the only technologies confirmed for it, so I can't say whether it uses anything else. His specific role on it, whether it was a client or personal project, and its live URL have not been provided.`,
  },
  {
    id: "unverified-projects",
    question: "Has he worked on Karughor?",
    keywords: ["karughor"],
    answer: `I don't have verified details about a project named Karughor, so I can't say whether or how he was involved. ${reach}`,
  },
  /* Kept from the earlier set: broad questions people commonly ask. */
  {
    id: "stack",
    question: "What is his tech stack?",
    keywords: ["stack", "tech", "tools", "skills", "skill", "languages", "primary"],
    answer: `Main stack: ${profile.stackHeadline.join(", ")}.\n${list(Object.entries(skills).map(([k, v]) => `**${k}:** ${v.join(", ")}`))}\nThese are self-reported skills.`,
  },
  {
    id: "technologies",
    question: "What technologies does he use?",
    keywords: ["technologies", "technology", "uses", "use", "libraries", "frameworks"],
    answer: `Across the ${projects.length} featured projects the most used technologies are ${techCount
      .slice(0, 6)
      .map(([t, n]) => `${t} (${n})`)
      .join(", ")}.\n${list(Object.entries(skills).map(([k, v]) => `**${k}:** ${v.join(", ")}`))}`,
  },
  {
    id: "strongest",
    question: "What are his strongest technical skills?",
    keywords: ["strongest", "best", "strength", "strengths", "proficient", "expert", "expertise", "specialize", "specialise", "specialty"],
    answer: `His primary focus is ${profile.primaryFocus}. The portfolio highlights React.js and Next.js, backed by TypeScript, Node.js/Express.js and MongoDB (the MERN stack), plus WordPress and WooCommerce with payment and courier integrations. These are self-reported skills; he has about 2 years of TypeScript experience.`,
  },
  {
    id: "interests",
    question: "What are his professional interests?",
    keywords: ["interests", "interest", "interested", "passionate", "enjoy", "learning"],
    answer: `His listed professional interests are: ${interests.join(", ")}.\nThese are areas of interest, not confirmed hands-on experience.`,
  },
];

/** Questions offered as cards and fallback chips: each one has an answer above. */
export const SUGGESTED_QUESTIONS = FAQS.filter((f) => f.suggested);

/** Best FAQ for a typed question, or null if nothing matches well. */
export function matchFaq(text: string): Faq | null {
  const q = text.trim().toLowerCase();
  const words = new Set(q.match(/[a-z][a-z0-9+#-]*/g) ?? []);
  let best: Faq | null = null;
  let bestScore = 0;
  for (const faq of FAQS) {
    let score = 0;
    // Longer keywords are more specific ("karughor", "cgpa") than short generic ones ("job", "use"), so they weigh more.
    for (const k of faq.keywords) if (words.has(k)) score += k.length >= 6 ? 2 : 1;
    if (faq.question.toLowerCase() === q) score += 10;
    if (score > bestScore) {
      best = faq;
      bestScore = score;
    }
  }
  return bestScore >= 1 ? best : null;
}

/** Plain-text rendering of the approved answers, for the system prompt. */
export function buildReferenceAnswersText(): string {
  return FAQS.map((f) => `Q: ${f.question}\nA: ${f.answer.replace(/\*\*/g, "")}`).join("\n\n");
}
