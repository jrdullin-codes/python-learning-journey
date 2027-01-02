/**
 * Portfolio Configuration
 * -----------------------------------------------------------
 * Edit this file to personalize your entire portfolio.
 * No HTML or CSS changes required.
 */

window.PORTFOLIO_DATA = {
  profile: {
    monogram: "jm.",
    name: "JR Dullin Maghanoy",
    shortName: "JR Maghanoy",
    role: "Student & Software Developer",
    status: "Available for internships & projects",
    statusActive: true,
    location: "Philippines",
    timezone: "Asia/Manila",
    headline: "Building clean software for the web & beyond.",
    bio: "Computer science student and developer focused on fast, minimal interfaces, practical Python tools, and reliable full-stack systems.",
    email: "hello@jrmaghanoy.dev",
    resumeUrl: "#contact",
    year: new Date().getFullYear(),
  },

  socials: [
    { label: "GitHub", url: "https://github.com/yourusername" },
    { label: "LinkedIn", url: "https://linkedin.com/in/yourusername" },
    { label: "X / Twitter", url: "https://x.com/yourusername" },
    { label: "Email", url: "mailto:hello@jrmaghanoy.dev" },
  ],

  metrics: [
    { label: "Location", value: "Philippines" },
    { label: "Focus", value: "Web & Python" },
    { label: "Local Time", value: "--:--", isClock: true },
  ],

  projects: [
    {
      id: "studyflow",
      index: "01",
      title: "StudyFlow",
      tagline: "Minimal task and Pomodoro workspace for university coursework.",
      category: "Web",
      year: "2026",
      role: "Solo Developer",
      stack: ["JavaScript", "HTML/CSS", "LocalStorage", "PWA"],
      art: "grid-pulse",
      featured: true,
      summary:
        "A distraction-free academic planner built around focus blocks rather than endless to-do lists. Courses, deadlines, and timed study sessions live in a single monochrome canvas that persists locally with zero sign-up.",
      highlights: [
        "Keyboard-first task capture with instant course tagging and due-date sorting.",
        "Adaptive Pomodoro timer with session history and weekly focus breakdown.",
        "Lightweight client-side architecture loading in under 50 KB total.",
      ],
      links: {
        live: "https://example.com/studyflow",
        source: "https://github.com/yourusername/studyflow",
      },
    },
    {
      id: "pytidy",
      index: "02",
      title: "PyTidy CLI",
      tagline: "Zero-dependency Python utility for organizing project directories.",
      category: "Python",
      year: "2026",
      role: "Creator & Maintainer",
      stack: ["Python 3.12", "pathlib", "argparse", "pytest"],
      art: "concentric",
      featured: true,
      summary:
        "A fast command-line tool that sorts cluttered Downloads and coursework folders by file type, date, or custom JSON rules—complete with a dry-run preview and one-command undo journal.",
      highlights: [
        "Dry-run diff preview so you never move a file unexpectedly.",
        "Atomic move journal enabling safe rollback of the last cleanup run.",
        "Unit-tested across Windows and POSIX paths with 100% stdlib code.",
      ],
      links: {
        live: "",
        source: "https://github.com/yourusername/pytidy",
      },
    },
    {
      id: "notes-index",
      index: "03",
      title: "MDIndex",
      tagline: "Static search engine and reader for personal Markdown notes.",
      category: "Tools",
      year: "2025",
      role: "Designer & Developer",
      stack: ["Python", "SQLite FTS5", "Vanilla JS"],
      art: "diagonal-lines",
      featured: true,
      summary:
        "Turns any folder of class notes and technical docs into a fast, searchable static site. Uses SQLite FTS5 during build time to generate compact inverted indices for instant browser search.",
      highlights: [
        "Incremental rebuilds detect only modified Markdown files via SHA-256 hashes.",
        "Wiki-style backlink graph computed automatically across headings.",
        "Print-clean typography tuned for long-form technical reading.",
      ],
      links: {
        live: "https://example.com/mdindex",
        source: "https://github.com/yourusername/mdindex",
      },
    },
    {
      id: "campus-api",
      index: "04",
      title: "RoomCheck API",
      tagline: "REST API for tracking open study rooms and lab schedules.",
      category: "Python",
      year: "2025",
      role: "Backend Developer",
      stack: ["FastAPI", "SQLite", "Pydantic", "Docker"],
      art: "bars",
      featured: false,
      summary:
        "Built for a software engineering course to replace spreadsheet-based lab reservations. Exposes clean endpoints for querying real-time room availability, booking slots, and exporting weekly schedules.",
      highlights: [
        "Conflict-free reservation checks enforced at the database transaction layer.",
        "Auto-generated OpenAPI documentation for rapid frontend integration.",
        "Containerized setup runs locally with a single compose command.",
      ],
      links: {
        live: "",
        source: "https://github.com/yourusername/roomcheck-api",
      },
    },
    {
      id: "palette-lab",
      index: "05",
      title: "ContrastLab",
      tagline: "Monochrome contrast checker and CSS token exporter.",
      category: "Web",
      year: "2025",
      role: "Solo Developer",
      stack: ["TypeScript", "CSS Variables", "WCAG"],
      art: "duotone-arc",
      featured: false,
      summary:
        "A micro-tool for testing foreground/background contrast ratios across dark and light themes simultaneously, then copying production-ready CSS custom properties in one click.",
      highlights: [
        "Live WCAG AA/AAA compliance badges for normal text, large text, and UI icons.",
        "Generates paired dark and light token palettes from a single base hue.",
        "Zero external runtime dependencies for instant load and offline use.",
      ],
      links: {
        live: "https://example.com/contrastlab",
        source: "https://github.com/yourusername/contrastlab",
      },
    },
    {
      id: "git-digest",
      index: "06",
      title: "CommitDigest",
      tagline: "Generates clean weekly progress summaries from Git history.",
      category: "Tools",
      year: "2024",
      role: "Solo Developer",
      stack: ["Python", "Git CLI", "Markdown"],
      art: "nodes",
      featured: false,
      summary:
        "Scans one or more local repositories and formats commit activity into concise Markdown reports—handy for project updates, internship logs, and capstone check-ins.",
      highlights: [
        "Groups commits by repository, author, and conventional-commit prefix.",
        "Exports clean Markdown tables ready for READMEs or weekly standups.",
        "Configurable date ranges and ignore patterns for merge noise.",
      ],
      links: {
        live: "",
        source: "https://github.com/yourusername/commit-digest",
      },
    },
  ],

  about: {
    heading: "Calm, purposeful engineering with an eye for restraint.",
    paragraphs: [
      "I'm a computer science student who enjoys the overlap between thoughtful software architecture and minimal interface design. Whether I'm building a web app or a small Python CLI, I care about clarity, speed, and removing everything that gets in the user's way.",
      "Outside of coursework, I spend time exploring developer tooling, contributing to small open-source projects, and refining how everyday digital tools look and feel.",
    ],
    principles: [
      { title: "Minimal by default", desc: "Every element earns its place on the screen." },
      { title: "Built for speed", desc: "Lean code, accessible markup, zero bloat." },
      { title: "Always learning", desc: "Curiosity-driven across web, systems, and tooling." },
    ],
  },

  skills: [
    {
      group: "Languages",
      items: ["Python", "JavaScript", "TypeScript", "HTML / CSS", "SQL"],
    },
    {
      group: "Frontend",
      items: ["Responsive Design", "Accessibility", "CSS Architecture", "React"],
    },
    {
      group: "Backend & Data",
      items: ["FastAPI", "Node.js", "REST APIs", "SQLite", "PostgreSQL"],
    },
    {
      group: "Workflow",
      items: ["Git & GitHub", "VS Code", "Docker", "Chrome DevTools", "Linux CLI"],
    },
  ],

  experience: [
    {
      period: "2025 — Present",
      role: "Student Software Developer",
      org: "Independent & Open Source",
      type: "Projects",
      description:
        "Designing and shipping personal web applications, CLI automation utilities, and developer tools with a focus on performance and clean UX.",
    },
    {
      period: "2024 — 2025",
      role: "Technical Committee Member",
      org: "University Computing Society",
      type: "Organization",
      description:
        "Helped maintain the organization's event website, assisted peers during Python workshops, and collaborated on student hackathon projects.",
    },
    {
      period: "2023 — Present",
      role: "B.S. in Computer Science",
      org: "Your University Name",
      type: "Education",
      description:
        "Coursework in Data Structures & Algorithms, Software Engineering, Database Systems, Operating Systems, and Human-Computer Interaction.",
    },
  ],

  contact: {
    heading: "Let's build something together.",
    subtext:
      "Open to internships, collaborative side projects, and interesting conversations about software and minimal design.",
  },
};
