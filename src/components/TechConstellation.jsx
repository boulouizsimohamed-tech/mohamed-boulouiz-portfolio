import React, { useEffect, useMemo, useRef, useState } from 'react';
import { skillCategories } from '../data/skills';
import { projectsData } from '../data/projects';
import ScrollReveal from './ScrollReveal';
import TechnologyIcon from './TechnologyIcon';

const technologies = [
  { name: 'Flutter', category: 'mobile', color: '#54C5F8', projects: ['bo-music', 'bo-downloader'], related: ['Dart'], x: 20, y: 26 },
  { name: 'Dart', category: 'mobile', color: '#0175C2', projects: ['bo-music', 'bo-downloader'], related: ['Flutter'], x: 39, y: 14 },
  { name: 'Python', category: 'backend', color: '#FFD43B', projects: ['bo-downloader'], related: ['FastAPI'], x: 63, y: 14 },
  { name: 'FastAPI', category: 'backend', color: '#009688', projects: ['bo-downloader'], related: ['Python'], x: 81, y: 28 },
  { name: 'Laravel', category: 'backend', color: '#FF2D20', projects: ['boulouiz-shop'], related: ['MySQL'], x: 82, y: 69 },
  { name: 'MySQL', category: 'backend', color: '#00758F', projects: ['boulouiz-shop'], related: ['Laravel', 'Next.js'], x: 65, y: 84 },
  { name: 'React', category: 'frontend', color: '#61DAFB', projects: ['boulouiz-shop'], related: ['Next.js'], x: 40, y: 84 },
  { name: 'Next.js', category: 'frontend', color: '#A1A1AA', projects: ['boulouiz-shop'], related: ['React', 'MySQL'], x: 18, y: 68 },
  { name: 'UI/UX Design', category: 'design', color: '#C084FC', projects: ['design-storefront'], related: ['React'], x: 12, y: 47 },
];
const categories = [{ id: 'all', label: 'All Technologies' }, { id: 'mobile', label: 'Mobile' }, { id: 'backend', label: 'Backend' }, { id: 'frontend', label: 'Frontend' }, { id: 'design', label: 'Design' }];
const paths = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,0],[1,6],[2,5]];
const skillIndex = skillCategories.flatMap((category) => category.skills.map((skill) => ({ ...skill, category: category.title })));
const useCases = {
  Flutter: 'Cross-platform app development and custom mobile interfaces for BO Music and BO Downloader.',
  Dart: 'Async application logic and streams across my Flutter apps.',
  Python: 'Backend media processing and automation for BO Downloader.',
  FastAPI: 'Async REST endpoints serving the BO Downloader mobile client.',
  Laravel: 'Backend framework knowledge from my web development skill set.',
  MySQL: 'Relational data modeling and normalized e-commerce data for BOULOUIZ SHOP.',
  React: 'Reusable interactive interfaces, including this portfolio.',
  'Next.js': 'Web application routing and storefront frontend for BOULOUIZ SHOP.',
  'UI/UX Design': 'User journeys, visual systems, and digital asset merchandising.'
};

export default function TechConstellation({ technologySelection }) {
  const [selected, setSelected] = useState(0);
  const [filter, setFilter] = useState('all');
  const [zoom, setZoom] = useState(1);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => typeof document === 'undefined' || !document.hidden);
  const sceneRef = useRef(null);
  const reducedMotion = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, []);
  const active = technologies[selected];
  const skill = skillIndex.find((item) => item.name === active.name);
  const projectLinks = active.projects.map((id) => projectsData.find((project) => project.id === id)).filter(Boolean);
  const connected = new Set([active.name, ...active.related]);

  useEffect(() => {
    const observer = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.01 });
    if (sceneRef.current) observer?.observe(sceneRef.current);
    const handleVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (!technologySelection?.name) return;
    const index = technologies.findIndex((technology) => technology.name === technologySelection.name);
    if (index < 0) return;
    setFilter('all');
    setSelected(index);
  }, [technologySelection]);

  const animationsEnabled = !paused && visible && pageVisible && !reducedMotion;

  const pointerMove = (event) => {
    if (reducedMotion || event.pointerType !== 'mouse') return;
    const rect = sceneRef.current.getBoundingClientRect();
    sceneRef.current.style.setProperty('--px', `${(event.clientX - rect.left) / rect.width - 0.5}`);
    sceneRef.current.style.setProperty('--py', `${(event.clientY - rect.top) / rect.height - 0.5}`);
  };
  const reset = () => { setFilter('all'); setSelected(0); setZoom(1); };
  const goToProject = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
  const selectByKeyboard = (event, index) => {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % technologies.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + technologies.length - 1) % technologies.length;
    else return;
    event.preventDefault(); setSelected(next); document.getElementById(`tech-node-${next}`)?.focus();
  };

  return <ScrollReveal><section id="technology-universe" aria-labelledby="constellation-title" style={{ '--ambient-color': active.color }} className="tech-universe mb-16 scroll-mt-28 overflow-hidden rounded-3xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-[#090a0d] sm:p-7">
    <header className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><p className="mb-2 font-mono-accent text-[10px] uppercase tracking-[.2em] text-amber-600 dark:text-amber-400">Explore the system</p><h3 id="constellation-title" className="font-display text-2xl font-extrabold text-zinc-950 dark:text-white">Technology Universe</h3><p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">The tools and systems behind my work.</p></div>
      <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter technologies">{categories.map((item) => <button key={item.id} type="button" onClick={() => setFilter(item.id)} aria-pressed={filter === item.id} className={`rounded-full border px-3 py-1.5 text-[10px] transition ${filter === item.id ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300' : 'border-zinc-300 text-zinc-600 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300'}`}>{item.label}</button>)}</div></header>
    <div className="grid gap-4 lg:grid-cols-[1.45fr_.65fr]">
