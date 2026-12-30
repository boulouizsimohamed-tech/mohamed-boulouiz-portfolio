import React, { useState, useMemo, useEffect } from 'react';
import {
  Smartphone, Server, Globe, PenTool, Search,
  Sparkles, Code, Terminal, Cpu, Database, Layers,
  Layout, Zap, Braces, Atom, Shield, Box, Video,
  ShoppingBag, Music, DownloadCloud, Palette,
  Headphones, BellRing, Gauge, Workflow, ArrowUpRight
} from 'lucide-react';
import { getSkillAnchorId, skillCategories } from '../data/skills';
import { useLanguage } from '../i18n/LanguageContext';
import ScrollReveal from './ScrollReveal';
import TechConstellation from './TechConstellation';
import TechnologyIcon from './TechnologyIcon';

const iconMap = {
  Smartphone, Server, Globe, PenTool, Code, Terminal,
  Cpu, Database, Layers, Layout, Zap, Braces, Atom,
  Shield, Box, Video, ShoppingBag, Music, DownloadCloud,
  Palette, Headphones, BellRing, Gauge, Workflow, Sparkles,
  ArrowUpRight
};

export default function SkillsMatrix({ technologySelection, skillSelection, onOpenProject }) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (technologySelection?.name) {
      setActiveTab('all');
      setSearchQuery('');
    }
  }, [technologySelection]);

  useEffect(() => {
    if (!skillSelection?.name) return;
    const category = skillCategories.find((item) => item.skills.some((skill) => skill.name === skillSelection.name));
    setActiveTab(category?.id || 'all');
    setSearchQuery(skillSelection.name);
  }, [skillSelection]);

  const tabs = [
    { id: 'all', label: t.skills.tabs.all, icon: Sparkles },
    { id: 'mobile', label: t.skills.tabs.mobile, icon: Smartphone },
    { id: 'backend', label: t.skills.tabs.backend, icon: Server },
    { id: 'frontend', label: t.skills.tabs.frontend, icon: Globe },
    { id: 'design', label: t.skills.tabs.design, icon: PenTool },
  ];

  const filteredCategories = useMemo(() => {
    return skillCategories
      .filter((cat) => activeTab === 'all' || cat.id === activeTab)
      .map((cat) => {
        const filteredSkills = cat.skills.filter((skill) => {
          const q = searchQuery.toLowerCase();
          return (
            skill.name.toLowerCase().includes(q) ||
            skill.highlight.toLowerCase().includes(q) ||
            (skill.projects || []).some((p) => p.title.toLowerCase().includes(q))
          );
        });
        return { ...cat, skills: filteredSkills };
      })
      .filter((cat) => cat.skills.length > 0);
  }, [activeTab, searchQuery]);

  useEffect(() => {
    if (!skillSelection?.name) return;
    const card = document.getElementById(getSkillAnchorId(skillSelection.name));
    card?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  }, [skillSelection, filteredCategories]);

  return (
    <section id="skills" className="py-24 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#070709] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <TechConstellation technologySelection={technologySelection} />

        {/* Section Header */}
        <ScrollReveal direction="up" delay={100}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono-accent text-zinc-600 dark:text-zinc-400 mb-3">
                <span>{t.skills.eyebrow}</span>
              </div>
              <h2 id="technical-matrix" className="scroll-mt-28 font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-zinc-950 dark:text-white">
                {t.skills.heading}
              </h2>
              <p className="mt-3 text-zinc-600 dark:text-zinc-400 text-base">
                {t.skills.subtitle}
              </p>
            </div>

            {/* Quick Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.skills.searchPlaceholder}
                className="w-full pl-10 pr-14 py-2.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-900 dark:focus:ring-white transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {t.skills.clear}
                </button>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Category Filter Tabs */}
        <ScrollReveal direction="up" delay={150}>
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                      : 'bg-white dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white border border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Categories & Skill Cards Grid */}
        <div className="space-y-12">
          {filteredCategories.map((category) => {
            const CatIcon = iconMap[category.icon] || Code;
            const localizedCat = t.skills.categories[category.id] || category;
            return (
              <div key={category.id} className="space-y-6">
                {/* Category Sub-header */}
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950">
                      <CatIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                        {localizedCat.title}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {localizedCat.description}
                      </p>
                    </div>
                  </div>
                  <span className="hidden sm:inline-block px-3 py-1 rounded-full text-[11px] font-mono-accent font-medium bg-zinc-200/60 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {localizedCat.badge}
                  </span>
                </div>

                {/* Skills Grid for this Category */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.skills.map((skill) => {
                    const SkillIcon = iconMap[skill.icon] || Code;
                    const isCommandSelected = skillSelection?.name === skill.name;
                    const iconLookupName = skill.name.split('/')[0].trim();
                    const hasTechIcon = ['Flutter', 'Dart', 'Python', 'FastAPI', 'Laravel', 'MySQL', 'React', 'Next.js', 'Tailwind CSS'].includes(iconLookupName);
                    return (
                      <div
                        key={skill.name}
                        id={getSkillAnchorId(skill.name)}
                        data-command-skill={skill.name}
                        className={`group flex flex-col justify-between rounded-xl border bg-white p-5 transition-all duration-200 hover:shadow-md premium-card dark:bg-zinc-900/40 ${isCommandSelected ? 'border-amber-500 ring-2 ring-amber-500/20 dark:border-amber-400' : 'border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-600'}`}
                      >
                        <div>
                          <div className="flex items-center gap-3 mb-2.5">
                            <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 group-hover:scale-105 transition-transform">
                              {hasTechIcon
                                ? <TechnologyIcon name={iconLookupName} size={20} />
                                : <SkillIcon className="w-4 h-4" />}
                            </div>
                            <span className="font-display font-bold text-sm text-zinc-900 dark:text-white">
                              {skill.name}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                            {skill.highlight}
                          </p>
                        </div>

                        {skill.projects?.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-mono-accent uppercase tracking-wider text-zinc-400 mr-1">
                              {t.skills.usedIn}:
                            </span>
                            {skill.projects.map((proj) => (
                              <button
                                key={proj.id}
                                type="button"
                                onClick={() => onOpenProject?.(proj.id)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-900 hover:text-white dark:hover:bg-white dark:hover:text-zinc-950 transition-colors"
                              >
                                <span>{proj.title}</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {filteredCategories.length === 0 && (
            <div className="text-center py-12 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {t.skills.noResults} "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => { setSearchQuery(''); setActiveTab('all'); }}
                className="mt-3 text-xs font-semibold text-zinc-900 dark:text-white underline"
              >
                {t.skills.resetFilters}
              </button>
            </div>
          )}
        </div>

      </div>
    </section>
  );
}
