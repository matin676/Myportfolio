export const PALETTE = {
  cream: "#F7F5F0",
  stone: "#EDE9DF",
  ink: "#18181B",
  muted: "#52525B",
  terracotta: "#FF5A36",
  cobalt: "#2563EB",
  ochre: "#F59E0B",
  sage: "#10B981",
};

export const DARK_PALETTE = {
  charcoal: "#121214",
  slate: "#18181B",
  card: "#1F1F24",
  alabaster: "#F5F2EB",
  muted: "#A1A1AA",
  terracotta: "#E06D53",
  cobalt: "#5B8DEF",
  ochre: "#E5A93C",
  sage: "#34B38A",
};

export const SECTIONS = [
  {
    id: "hero",
    label: "01 / Studio",
    pigment: "Cream & Terracotta",
    color: "var(--terracotta)",
  },
  {
    id: "experience",
    label: "02 / Craft",
    pigment: "Cobalt Gouache",
    color: "var(--cobalt)",
  },
  {
    id: "projects",
    label: "03 / Artifacts",
    pigment: "Terracotta Clay",
    color: "var(--terracotta)",
  },
  {
    id: "skills",
    label: "04 / Toolkit",
    pigment: "Sage & Ochre",
    color: "var(--sage)",
  },
  {
    id: "contact",
    label: "05 / Connect",
    pigment: "Studio Ink",
    color: "var(--ochre)",
  },
];

export const PROFILE = {
  name: "Matin Imam",
  initials: "MI",
  role: "Software & Creative Developer",
  tagline:
    "Building scalable backend systems and tactile, interactive 3D web experiences.",
  location: "Gujarat, India",
  email: "matinimam77@gmail.com",
  cvUrl:
    "https://drive.google.com/file/d/1_MxMyGZSSBf-LtHYr1bDAdjGEpxCKv4J/view",
  cvFilename: "Matin_Imam_CV.pdf",
  links: [
    {
      label: "GitHub",
      href: "https://github.com/matin676",
      handle: "@matin676",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/matin-imam/",
      handle: "in/matin-imam",
    },
    {
      label: "Blog",
      href: "https://techtalesdev.blogspot.com/",
      handle: "TechTalesDev",
    },
    {
      label: "Email",
      href: "mailto:matinimam77@gmail.com",
      handle: "matinimam77@gmail.com",
    },
  ],
};

export const EXPERIENCE = [
  {
    id: "tcs",
    role: "Assistant System Engineer",
    company: "Tata Consultancy Services (TCS)",
    period: "Jan 2025 – Present",
    location: "GIFT City, Gandhinagar, India",
    accent: "var(--cobalt)",
    summary:
      "Architecting resilient enterprise backends, concurrent transactional workflows, and sub-second data pipelines in Java & Spring Boot.",
    highlights: [
      {
        title: "Lifecycle Automation & Zoom APIs",
        metric: "End-to-End",
        detail:
          "Built scalable RESTful APIs in Java & Spring Boot and automated end-to-end webinar, faculty onboarding, and registration lifecycles via Zoom APIs.",
        tags: ["Java", "Spring Boot", "Zoom API", "REST"],
      },
      {
        title: "Zero-Race Concurrency Integrity",
        metric: "Strict ACID",
        detail:
          "Eliminated race conditions and duplicate redemptions under high concurrency using strict transaction integrity and atomic locking strategies.",
        tags: ["Concurrency", "Transactions", "Locking"],
      },
      {
        title: "Async Batch & Notification Pipelines",
        metric: "Peak Throughput",
        detail:
          "Refactored batch & notification pipelines using CompletableFuture async processing and load-balanced schedulers for peak throughput.",
        tags: ["CompletableFuture", "Schedulers", "Async"],
      },
      {
        title: "Sub-Second PostgreSQL Tuning",
        metric: "< 1s Queries",
        detail:
          "Tuned high-volume PostgreSQL queries across millions of records down to sub-second execution with a thread-safe caching layer.",
        tags: ["PostgreSQL", "Indexing", "Thread-Safe Cache"],
      },
    ],
  },
];

