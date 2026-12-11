import React, { useMemo, useState } from 'react';
import { skillCategories } from '../data/skills';
import { projectsData } from '../data/projects';
import ScrollReveal from './ScrollReveal';

const nodes = [
  { name: 'Flutter', x: 15, y: 28, category: 'mobile', projects: ['bo-music', 'bo-downloader'], description: 'Cross-platform mobile interfaces and native app experiences.' },
  { name: 'Dart', x: 34, y: 17, category: 'mobile', projects: ['bo-music', 'bo-downloader'], description: 'Typed language powering Flutter applications.' },
  { name: 'Python', x: 54, y: 29, category: 'backend', projects: ['bo-downloader'], description: 'Asynchronous backend services and media processing.' },
  { name: 'FastAPI', x: 76, y: 17, category: 'backend', projects: ['bo-downloader'], description: 'Fast, typed API services for the downloader engine.' },
  { name: 'Laravel', x: 83, y: 49, category: 'backend', projects: ['boulouiz-shop'], description: 'Backend architecture for full stack web products.' },
  { name: 'MySQL', x: 66, y: 69, category: 'backend', projects: ['boulouiz-shop'], description: 'Relational data design and normalized commerce systems.' },
  { name: 'React', x: 42, y: 55, category: 'frontend', projects: ['boulouiz-shop'], description: 'Component based interfaces for responsive products.' },
  { name: 'Next.js', x: 28, y: 78, category: 'frontend', projects: ['boulouiz-shop'], description: 'Production ready web experiences and routing.' },
  { name: 'UI/UX Design', x: 12, y: 61, category: 'design', projects: ['design-storefront'], description: 'High contrast visual systems, product flows, and merchandising.' },
];

const links = [[0,1],[1,2],[2,3],[2,4],[4,5],[5,6],[6,7],[7,8],[6,2],[0,8]];

export default function TechConstellation() {
  const [active, setActive] = useState(0);
  const skills = useMemo(() => skillCategories.flatMap((category) => category.skills), []);
  const node = nodes[active];
  const skill = skills.find((item) => item.name.toLowerCase().includes(node.name.toLowerCase()));
  const related = node.projects.map((id) => projectsData.find((project) => project.id === id)).filter(Boolean);

  const focusProject = (projectId) => {
    const target = document.getElementById(projectId);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <ScrollReveal>
      <section aria-labelledby="constellation-title" className="mb-16 overflow-hidden rounded-3xl border border-zinc-200 bg-white/75 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40 sm:p-7">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 font-mono-accent text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Explore the system</p>
            <h3 id="constellation-title" className="font-display text-xl font-extrabold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">Interactive Tech Constellation</h3>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">Explore the technologies behind my products and projects.</p>
          </div>
          <p className="text-[10px] text-zinc-500 dark:text-zinc-500">Select a node to see related work</p>
        </div>
        <div className="grid items-center gap-5 lg:grid-cols-[1.35fr_.65fr]">
          <div className="relative h-[260px] rounded-2xl bg-zinc-50/80 dark:bg-black/20 sm:h-[310px]" role="group" aria-label="Technology network">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="constellation-line"><stop stopColor="#f59e0b" stopOpacity=".5"/><stop offset="1" stopColor="#22d3ee" stopOpacity=".35"/></linearGradient></defs>
              {links.map(([from, to]) => <line key={`${from}-${to}`} x1={nodes[from].x} y1={nodes[from].y} x2={nodes[to].x} y2={nodes[to].y} className={`constellation-line ${active === from || active === to ? 'is-active' : ''}`} />)}
            </svg>
            {nodes.map((item, index) => (
              <button key={item.name} type="button" onClick={() => setActive(index)} onFocus={() => setActive(index)} aria-pressed={active === index} aria-label={`${item.name}, ${skillCategories.find((category) => category.id === item.category)?.title || 'Technology'}`} className={`constellation-node absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1.5 text-[9px] font-semibold shadow-sm transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 sm:px-3 sm:text-[11px] ${active === index ? 'border-amber-500/70 bg-zinc-950 text-white shadow-amber-500/20 dark:bg-white dark:text-zinc-950' : 'border-zinc-300 bg-white/95 text-zinc-700 hover:border-cyan-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200'}`} style={{ left: `${item.x}%`, top: `${item.y}%` }}>{item.name}</button>
            ))}
          </div>
          <div aria-live="polite" className="min-h-44 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <span className="font-mono-accent text-[10px] uppercase tracking-widest text-cyan-600 dark:text-cyan-400">{skill?.level || 'Core technology'}</span>
            <h4 className="mt-2 font-display text-lg font-bold text-zinc-950 dark:text-white">{node.name}</h4>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{skill?.highlight || node.description}</p>
            <p className="mt-4 text-[10px] font-semibold text-zinc-500 dark:text-zinc-400">RELATED PROJECTS</p>
            <div className="mt-2 flex flex-wrap gap-2">{related.map((project) => <button key={project.id} type="button" onClick={() => focusProject(project.id)} className="rounded-full border border-zinc-300 px-2.5 py-1 text-[10px] font-medium text-zinc-700 transition hover:border-amber-500 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-zinc-700 dark:text-zinc-200">{project.title}</button>)}</div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
