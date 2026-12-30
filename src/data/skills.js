export const skillCategories = [
  {
    id: "mobile",
    title: "Mobile Development",
    icon: "Smartphone",
    badge: "Flutter & Dart",
    description: "Cross-platform Android/iOS applications with offline-first storage and hardware media controls.",
    skills: [
      {
        name: "Flutter",
        highlight: "Cross-platform UI, theming, audio playback, and background download flows",
        icon: "Smartphone",
        projects: [
          { id: "bo-music", title: "BO Music" },
          { id: "bo-downloader", title: "BO Downloader" },
        ],
      },
      {
        name: "Dart",
        highlight: "Async streams, state management, local storage, and null-safe app logic",
        icon: "Code",
        projects: [
          { id: "bo-music", title: "BO Music" },
          { id: "bo-downloader", title: "BO Downloader" },
        ],
      },
    ],
  },
  {
    id: "backend",
    title: "Backend & Databases",
    icon: "Server",
    badge: "APIs & MySQL",
    description: "REST APIs, asynchronous media processing, and normalized relational database schemas.",
    skills: [
      {
        name: "Laravel / PHP",
        highlight: "MVC architecture, REST controllers, sessions, and e-commerce backend logic",
        icon: "Layers",
        projects: [{ id: "boulouiz-shop", title: "BOULOUIZ SHOP" }],
      },
      {
        name: "FastAPI / Python",
        highlight: "Async media extraction APIs with Pydantic validation and yt-dlp integration",
        icon: "Zap",
        projects: [{ id: "bo-downloader", title: "BO Downloader" }],
      },
      {
        name: "MySQL",
        highlight: "Relational modeling, 3NF normalization, foreign keys, and inventory integrity",
        icon: "Database",
        projects: [{ id: "boulouiz-shop", title: "BOULOUIZ SHOP" }],
      },
    ],
  },
  {
    id: "frontend",
    title: "Web Frontend",
    icon: "Globe",
    badge: "Modern UI",
    description: "Fast, responsive, accessible interfaces built with component-driven frameworks.",
    skills: [
      {
        name: "React",
        highlight: "Component architecture, custom hooks, modals, and interactive web demos",
        icon: "Atom",
        projects: [{ id: "boulouiz-shop", title: "BOULOUIZ SHOP" }],
      },
      {
        name: "Next.js",
        highlight: "Structured e-commerce storefront layouts, routing, and fast page loads",
        icon: "ArrowUpRight",
        projects: [{ id: "boulouiz-shop", title: "BOULOUIZ SHOP" }],
      },
      {
        name: "Tailwind CSS",
        highlight: "High-contrast responsive layouts, dark/light themes, and design consistency",
        icon: "Sparkles",
        projects: [
          { id: "boulouiz-shop", title: "BOULOUIZ SHOP" },
          { id: "design-storefront", title: "Digital Design" },
        ],
      },
    ],
  },
  {
    id: "design",
    title: "Design & Visuals",
    icon: "PenTool",
    badge: "UI/UX & Brand",
    description: "Clean digital interfaces, brand identities, mockups, and marketplace-ready visual assets.",
    skills: [
      {
        name: "UI/UX Design",
        highlight: "Clear hierarchy, minimalist layouts, mobile flows, and interactive prototypes",
        icon: "Layout",
        projects: [
          { id: "bo-music", title: "BO Music" },
          { id: "bo-downloader", title: "BO Downloader" },
          { id: "boulouiz-shop", title: "BOULOUIZ SHOP" },
        ],
      },
      {
        name: "Brand Identity",
        highlight: "Logos, typography systems, color palettes, and cohesive visual direction",
        icon: "Shield",
        projects: [
          { id: "boulouiz-shop", title: "BOULOUIZ SHOP" },
          { id: "design-storefront", title: "Digital Design" },
        ],
      },
      {
        name: "Mockups & Digital Assets",
        highlight: "300 DPI PNG bundles, apparel mockups, and graphics for Ballwool & Creative Market",
        icon: "ShoppingBag",
        projects: [{ id: "design-storefront", title: "Digital Design" }],
      },
    ],
  },
];

export const getSkillAnchorId = (name) =>
  `skill-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
