import React, { Suspense, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import ScrollProgressBar from './components/ScrollProgressBar';
import Hero from './components/Hero';
import About from './components/About';
import SkillsMatrix from './components/SkillsMatrix';
import Projects from './components/Projects';
import InteractiveAppShowcase from './components/InteractiveAppShowcase';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';
import CommandPalette from './components/CommandPalette';

const GitHubDashboard = React.lazy(() => import('./components/GitHubDashboard'));

function scrollToPortfolioTarget(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const navbarHeight = document.querySelector('header.fixed')?.getBoundingClientRect().height || 0;
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - navbarHeight - 16), behavior });
}

export default function App() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [projectRequest, setProjectRequest] = useState(null);
  const [technologySelection, setTechnologySelection] = useState(null);
  const [skillSelection, setSkillSelection] = useState(null);
  const [showcaseRequest, setShowcaseRequest] = useState(null);
  const requestSequence = useRef(0);

  const issueRequest = (setter, data) => setter({ ...data, requestId: ++requestSequence.current });

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-[#070709] text-zinc-900 dark:text-zinc-100">
      {/* Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Top Floating Navbar */}
      <Navbar onOpenResume={() => setIsResumeOpen(true)} onOpenCommandPalette={() => window.dispatchEvent(new Event('open-command-palette'))} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero onOpenResume={() => setIsResumeOpen(true)} />

        {/* About Section */}
        <About onOpenResume={() => setIsResumeOpen(true)} />

        {/* Skills Matrix */}
        <SkillsMatrix technologySelection={technologySelection} skillSelection={skillSelection} />

        {/* Projects Showcase */}
        <Projects openProjectRequest={projectRequest} />

        {/* BO Music interactive web demo */}
        <InteractiveAppShowcase appRequest={showcaseRequest} />

        {/* Live public GitHub dashboard */}
        <Suspense fallback={null}>
          <GitHubDashboard />
        </Suspense>

        {/* Contact Section */}
        <Contact />
      </main>

      {/* Minimalist Footer */}
      <Footer />

      {/* Formal CV / Resume Modal */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
      />

      <CommandPalette
        onOpenResume={() => setIsResumeOpen(true)}
        onProjectDetails={(id) => { scrollToPortfolioTarget('projects'); issueRequest(setProjectRequest, { id }); }}
        onOpenShowcase={(app) => { scrollToPortfolioTarget('bo-music-experience'); issueRequest(setShowcaseRequest, { app }); }}
        onSelectTechnology={(name) => { scrollToPortfolioTarget('technology-universe'); issueRequest(setTechnologySelection, { name }); }}
        onSelectSkill={(name) => { scrollToPortfolioTarget('technical-matrix'); issueRequest(setSkillSelection, { name }); }}
      />
    </div>
  );
}
