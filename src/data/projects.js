export const projectsData = [
  {
    id: "bo-music",
    title: "BO Music",
    category: "mobile",
    categoryLabel: "Mobile App",
    badge: "Offline Media Player",
    subtitle: "Offline Local Music & Video Player for Android & iOS",
    tagline: "Offline-first Flutter player with local audio decoding, dynamic album theming, and headset media controls.",
    summary: "BO Music is an offline multimedia mobile app for playing local audio and video files without relying on an internet connection. It includes a floating theme selector, collapsible mini-player, earphone button controls, video aspect ratio overlays, and scheduled local notifications.",
    problem: "Many mobile media players are cluttered with ads, online feeds, and unnecessary permissions when all a user wants is reliable offline playback of their own files.",
    solution: "Built a focused Flutter application around just_audio and local storage (Hive) with gapless playback, dynamic theming driven by album art, and native headset/lock-screen controls.",
    role: "Sole Developer & UI/UX Designer",
    status: "Active · Public APK releases on GitHub",
    coverAccent: "from-cyan-500/20 via-teal-500/10 to-zinc-900/40",
    borderAccent: "hover:border-cyan-500/50",
    accentColor: "#06b6d4",
    screenshots: [
      { src: "/images/bo-music/banner-1-offline.jpg", alt: "BO Music offline playback interface" },
      { src: "/images/bo-music/banner-2-themes.jpg", alt: "BO Music dynamic theme selector" },
      { src: "/images/bo-music/banner-3-updates.jpg", alt: "BO Music controls and updates view" },
    ],
    tags: ["Flutter", "Dart", "just_audio", "Hive", "Custom Theming", "Local Notifications", "Android/iOS"],
    metrics: [
      { label: "Audio Latency", value: "<15ms" },
      { label: "Local Formats", value: "MP3, FLAC, MP4, MKV" },
      { label: "Theme Styles", value: "6 Dynamic Palettes" },
      { label: "Notification Cycle", value: "Daily Scheduled" },
    ],
    features: [
      {
        title: "Offline Playback Engine",
        desc: "Integrated with just_audio for gapless local playback, equalizer support, audio focus handling, and background execution.",
      },
      {
        title: "Floating Dynamic Theme Selector",
        desc: "Switch color schemes on the fly between high-contrast dark, amber gold, emerald, and light modes.",
      },
      {
        title: "Collapsible Mini-Player",
        desc: "Persistent bottom mini-player expanding into a full-screen player with artwork and seek controls.",
      },
      {
        title: "Headset & Bluetooth Controls",
        desc: "Handles wired earphone click sequences and Bluetooth AVRCP media actions.",
      },
      {
        title: "Adaptive Video Sizing",
        desc: "Aspect ratio modes (16:9, 4:3, Fill, Fit, Crop) with gesture controls for brightness, volume, and seek.",
      },
      {
        title: "Scheduled Local Notifications",
        desc: "Dispatches daily offline listening reminders using native local notification scheduling.",
      },
    ],
    architecture: {
      overview: "Separated presentation, audio controller, hardware bridge, and local cache layers.",
      layers: [
        "Presentation: Flutter widgets with reactive state updates and smooth transitions.",
        "Audio Controller: Abstraction wrapper around just_audio and audio_service.",
        "Hardware Interceptor: MethodChannel bridge for physical headset buttons and notification center.",
        "Storage & Cache: Hive local database for playlists, playback positions, and theme preferences.",
      ],
    },
    demoType: "audio-player",
    downloadUrl: "https://github.com/boulouizsimohamed-tech/BO-Music-Releases",
    downloadLabel: "Download Latest Release (APK)",
  },
  {
    id: "bo-downloader",
    title: "BO Downloader",
    category: "mobile",
    categoryLabel: "Mobile & Backend",
    badge: "Media Engine & FastAPI",
    subtitle: "Flutter Client & FastAPI + yt-dlp Media Extraction Engine",
    tagline: "Clean format selection and background task management powered by a decoupled Python FastAPI + yt-dlp backend.",
    summary: "BO Downloader pairs a minimalist Flutter interface with an asynchronous Python FastAPI service running yt-dlp. It inspects media metadata, presents selectable video/audio formats, and manages resumable background tasks — designed for media you have permission to save.",
    problem: "Handling media metadata inspection and format conversion directly on a mobile device is slow, drains battery, and produces inconsistent results across formats.",
    solution: "Offloaded stream metadata parsing and format selection to an async FastAPI + yt-dlp microservice, while the Flutter client focuses on clean format selection and resilient background task queues.",
    role: "Full-Stack Mobile & Backend Developer",
    status: "Active · Public APK releases on GitHub",
    coverAccent: "from-amber-500/20 via-yellow-500/10 to-zinc-900/40",
    borderAccent: "hover:border-amber-500/50",
    accentColor: "#f59e0b",
    screenshots: [
      { src: "/images/bo-downloader/banner-showcase.jpg", alt: "BO Downloader interface and format selection showcase" },
    ],
    tags: ["Flutter", "Dart", "Python", "FastAPI", "yt-dlp", "background_downloader", "REST API"],
    metrics: [
      { label: "Video Formats", value: "Selectable up to 4K" },
      { label: "Audio Format", value: "MP3 / M4A extraction" },
      { label: "Backend Stack", value: "Async FastAPI + yt-dlp" },
      { label: "Task Engine", value: "Resumable background" },
    ],
    features: [
      {
        title: "Structured Metadata & Format Selection",
        desc: "Parses media URLs via the backend to list available resolutions, codecs, and audio-only streams in a clean picker.",
      },
      {
        title: "Asynchronous FastAPI Microservice",
        desc: "Python async endpoints with Pydantic validation wrapping yt-dlp to return structured JSON metadata.",
      },
      {
        title: "Resumable Background Tasks",
        desc: "Uses background_downloader with native Android/iOS task schedulers to preserve progress across interruptions.",
      },
      {
        title: "Audio Extraction & Tagging",
        desc: "Optional server-side audio conversion with clean filename formatting and metadata tagging.",
      },
      {
        title: "Quick Clipboard Detection",
        desc: "Detects copied media links when opened so users can inspect formats with fewer taps.",
      },
    ],
    architecture: {
      overview: "Decoupled client-server pipeline separating the Flutter UI from media extraction logic.",
      layers: [
        "Flutter Client: High-contrast mobile UI with format selector and task progress list.",
        "FastAPI Service: Async Python endpoints with Pydantic request/response schemas.",
        "Extraction Engine: yt-dlp worker with optional ffmpeg post-processing.",
        "Background Queue: Native background downloader with persistent status notifications.",
      ],
    },
    demoType: "downloader",
    downloadUrl: "https://github.com/boulouizsimohamed-tech/BO-Downloader-Releases",
    downloadLabel: "Download Latest Release (APK)",
  },
  {
    id: "boulouiz-shop",
    title: "BOULOUIZ SHOP",
    category: "web",
    categoryLabel: "Full-Stack Web",
    badge: "E-Commerce Platform",
    subtitle: "Full-Stack Clothing E-Commerce & Normalized MySQL Schema",
    tagline: "Luxury-inspired apparel storefront combining Next.js, PHP, Tailwind/Bootstrap, and a strict 3NF MySQL database.",
    summary: "BOULOUIZ SHOP is a full-stack e-commerce project built around clean editorial presentation and solid relational database design. It connects a responsive storefront with PHP backend controllers and a 3NF-normalized MySQL schema to manage products, variants, sizes, orders, and inventory consistently.",
    problem: "Small fashion storefronts often suffer from duplicated product records, inconsistent stock counts across sizes, and cluttered checkout flows.",
    solution: "Designed a strict 3NF relational schema in MySQL with dedicated SKU/variant tables and foreign keys, paired with a clean catalog UI, multi-attribute filtering, and a structured admin view.",
    role: "Full-Stack Web Developer & Brand Designer",
    status: "Academic & Portfolio Project · Live URL pending",
    coverAccent: "from-amber-500/20 via-yellow-500/10 to-zinc-900/40",
    borderAccent: "hover:border-amber-500/50",
    accentColor: "#f59e0b",
    screenshots: [
      { src: "/images/boulouiz-shop/banner-1-hero.jpg", alt: "BOULOUIZ SHOP hero landing page" },
      { src: "/images/boulouiz-shop/banner-2-catalog.jpg", alt: "BOULOUIZ SHOP catalog and filters" },
      { src: "/images/boulouiz-shop/banner-3-admin.jpg", alt: "BOULOUIZ SHOP admin dashboard" },
      { src: "/images/boulouiz-shop/banner-4-auth.jpg", alt: "BOULOUIZ SHOP authentication flow" },
    ],
    tags: ["Next.js", "React", "PHP", "Laravel", "MySQL", "Tailwind CSS", "Bootstrap", "Brand Identity"],
    metrics: [
      { label: "Database Design", value: "Strict 3NF MySQL" },
      { label: "Frontend", value: "Next.js & Responsive CSS" },
      { label: "Checkout Flow", value: "Multi-Step Cart" },
      { label: "Identity", value: "Logo & Packaging" },
    ],
    features: [
      {
        title: "Strict 3NF Normalized Relational Schema",
        desc: "Structured entities (Categories, Products, Variants, Sizes, Inventory, Orders, LineItems) to prevent redundancy and stock anomalies.",
      },
      {
        title: "Editorial Storefront Layout",
        desc: "Minimalist lookbook-inspired product grid with responsive breakpoints and clear typography.",
      },
      {
        title: "Catalog Filtering & Search",
        desc: "Filter garments by category, collection, size availability, color, and price range.",
      },
      {
        title: "Cart & Order Management",
        desc: "Session-backed cart logic with order summary calculation and admin order tracking.",
      },
      {
        title: "Visual Brand Identity",
        desc: "Vector logo, hangtags, packaging mockups, and cohesive storefront color system.",
      },
    ],
    architecture: {
      overview: "MVC-style separation between storefront views, PHP backend controllers, and normalized MySQL storage.",
      layers: [
        "Presentation: Next.js / responsive CSS storefront components.",
        "API / Controller Layer: PHP endpoints for catalog queries, cart validation, and order creation.",
        "Database Layer: MySQL with foreign keys, indexing, and transactional integrity.",
      ],
    },
    demoType: "ecommerce",
    // TODO: Add real deployed URL once hosted (button only renders for valid https:// URLs)
    liveUrl: "TODO: https://your-boulouiz-shop-url.com",
  },
  {
    id: "design-storefront",
    title: "Digital Design & Merchandising Storefront",
    category: "design",
    categoryLabel: "UI/UX & Design",
    badge: "Digital Product Design",
    subtitle: "Commercial Graphics, Transparent PNG Packs & Apparel Mockups",
    tagline: "Seasonal illustrations, 300 DPI PNG bundles, and product mockups created for Ballwool and Creative Market.",
    summary: "A collection of digital design assets and storefront merchandising systems prepared for online creative marketplaces (Ballwool and Creative Market). Covers transparent PNG bundles, apparel and packaging mockups, and short promotional visuals.",
    problem: "Independent sellers and small brands need print-ready graphics and consistent mockups that look cohesive across store listings without spending time editing every asset manually.",
    solution: "Built reusable master templates, 300 DPI export pipelines, and clean apparel/packaging mockup scenes tailored to marketplace guidelines.",
    role: "Digital Product Designer",
    status: "Published on marketplaces · Store URLs pending",
    coverAccent: "from-purple-500/20 via-pink-500/10 to-zinc-900/40",
    borderAccent: "hover:border-purple-500/50",
    accentColor: "#a855f7",
    screenshots: [],
    tags: ["UI/UX Design", "Brand Identity", "Logo Design", "Product Mockups", "Canva", "Creative Market", "Ballwool"],
    metrics: [
      { label: "Marketplaces", value: "Ballwool & Creative Market" },
      { label: "Asset Quality", value: "300 DPI Transparent PNG" },
      { label: "Mockup Types", value: "Apparel & Packaging" },
      { label: "Deliverables", value: "PNG, SVG, Video Ads" },
    ],
    features: [
      {
        title: "Commercial PNG & Vector Packs",
        desc: "Seasonal graphics and typography elements exported cleanly at 300 DPI with transparent backgrounds.",
      },
      {
        title: "Apparel & Packaging Mockups",
        desc: "High-contrast product scenes for hoodies, t-shirts, caps, and retail packaging.",
      },
      {
        title: "Short Promotional Video Ads",
        desc: "Social-ready motion clips with clean typography and clear calls to action.",
      },
      {
        title: "Marketplace-Ready Formatting",
        desc: "Consistent dimensions, color profiles, and listing previews tailored for online stores.",
      },
    ],
    architecture: {
      overview: "Repeatable design pipeline from concept sketch to marketplace-ready export bundles.",
      layers: [
        "Design Foundation: Vector master files, color palettes, and typography scales.",
        "Mockup Pipeline: Reusable apparel and packaging presentation templates.",
        "Export Pipeline: Organized delivery packs in PNG, SVG, PDF, and MP4 formats.",
      ],
    },
    demoType: "design-gallery",
    // TODO: Add real marketplace store URLs (buttons only render for valid https:// URLs)
    storeUrl: "TODO: https://your-creative-market-or-ballwool-store-url.com",
  },
];

export const isValidExternalUrl = (url) =>
  typeof url === "string" && /^https?:\/\//i.test(url.trim()) && !url.trim().toUpperCase().startsWith("TODO");