<div className={`tech-scene relative min-h-[390px] overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-[#07080b] sm:min-h-[460px] ${animationsEnabled ? '' : 'motion-paused'}`} ref={sceneRef} onPointerMove={pointerMove} style={{ '--zoom': zoom }}>
        <div className="tech-stars" aria-hidden="true" />
        <div className="tech-orbit tech-orbit-a" aria-hidden="true" /><div className="tech-orbit tech-orbit-b" aria-hidden="true" />
        <div className="tech-map" style={{ transform: `scale(${zoom}) translate(calc(var(--px, 0) * -8px), calc(var(--py, 0) * -8px))` }}>
          <svg className="tech-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="energy-glow" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="1.1" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
            {paths.map(([a,b],i) => { const from=technologies[a], to=technologies[b], midX=(from.x+to.x)/2, midY=(from.y+to.y)/2; const isActive=from.name===active.name||to.name===active.name; const linked=isActive||(connected.has(from.name)&&connected.has(to.name)); const path=`M${from.x} ${from.y} Q${midX + (50-midX)*.12} ${midY + (50-midY)*.12} ${to.x} ${to.y}`; const duration=isActive?4.2:8.5; return <g key={i} className={`energy-link ${linked?'is-linked':'is-dim'}`} style={{'--flow-a':from.color,'--flow-b':to.color}}><path className="tech-path" d={path}/>{animationsEnabled&&<g className="energy-pulse" filter="url(#energy-glow)"><circle r={isActive?1.05:.72} fill={from.color} opacity=".22"><animateMotion dur={`${duration}s`} repeatCount="indefinite" path={path}/></circle><circle r={isActive ? .72 : .5} fill={to.color} opacity=".48"><animateMotion dur={`${duration}s`} begin={`-${duration*.035}s`} repeatCount="indefinite" path={path}/></circle><circle r={isActive ? .48 : .34} fill="white"><animateMotion dur={`${duration}s`} begin={`-${duration*.07}s`} repeatCount="indefinite" path={path}/></circle></g>}</g>; })}
          </svg>
          <div className="tech-core" aria-label="MB Core System" style={{ '--core-accent': active.color }}><div className="tech-core-orbit tech-core-orbit-inner"/><div className="tech-core-orbit tech-core-orbit-outer"/><i className="tech-core-particle tech-core-particle-a"/><i className="tech-core-particle tech-core-particle-b"/><div className="tech-core-face"><strong>MB</strong><span>CORE SYSTEM</span><i className="tech-core-reflection"/></div></div>
          {technologies.map((node,index) => { const shown=filter==='all'||filter===node.category; const linked=connected.has(node.name); const categoryLabel=categories.find((item)=>item.id===node.category)?.label; return <button id={`tech-node-${index}`} key={node.name} type="button" title={`${node.name} · ${categoryLabel} · ${skillIndex.find((item)=>item.name===node.name)?.level||'Technology'}`} onClick={() => setSelected(index)} onFocus={() => setSelected(index)} onKeyDown={(event)=>selectByKeyboard(event,index)} aria-pressed={selected===index} aria-label={`${node.name}, ${categoryLabel}, ${skillIndex.find((item)=>item.name===node.name)?.level||'Technology'}`} className={`tech-node ${selected===index?'is-selected':''} ${!linked?'is-unrelated':''} ${!shown?'is-filtered-out':''}`} style={{'--node-x':`${node.x}%`,'--node-y':`${node.y}%`,'--node-color':node.color}}><span className="tech-node-logo"><TechnologyIcon name={node.name} size={28}/></span><span className="tech-node-label">{node.name}</span></button>; })}
        </div>
        <div className="tech-controls"><button type="button" aria-label="Zoom out" onClick={()=>setZoom((value)=>Math.max(.82,value-.08))}>−</button><button type="button" aria-label="Zoom in" onClick={()=>setZoom((value)=>Math.min(1.24,value+.08))}>+</button><button type="button" onClick={reset}>Reset view</button><button type="button" onClick={()=>setPaused((value)=>!value)} aria-pressed={paused}>{paused?'Resume':'Pause'} motion</button></div>
        <span className="sr-only" aria-live="polite">{paused?'Technology universe paused':reducedMotion?'Decorative motion disabled by preference':!pageVisible?'Technology universe paused in background':visible?'Technology universe active':'Technology universe paused offscreen'}</span>
      </div>
      <aside key={active.name} aria-live="polite" className="tech-details" style={{'--detail-color':active.color}}><div className="tech-detail-logo"><TechnologyIcon name={active.name} size={42}/></div><span className="font-mono-accent text-[10px] uppercase tracking-widest text-zinc-500">{skill?.category||'Technology'} · {skill?.level||'Core'}</span><h4 className="mt-2 font-display text-xl font-extrabold text-zinc-950 dark:text-white">{active.name}</h4><p className="mt-2 min-h-14 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{skill?.highlight||'Technology used across my product work.'}</p><p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500">HOW I USE IT</p><p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{useCases[active.name]}</p><p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500">CONNECTED TECHNOLOGIES</p><div className="mt-2 flex flex-wrap gap-1.5">{active.related.map((name)=><button key={name} type="button" onClick={()=>setSelected(technologies.findIndex((node)=>node.name===name))} className="tech-related tech-related-icon"><TechnologyIcon name={name} size={16}/><span>{name}</span></button>)}</div><p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500">RELATED PROJECTS</p><div className="mt-2 flex flex-wrap gap-2">{projectLinks.map((project)=><button key={project.id} type="button" onClick={()=>goToProject(project.id)} className="tech-related">{project.title} ↗</button>)}</div></aside>
    </div>
  </section></ScrollReveal>;
}
