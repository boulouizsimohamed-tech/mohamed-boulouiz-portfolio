import React, { useState, useEffect } from 'react';
import {
  Sparkles, Smartphone, Globe, PenTool,
  Eye, ExternalLink, Download
} from 'lucide-react';
import { projectsData, isValidExternalUrl } from '../data/projects';
import { useLanguage } from '../i18n/LanguageContext';
import { trackEvent } from '../utils/analytics';
import ProjectCardVisual from './ProjectCardVisual';
import ProjectModal from './ProjectModal';
import ScrollReveal from './ScrollReveal';

export default function Projects({ openProjectRequest }) {
  const { t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!openProjectRequest?.id) return;
    const project = projectsData.find((item) => item.id === openProjectRequest.id);
    if (!project) return;
    setActiveFilter('all');
    setSelectedProject(project);
    setIsModalOpen(true);
  }, [openProjectRequest]);

  const filterTabs = [
    { id: 'all', label: t.projects.tabs.all, icon: Sparkles },
    { id: 'mobile', label: t.projects.tabs.mobile, icon: Smartphone },
    { id: 'web', label: t.projects.tabs.web, icon: Globe },
    { id: 'design', label: t.projects.tabs.design, icon: PenTool },
  ];

  const filteredProjects = projectsData.filter((item) => {
    if (activeFilter === 'all') return true;
    return item.category === activeFilter;
  });

  const handleOpenDetails = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
    trackEvent('project_case_study_open', { project: project.id });
  };

  const handleCloseDetails = () => {
    setIsModalOpen(false);
  };

  return (
    <section id="projects" className="py-24 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#070709] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <ScrollReveal direction="up" delay={100}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs font-mono-accent text-zinc-600 dark:text-zinc-400 mb-3">
                <span>{t.projects.eyebrow}</span>
              </div>
              <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-zinc-950 dark:text-white">
                {t.projects.heading}
              </h2>
              <p className="mt-3 text-zinc-600 dark:text-zinc-400 text-base">
                {t.projects.subtitle}
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              {filterTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                        : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project, idx) => {
            const hasLiveUrl = isValidExternalUrl(project.liveUrl);
            const hasStoreUrl = isValidExternalUrl(project.storeUrl);
            return (
              <ScrollReveal key={project.id} direction="up" delay={idx * 90} className="h-full">
                <article
                  id={project.id}
                  style={{ animationDelay: `${Math.min(idx * 55, 330)}ms` }}
                  className="project-card-enter group rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 p-6 sm:p-7 flex flex-col justify-between hover:border-zinc-400 dark:hover:border-zinc-600 transition-all duration-300 hover:shadow-2xl premium-card h-full"
                >
                  <div>
                    {/* Visual Preview / Mockup */}
                    <div
                      onClick={() => handleOpenDetails(project)}
                      className="mb-6 rounded-2xl overflow-hidden shadow-md group-hover:scale-[1.01] transition-transform duration-300 cursor-pointer"
                    >
                      <ProjectCardVisual
                        demoType={project.demoType}
                        accentColor={project.accentColor}
                        title={project.title}
                      />
                    </div>

                    {/* Header info */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono-accent font-semibold bg-zinc-200/80 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200">
                        {project.categoryLabel}
                      </span>
                      <span className="text-[11px] font-mono-accent text-zinc-500 dark:text-zinc-400">
                        {project.badge}
                      </span>
                    </div>

                    {/* Title & Tagline */}
                    <h3 className="font-display font-extrabold text-2xl text-zinc-950 dark:text-white group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed mb-4">
                      {project.tagline}
                    </p>

                    {/* Tech tags */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {project.tags.slice(0, 5).map((tag, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-md text-[11px] font-mono-accent bg-white dark:bg-zinc-800/90 text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.tags.length > 5 && (
                        <span className="px-2 py-1 rounded-md text-[11px] font-mono-accent text-zinc-400">
                          +{project.tags.length - 5} {t.projects.moreTags}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(project)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-white hover:underline decoration-2 underline-offset-4"
                    >
                      <Eye className="w-4 h-4 text-zinc-400" />
                      <span>{t.projects.viewDetails}</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      {hasLiveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <span>{t.projects.liveDemo}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {hasStoreUrl && (
                        <a
                          href={project.storeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <span>{t.projects.storeLink}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {project.downloadUrl && (
                        <a
                          href={project.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackEvent('cta_download_apk', { project: project.id, source: 'project_card' })}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all hover:-translate-y-0.5 ${
                            project.id === 'bo-downloader'
                              ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-zinc-950 font-bold shadow-[0_0_15px_rgba(245,158,11,0.25)] hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:from-amber-300 hover:to-yellow-400'
                              : 'bg-gradient-to-r from-cyan-400 to-teal-400 text-zinc-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:from-cyan-300 hover:to-teal-300'
                          }`}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.projects.downloadApk}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

      </div>

      {/* Accessible Project Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        isOpen={isModalOpen}
        onClose={handleCloseDetails}
      />
    </section>
  );
}
