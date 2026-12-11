import React, { useEffect, useMemo, useRef, useState } from 'react';
import { skillCategories } from '../data/skills';
import { projectsData } from '../data/projects';
import ScrollReveal from './ScrollReveal';
import { PenTool } from 'lucide-react';

function TechnologyIcon({ name, size = 24, color }) {
  if (name === 'UI/UX Design') return <PenTool size={size} strokeWidth={1.8} aria-hidden="true" style={{ color }} />;
  const shapes = {
    Flutter: <><path d="M7 24 25 6h14L14 31z"/><path d="m23 25 7-7 11 11-7 7z" opacity=".65"/></>,
    Dart: <><path d="M9 15 20 5h21v21L29 39 9 19z"/><path d="M20 5v15h21" fill="none" stroke="white" strokeWidth="3"/></>,
    Python: <><path d="M23 5c-9 0-9 4-9 9v6h13v3H9c-5 0-7 4-7 9s3 9 8 9h6v-8c0-5 4-8 9-8h9V14c0-6-4-9-11-9Zm-5 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" fill="#3776AB"/><path d="M25 43c9 0 9-4 9-9v-6H21v-3h17c5 0 7-4 7-9s-3-9-8-9h-6v8c0 5-4 8-9 8h-9v8c0 6 4 9 12 9Zm5-5a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" fill="#FFD43B"/></>,
    FastAPI: <path d="M24 4 5 42h14l5-10 5 10h14L24 4Zm0 14 8 17h-6l-2-6-3 6h-6z"/>,
    Laravel: <><path d="m8 8 12 7v13L8 35l-6-4V13zm0 5-3 2v13l3 2 7-4v-9zm14 3 10-6 14 8v13l-12 7-10-6V16z"/><path d="m27 19 10-5 9 5v10l-10 5-9-5z" fill="none" stroke="currentColor" strokeWidth="2"/></>,
    MySQL: <><path d="M8 31c8-12 14-20 23-18 4 1 6 5 8 9-4-3-7-4-10-3-7 2-10 11-17 16-4 3-8 3-12 1 3 0 6-2 8-5Z"/><path d="M28 17c3-5 8-7 13-5m-5 3c4 0 7 2 9 5M9 32c-2 4-1 7 2 9" fill="none" stroke="currentColor" strokeWidth="2"/></>,
    React: <><g fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="24" cy="24" rx="21" ry="8"/><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(120 24 24)"/></g><circle cx="24" cy="24" r="3.5"/></>,
    'Next.js': <><path d="M8 36V12h5l13 16V12h5v24h-5L13 20v16z"/><path d="M34 12h6v19h-6zm3 22a2 2 0 1 0 0 4 2 2 0 0 0 0-4"/></>
  };
  return <svg width={size} height={size} viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" style={{ color }}>{shapes[name]}</svg>;
}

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

export default function TechConstellation() {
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

  return <ScrollReveal><section aria-labelledby="constellation-title" style={{ '--ambient-color': active.color }} className="tech-universe mb-16 overflow-hidden rounded-3xl border border-zinc-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-[#090a0d] sm:p-7">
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
          {technologies.map((node,index) => { const shown=filter==='all'||filter===node.category; const linked=connected.has(node.name); const categoryLabel=categories.find((item)=>item.id===node.category)?.label; return <button id={`tech-node-${index}`} key={node.name} type="button" title={`${node.name} · ${categoryLabel} · ${skillIndex.find((item)=>item.name===node.name)?.level||'Technology'}`} onClick={() => setSelected(index)} onFocus={() => setSelected(index)} onKeyDown={(event)=>selectByKeyboard(event,index)} aria-pressed={selected===index} aria-label={`${node.name}, ${categoryLabel}, ${skillIndex.find((item)=>item.name===node.name)?.level||'Technology'}`} className={`tech-node ${selected===index?'is-selected':''} ${!linked?'is-unrelated':''} ${!shown?'is-filtered-out':''}`} style={{'--node-x':`${node.x}%`,'--node-y':`${node.y}%`,'--node-color':node.color}}><span className="tech-node-logo"><TechnologyIcon name={node.name} size={22} color={node.color}/></span><span className="tech-node-label">{node.name}</span></button>; })}
        </div>
        <div className="tech-controls"><button type="button" aria-label="Zoom out" onClick={()=>setZoom((value)=>Math.max(.82,value-.08))}>−</button><button type="button" aria-label="Zoom in" onClick={()=>setZoom((value)=>Math.min(1.24,value+.08))}>+</button><button type="button" onClick={reset}>Reset view</button><button type="button" onClick={()=>setPaused((value)=>!value)} aria-pressed={paused}>{paused?'Resume':'Pause'} motion</button></div>
        <span className="sr-only" aria-live="polite">{paused?'Technology universe paused':reducedMotion?'Decorative motion disabled by preference':!pageVisible?'Technology universe paused in background':visible?'Technology universe active':'Technology universe paused offscreen'}</span>
      </div>
      <aside key={active.name} aria-live="polite" className="tech-details" style={{'--detail-color':active.color}}><div className="tech-detail-logo"><TechnologyIcon name={active.name} size={34} color={active.color}/></div><span className="font-mono-accent text-[10px] uppercase tracking-widest text-zinc-500">{skill?.category||'Technology'} · {skill?.level||'Core'}</span><h4 className="mt-2 font-display text-xl font-extrabold text-zinc-950 dark:text-white">{active.name}</h4><p className="mt-2 min-h-14 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{skill?.highlight||'Technology used across my product work.'}</p><p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500">HOW I USE IT</p><p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{useCases[active.name]}</p><p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500">CONNECTED TECHNOLOGIES</p><div className="mt-2 flex flex-wrap gap-1.5">{active.related.map((name)=><button key={name} type="button" onClick={()=>setSelected(technologies.findIndex((node)=>node.name===name))} className="tech-related tech-related-icon"><TechnologyIcon name={name} size={14} color={technologies.find((item)=>item.name===name)?.color}/><span>{name}</span></button>)}</div><p className="mt-4 text-[10px] font-semibold tracking-widest text-zinc-500">RELATED PROJECTS</p><div className="mt-2 flex flex-wrap gap-2">{projectLinks.map((project)=><button key={project.id} type="button" onClick={()=>goToProject(project.id)} className="tech-related">{project.title} ↗</button>)}</div></aside>
    </div>
  </section></ScrollReveal>;
}
