export const profileData = {
  name: "Mohamed Boulouiz",
  firstName: "Mohamed",
  lastName: "Boulouiz",
  title: "Full-Stack & Flutter Developer | UI/UX Designer",
  roleTagline: "OFPPT Digital Development student in Taza, Morocco building offline-first Flutter apps, full-stack web tools, and clean digital design assets.",
  location: import.meta.env.VITE_LOCATION || "Taza, Morocco",
  country: "Morocco",
  timezone: "GMT+1 (Morocco Time)",
  education: {
    institution: "OFPPT (Office de la Formation Professionnelle et de la Promotion du Travail)",
    program: "Digital Development & Information Technology",
    specialization: "Full-Stack Web Development, Mobile App Development & UI/UX Design",
    status: "Current Training"
  },
  bio: `I am Mohamed Boulouiz, a Digital Development student at OFPPT in Taza, Morocco. I build offline-first Flutter mobile apps, full-stack web applications with Laravel, FastAPI, React, Next.js, and MySQL, and visual design assets published on Ballwool and Creative Market.`,
  stats: [
    { label: "Flagship Projects", value: "4", detail: "Mobile, Web & Design" },
    { label: "Training", value: "OFPPT", detail: "Digital Development" },
    { label: "SQL Modeling", value: "3NF", detail: "Normalized MySQL" },
    { label: "Languages", value: "EN/FR/AR", detail: "Remote Ready" }
  ],
  socials: {
    github: import.meta.env.VITE_GITHUB_URL || "https://github.com/boulouizsimohamed-tech",
    linkedin: import.meta.env.VITE_LINKEDIN_URL || "https://www.linkedin.com/in/simo-blz-279438386?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    email: import.meta.env.VITE_EMAIL || "boulouizsimohamed@gmail.com",
    phone: import.meta.env.VITE_PHONE_DISPLAY || "+212 677-928621",
    phoneRaw: import.meta.env.VITE_PHONE || "+212677928621",
    whatsapp: import.meta.env.VITE_WHATSAPP_URL || "https://wa.me/212677928621",
    instagram: "https://www.instagram.com/simohamed_boulouiz?dlrf=MTIxcWc5c3hhcWQzbA==",
    x: "https://x.com/B71159Simohamed",
    telegram: "https://t.me/Mohamed_boulouiz",
    facebook: "https://www.facebook.com/share/1F7bDPvZjx/",
    paypal: "https://www.paypal.me/Simoxblz",
    portfolio: import.meta.env.VITE_GITHUB_URL || "https://github.com/boulouizsimohamed-tech"
  },
  status: "Available for freelance projects, internships & junior developer roles"
};