export const PROJECTS = [
  {
    id: "hangman",
    index: "01",
    year: "2026",
    title: "AI-Powered Hangman Game",
    subtitle: "Generative Wordplay & Tactile Micro-Interactions",
    accent: "var(--terracotta)",
    description:
      "Integrated the Gemini AI API with structured prompt engineering to dynamically generate context-aware words and intelligent progressive hints, wrapped in a playful Material Expressive interface tuned for low-end devices.",
    stack: ["React", "JavaScript", "Gemini AI API", "Prompt Engineering"],
    liveUrl: "https://hangman77.netlify.app/",
    codeUrl: "https://github.com/matin676/Hangman-Game",
    geometryType: "arch",
    caseStudy: {
      contextChallenge:
        "Static word-bank games repeat quickly and feel mechanical. The challenge was generating fresh, difficulty-calibrated words and progressive clues on demand while keeping the UI fluid and responsive on low-end computers and mobile devices.",
      architecture:
        "Built a lightweight React state machine coupled with structured Gemini AI API prompt templates that return deterministic JSON payloads containing target words, category context, and multi-tier hints. Wrapped gameplay in tactile Material Expressive micro-interactions with minimal DOM reflows.",
      highlights: [
        "Dynamic context-aware word and multi-stage hint generation via Gemini AI API prompt engineering.",
        'Playful Material Expressive micro-interactions allowing players to seamlessly "play through" rounds.',
        "Strictly mobile-responsive layout with trimmed state updates tuned for low-end hardware.",
      ],
    },
  },
  {
    id: "onlinepad",
    index: "02",
    year: "2026",
    title: "OnlinePad",
    subtitle: "Real-Time Collaborative Scratchpad",
    accent: "var(--cobalt)",
    description:
      "Serverless live peer sync and collaborator presence counters built on Firebase Cloud Firestore. Features race-free debounced auto-save with local/remote timestamp arbitration, live Markdown preview, regex Find & Replace, snapshot version history, QR sharing, and full-screen Zen Mode.",
    stack: ["React", "Vite", "Firebase Cloud Firestore", "React Router"],
    liveUrl: "https://matin676.github.io/online-pad/",
    codeUrl: "https://github.com/matin676/online-pad",
    geometryType: "monolith",
    caseStudy: {
      contextChallenge:
        "Collaborative scratchpads often suffer from write-conflict loops, cursor jumping when remote snapshots arrive mid-typing, and bloated initial JS bundles.",
      architecture:
        "Architected a serverless real-time workspace backed by Firebase Cloud Firestore and React Router URL rooms. Engineered a race-free debounced auto-save loop using local/remote timestamp arbitration so active typing never collides with incoming peer updates, paired with manual Vite vendor chunk splitting.",
      highlights: [
        "Serverless live peer synchronization and active collaborator presence counters via Firestore.",
        "Race-free debounced auto-save with local/remote timestamp arbitration to eliminate cursor jumping.",
        "Live Markdown preview, interactive regex Find & Replace, snapshot version history, and QR sharing.",
        "Full-screen Zen Mode, keyboard navigation shortcuts, and manual Vite vendor chunk splitting.",
      ],
    },
  },
  {
    id: "ems",
    index: "03",
    year: "2026",
    title: "Employee Management System",
    subtitle: "Full-Stack Enterprise Overhaul",
    accent: "var(--ink)",
    description:
      "Full-stack overhaul uniting Spring Boot, Angular, TypeScript, and PostgreSQL with a Material You-inspired light UI, custom pill components, legacy code cleanup, and low-end device responsiveness.",
    stack: ["Spring Boot", "Angular", "TypeScript", "PostgreSQL"],
    liveUrl: null,
    codeUrl: "https://github.com/matin676/Employee_managment_system",
    geometryType: "stepped",
    caseStudy: {
      contextChallenge:
        "Legacy employee CRUD portals accumulate rigid coupling, dated styling, and heavy table re-renders that lag on budget laptops.",
      architecture:
        "Executed an end-to-end architectural overhaul pairing strongly typed Spring Boot REST services and PostgreSQL persistence with a modular Angular & TypeScript frontend styled around Material You-inspired light surfaces and custom pill controls.",
      highlights: [
        "Complete full-stack overhaul across Spring Boot REST APIs, Angular views, and PostgreSQL schemas.",
        "Material You-inspired light UI with custom tactile pill components and clean visual hierarchy.",
        "Systematic legacy code cleanup and lightweight DOM rendering tuned for low-end device responsiveness.",
      ],
    },
  },
  {
    id: "sticker-pro",
    index: "04",
    year: "2025",
    title: "Sticker Pro",
    subtitle: "Print-Ready Label Generator",
    accent: "var(--ochre)",
    description:
      "Print-ready A4 label and sticker generator studio built with Vite, React, and Tailwind CSS for accurate physical sheet layouts and instant browser printing.",
    stack: ["Vite", "React", "Tailwind CSS", "Print CSS"],
    liveUrl: "https://matin676.github.io/sticker-generator/",
    codeUrl: "https://github.com/matin676/sticker-generator",
    geometryType: "grid",
    caseStudy: {
      contextChallenge:
        "Preparing custom sticker and label sheets in general design tools requires tedious margin math and frequently misaligns on physical A4 paper.",
      architecture:
        "Created a dedicated Vite + React + Tailwind CSS layout studio with real-time label preview and calibrated `@media print` A4 grid sheets so what you compose on screen prints accurately.",
      highlights: [
        "Precision print-formatted A4 grid layouts with consistent physical bleed and cut spacing.",
        "Interactive label customization with instant live sheet preview and zero-setup browser printing.",
        "Fast static bundle hosted on GitHub Pages for immediate everyday utility.",
      ],
    },
  },
  {
    id: "apnaplayer",
    index: "05",
    year: "2025",
    title: "ApnaPlayer",
    subtitle: "Web Music Application",
    accent: "var(--sage)",
    description:
      "Full-stack MERN web music application featuring fluid playback controls, curated track queues, and a responsive Material Expressive interface.",
    stack: ["MongoDB", "Express", "React", "Node.js"],
    liveUrl: "https://apnaplayer.netlify.app/home",
    codeUrl: "https://github.com/matin676/music-app",
    geometryType: "disc",
    caseStudy: {
      contextChallenge:
        "Delivering uninterrupted browser audio playback while browsing collections and adapting fluidly across desktop and mobile viewports.",
      architecture:
        "Engineered a MERN stack web music application separating persistent audio player state from route/view transitions, backed by REST endpoints for tracks and playlists.",
      highlights: [
        "Persistent audio playback bar with responsive queue and transport controls across views.",
        "Full-stack MongoDB, Express, React, and Node.js media catalog architecture.",
        "Responsive Material Expressive interface crafted for smooth cross-device navigation.",
      ],
    },
  },
];

