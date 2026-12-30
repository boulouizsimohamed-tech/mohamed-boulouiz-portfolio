import React, { Suspense, useRef, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { LanguageProvider } from './i18n/LanguageContext';
import Navbar from './components/Navbar';
import ScrollProgressBar from './components/ScrollProgressBar';
import Hero from './components/Hero';
import About from './components/About';
import SkillsMatrix from './components/SkillsMatrix';
import Projects from './components/Projects';
import Services from './components/Services';
import Contact from './components/Contact';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';
import CommandPalette from './components/CommandPalette';

const InteractiveAppShowcase = React.lazy(() => import('./components/InteractiveAppShowcase'));
const GitHubDashboard = React.lazy(() => import('./components/GitHubDashboard'));

function scrollToPortfolioTarget(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const navbarHeight = document.querySelector('header.fixed')?.getBoundingClientRect().height || 0;
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - navbarHeight - 16), behavior });
}

function SectionSkeleton({ minHeight = '640px', id }) {
  return (
    <section
      id={id}
      style={{ minHeight }}
      aria-busy="true"
      className="py-24 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#070709]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
        <div className="h-6 w-48 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-12 w-72 rounded-2xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="h-80 rounded-3xl bg-zinc-200/70 dark:bg-zinc-900" />
          <div className="h-80 rounded-3xl bg-zinc-200/70 dark:bg-zinc-900" />
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [isResumeOpen, setIsResumeOpen] = useState(false);
  const [projectRequest, setProjectRequest] = useState(null);
  const [technologySelection, setTechnologySelection] = useState(null);
  const [skillSelection, setSkillSelection] = useState(null);
  const [showcaseRequest, setShowcaseRequest] = useState(null);
  const requestSequence = useRef(0);

  const issueRequest = (setter, data) => setter({ ...data, requestId: ++requestSequence.current });
  const openProjectById = (id) => {
    scrollToPortfolioTarget('projects');
    issueRequest(setProjectRequest, { id });
  };

  return (
    <LanguageProvider>
      <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-[#070709] text-zinc-900 dark:text-zinc-100">
        {/* Scroll Progress Bar */}
        <ScrollProgressBar />

        {/* Top Floating Navbar */}
        <Navbar
          onOpenResume={() => setIsResumeOpen(true)}
          onOpenCommandPalette={() => window.dispatchEvent(new Event('open-command-palette'))}
        />

        {/* Main Content Sections */}
        <main className="flex-1">
          <Hero onOpenResume={() => setIsResumeOpen(true)} />

          <About onOpenResume={() => setIsResumeOpen(true)} />

          <SkillsMatrix
            technologySelection={technologySelection}
            skillSelection={skillSelection}
            onOpenProject={openProjectById}
          />

          <Projects openProjectRequest={projectRequest} />

          <Services />

          <Suspense fallback={<SectionSkeleton id="bo-music-experience" minHeight="780px" />}>
            <InteractiveAppShowcase appRequest={showcaseRequest} />
          </Suspense>

          <Suspense fallback={<SectionSkeleton id="github-dashboard" minHeight="900px" />}>
            <GitHubDashboard />
          </Suspense>

          <Contact />
        </main>

        <Footer />

        <ResumeModal
          isOpen={isResumeOpen}
          onClose={() => setIsResumeOpen(false)}
        />

        <CommandPalette
          onOpenResume={() => setIsResumeOpen(true)}
          onProjectDetails={openProjectById}
          onOpenShowcase={(app) => { scrollToPortfolioTarget('bo-music-experience'); issueRequest(setShowcaseRequest, { app }); }}
          onSelectTechnology={(name) => { scrollToPortfolioTarget('technology-universe'); issueRequest(setTechnologySelection, { name }); }}
          onSelectSkill={(name) => { scrollToPortfolioTarget('technical-matrix'); issueRequest(setSkillSelection, { name }); }}
        />

        <Analytics />
      </div>
    </LanguageProvider>
  );
}
