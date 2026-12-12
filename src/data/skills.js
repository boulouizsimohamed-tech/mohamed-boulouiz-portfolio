export const skillCategories = [
  {
    id: "mobile",
    title: "Mobile Development",
    icon: "Smartphone",
    badge: "Native & Cross-Platform",
    description: "Architecting smooth, offline-ready, fluid mobile applications with deep hardware and OS integration.",
    skills: [
      {
        name: "Flutter",
        level: "Advanced",
        highlight: "Complex UI, custom painters, state management, animations",
        icon: "Smartphone"
      },
      {
        name: "Dart",
        level: "Advanced",
        highlight: "Asynchronous streams, isolates, OOP, null-safety",
        icon: "Code"
      },
      {
        name: "just_audio",
        level: "Specialized",
        highlight: "Local & stream audio engine, gapless playback, lock-screen controls",
        icon: "Music"
      },
      {
        name: "background_downloader",
        level: "Specialized",
        highlight: "Resumable background tasks, battery optimization, push tracking",
        icon: "DownloadCloud"
      },
      {
        name: "Custom Theming Engine",
        level: "Expert",
        highlight: "Dynamic runtime color palettes, contrast switching, theme persistence",
        icon: "Palette"
      },
      {
        name: "Earphone & Media Controls",
        level: "Advanced",
        highlight: "Hardware/Bluetooth headphone button interception & event bus",
        icon: "Headphones"
      },
      {
        name: "Local Notifications",
        level: "Advanced",
        highlight: "Scheduled daily reminders, action buttons, background handlers",
        icon: "BellRing"
      }
    ]
  },
  {
    id: "backend",
    title: "Backend & Databases",
    icon: "Server",
    badge: "Scalable & Normalized",
    description: "Designing resilient REST APIs, asynchronous media extraction microservices, and strictly normalized databases.",
    skills: [
      {
        name: "Python",
        level: "Advanced",
        highlight: "Core scripting, asynchronous programming, automation",
        icon: "Terminal"
      },
      {
        name: "FastAPI",
        level: "Advanced",
        highlight: "High-throughput async endpoints, Pydantic validation, OpenAPI",
        icon: "Zap"
      },
      {
        name: "yt-dlp Integration",
        level: "Specialized",
        highlight: "Media stream extraction, audio demuxing, format conversions",
        icon: "Cpu"
      },
      {
        name: "PHP",
        level: "Proficient",
        highlight: "Modern PHP 8+, OOP, secure request handling, session state",
        icon: "Code2"
      },
      {
        name: "Laravel",
        level: "Advanced",
        highlight: "MVC architecture, Eloquent ORM, Blade, Middleware, REST APIs",
        icon: "Layers"
      },
      {
        name: "MySQL",
        level: "Advanced",
        highlight: "Relational modeling, indexing, ACID transactions, complex joins",
        icon: "Database"
      },
      {
        name: "Database Normalization",
        level: "Expert",
        highlight: "1NF to BCNF, eliminating data redundancy, foreign key constraints",
        icon: "CheckCircle2"
      }
    ]
  },
  {
    id: "frontend",
    title: "Frontend Web Development",
    icon: "Globe",
    badge: "Modern & Responsive",
    description: "Crafting lightweight, semantic, accessible, and high-performance web applications.",
    skills: [
      {
        name: "HTML5 & Semantic Markup",
        level: "Expert",
        highlight: "Accessible landmarks, native dialogs, SEO best practices",
        icon: "Layout"
      },
      {
        name: "CSS3 & Modern Styling",
        level: "Expert",
        highlight: "CSS Grid, Flexbox, custom variables, light-dark(), animations",
        icon: "Sparkles"
      },
      {
        name: "JavaScript (ES6+)",
        level: "Advanced",
        highlight: "Async/await, DOM APIs, modules, functional patterns",
        icon: "Braces"
      },
      {
        name: "React",
        level: "Advanced",
        highlight: "Custom hooks, component lifecycle, state architecture",
        icon: "Atom"
      },
      {
        name: "Vite",
        level: "Advanced",
        highlight: "Fast HMR, optimized production tree-shaking, asset pipelines",
        icon: "Gauge"
      },
      {
        name: "Next.js",
        level: "Proficient",
        highlight: "SSR, static site generation, API routing, performance",
        icon: "ArrowUpRight"
      },
      {
        name: "Bootstrap & Tailwind CSS",
        level: "Expert",
        highlight: "Utility-first architecture, mobile-first responsive design",
        icon: "Grid"
      },
      {
        name: "jQuery",
        level: "Proficient",
        highlight: "DOM operations, legacy integrations, event delegation",
        icon: "Workflow"
      }
    ]
  },
  {
    id: "design",
    title: "UI/UX & Digital Design",
    icon: "PenTool",
    badge: "Luxury & Minimalist",
    description: "Translating brand strategy into high-contrast visual identities, photorealistic mockups, and digital storefront assets.",
    skills: [
      {
        name: "Brand Identity & Logo Design",
        level: "Expert",
        highlight: "Vector logos, brand guidelines, typography hierarchies",
        icon: "Shield"
      },
      {
        name: "Product Mockups",
        level: "Expert",
        highlight: "Photorealistic apparel, tech devices, packaging presentations",
        icon: "Box"
      },
      {
        name: "Promotional Video Ads",
        level: "Proficient",
        highlight: "Kinetic motion reels, conversion-focused social ads",
        icon: "Video"
      },
      {
        name: "Canva & Digital Tools",
        level: "Advanced",
        highlight: "Marketing collateral, high-impact social banners, graphics",
        icon: "Brush"
      },
      {
        name: "Google Flow",
        level: "Proficient",
        highlight: "User journeys, information architecture, UX wireframes",
        icon: "Network"
      },
      {
        name: "Digital Asset Merchandising",
        level: "Expert",
        highlight: "Transparent PNG packs, commercial marketplace assets (Ballwool, Creative Market)",
        icon: "ShoppingBag"
      }
    ]
  }
];

export const getSkillAnchorId = (name) => `skill-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