export function getProjectPrimaryAction(project) {
  if (!project) return null;
  const liveHref = typeof project.liveUrl === "string" ? project.liveUrl.trim() : "";
  if (liveHref) {
    return { href: liveHref, label: "Live Demo" };
  }
  const repoHref = typeof project.codeUrl === "string" ? project.codeUrl.trim() : "";
  if (repoHref) {
    return { href: repoHref, label: "Source Code" };
  }
  return null;
}

export const SKILLS = [
  {
    category: "Languages & WebGL",
    accent: "var(--terracotta)",
    items: [
      "Java",
      "JavaScript",
      "TypeScript",
      "GLSL",
      "Three.js",
      "React",
      "Spring Boot",
      "Spring",
    ],
  },
  {
    category: "Data & Architecture",
    accent: "var(--cobalt)",
    items: [
      "PostgreSQL",
      "MySQL",
      "Firebase",
      "Supabase",
      "MongoDB",
      "RESTful API Design",
      "AI Integration",
      "Performance Tuning",
    ],
  },
];

export const EDUCATION_AND_HIGHLIGHTS = [
  {
    badge: "Education",
    accent: "var(--ochre)",
    title: "B.E. in Computer Science & Engineering",
    org: "Government Engineering College, Patan (GTU)",
    period: "June 2024",
    metric: "CGPA: 8.10 / 10.0",
    description:
      "Grounded in algorithms, distributed systems, database engineering, and interactive graphics.",
  },
  {
    badge: "Leadership",
    accent: "var(--terracotta)",
    title: "SSIP Hackathon Finalist Team Lead",
    org: "DDO Bharuch Challenge",
    period: "Dec 2022",
    metric: "Top Finalist / 100+ Teams",
    description:
      "Led a 4-member engineering team to outperform 100+ competing teams and deliver a civic-tech solution for DDO Bharuch.",
  },
  {
    badge: "Community",
    accent: "var(--sage)",
    title: "GDSC GECP Cloud Jam Facilitator",
    org: "Google Developer Student Clubs",
    period: "2023–24",
    metric: "Cloud Mentor",
    description:
      "Facilitated GDSC GECP Cloud Jam sessions, guiding peers through cloud-native architectures and hands-on deployment labs.",
  },
];
