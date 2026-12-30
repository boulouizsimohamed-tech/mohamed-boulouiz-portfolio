import React, { useEffect, useRef } from 'react';
import { MapPin, Smartphone, Terminal, Palette } from 'lucide-react';

const chips = [
  { label: 'Flutter', icon: Smartphone, className: '-top-3 -left-3 sm:-left-5', tone: 'amber' },
  { label: 'FastAPI', icon: Terminal, className: '-bottom-3 -left-3 sm:-left-5', tone: 'emerald' },
  { label: 'React · UI/UX', icon: Palette, className: 'top-1/2 -right-3 sm:-right-5 -translate-y-1/2', tone: 'cyan' },
];

export default function HolographicProfileCard() {
  const cardRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const trackPointer = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const clientX = event.clientX;
    const clientY = event.clientY;
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const bounds = cardRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const x = (clientX - bounds.left) / bounds.width;
      const y = (clientY - bounds.top) / bounds.height;
      cardRef.current.style.setProperty('--pointer-x', `${x * 100}%`);
      cardRef.current.style.setProperty('--pointer-y', `${y * 100}%`);
      cardRef.current.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
      cardRef.current.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`);
    });
  };

  const resetPointer = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--tilt-x', '0deg');
    cardRef.current.style.setProperty('--tilt-y', '0deg');
    cardRef.current.style.setProperty('--pointer-x', '50%');
    cardRef.current.style.setProperty('--pointer-y', '40%');
  };

  return (
    <div className="profile-card-scene relative w-full max-w-[340px] sm:max-w-[390px] lg:max-w-[420px]">
      <div className="profile-card-edge absolute -inset-px rounded-[1.55rem]" aria-hidden="true" />
      <article
        ref={cardRef}
        onPointerMove={trackPointer}
        onPointerLeave={resetPointer}
        onPointerCancel={resetPointer}
        className="profile-card group relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-100 shadow-2xl dark:border-zinc-700/70 dark:bg-zinc-900"
        aria-label="Profile card for Mohamed Boulouiz"
      >
        <div className="profile-card-spotlight" aria-hidden="true" />
        <div className="profile-card-sheen" aria-hidden="true" />
        <img
          src="/avatar.jpg"
          alt="Mohamed Boulouiz"
          className="profile-card-portrait aspect-[3/4] h-auto w-full object-cover object-top grayscale transition-[filter,transform] duration-700 group-hover:scale-[1.025] group-hover:grayscale-0"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-5 pb-5 pt-24 text-white sm:px-6 sm:pb-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/65 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Available for Projects
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-zinc-200">
              <MapPin className="h-3 w-3" /> Taza, Morocco
            </span>
          </div>
          <h2 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">Mohamed Boulouiz</h2>
          <p className="mt-1 text-xs font-medium text-zinc-100 sm:text-sm">Full-Stack & Flutter Developer</p>
          <p className="mt-0.5 text-[11px] text-zinc-300">Digital Product Designer</p>
          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Core skills">
            {['Flutter', 'FastAPI', 'React', 'UI/UX', 'MySQL'].map((skill) => (
              <span key={skill} className="rounded-full border border-white/15 bg-white/12 px-2.5 py-1 text-[9px] font-medium text-zinc-100">{skill}</span>
            ))}
          </div>
        </div>
      </article>
      {chips.map(({ label, icon: Icon, className, tone }) => (
        <div key={label} className={`profile-card-chip absolute z-10 flex items-center gap-2 rounded-xl border border-zinc-200 bg-white/95 px-3 py-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900/95 ${className}`}>
          <span className={`rounded-lg p-1.5 ${tone === 'amber' ? 'bg-amber-500/10 text-amber-500' : tone === 'emerald' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-cyan-500/10 text-cyan-500'}`}><Icon className="h-3.5 w-3.5" /></span>
          <span className="text-[10px] font-bold text-zinc-800 dark:text-zinc-100">{label}</span>
        </div>
      ))}
    </div>
  );
}
