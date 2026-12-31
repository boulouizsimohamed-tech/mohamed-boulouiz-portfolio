import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';

function getInitialTheme() {
  if (typeof window === 'undefined') return true;

  try {
    const stored = localStorage.getItem('color-scheme') || localStorage.getItem('theme');
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
  } catch {
    // Storage may be unavailable; use the browser preference below.
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
}

function applyTheme(dark) {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="color-scheme"]');

  root.classList.toggle('dark', dark);
  document.body.classList.toggle('dark', dark);
  root.setAttribute('data-theme', dark ? 'dark' : 'light');
  if (meta) meta.content = dark ? 'dark' : 'light';

  try {
    localStorage.setItem('color-scheme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // The selected theme still applies for this session if storage is unavailable.
  }
}

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(getInitialTheme);
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    applyTheme(isDark);
  }, []);

  const toggleTheme = (e) => {
    if (isTransitioningRef.current) return;

    const targetDark = !isDark;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsViewTransition = typeof document.startViewTransition === 'function';
    const root = document.documentElement;

    const commitThemeChange = () => {
      flushSync(() => setIsDark(targetDark));
      applyTheme(targetDark);
    };

    if (reduceMotion || !supportsViewTransition) {
      root.classList.add('theme-fallback-transition');
      commitThemeChange();
      window.setTimeout(() => {
        root.classList.remove('theme-fallback-transition');
      }, 220);
      return;
    }

    // Measure button center in viewport coordinates (works identically at any scrollY).
    const rect = e.currentTarget.getBoundingClientRect();
    const hasVisibleRect = rect.width > 0 && rect.height > 0;
    const x = hasVisibleRect ? rect.left + rect.width / 2 : e.clientX;
    const y = hasVisibleRect ? rect.top + rect.height / 2 : e.clientY;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    // Dark -> Light expands outward on new(root); Light -> Dark collapses inward on old(root)
    const isExpandingToLight = !targetDark;
    const directionClass = isExpandingToLight ? 'theme-transition-expand' : 'theme-transition-collapse';

    isTransitioningRef.current = true;
    root.classList.add('theme-transitioning', directionClass);

    let transition;
    try {
      transition = document.startViewTransition(commitThemeChange);
    } catch {
      root.classList.remove('theme-transitioning', 'theme-transition-expand', 'theme-transition-collapse');
      isTransitioningRef.current = false;
      commitThemeChange();
      return;
    }

    transition.ready
      .then(() => {
        const clipPath = isExpandingToLight
          ? [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
          : [`circle(${endRadius}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`];
        const pseudoElement = isExpandingToLight
          ? '::view-transition-new(root)'
          : '::view-transition-old(root)';

        root.animate(
          { clipPath },
          {
            duration: 750,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
            pseudoElement,
          }
        );
      })
      .catch(() => {
        // The browser may cancel a view transition during navigation.
      });

    transition.finished
      .catch(() => {})
      .finally(() => {
        root.classList.remove('theme-transitioning', 'theme-transition-expand', 'theme-transition-collapse');
        isTransitioningRef.current = false;
      });
  };

  return (
    <button
      type="button"
      data-theme-toggle="true"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200/90 bg-white/95 text-zinc-800 shadow-xs transition-transform duration-200 hover:border-zinc-400 active:scale-90 dark:border-zinc-800/90 dark:bg-zinc-900/95 dark:text-zinc-100 dark:hover:border-zinc-600"
    >
      <Sun
        aria-hidden="true"
        className={`absolute h-4 w-4 text-amber-500 transition-all duration-300 group-hover:rotate-45 dark:text-amber-400 ${isDark ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'}`}
      />
      <Moon
        aria-hidden="true"
        className={`absolute h-4 w-4 text-zinc-800 transition-all duration-300 group-hover:-rotate-12 dark:text-zinc-100 ${isDark ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`}
      />
    </button>
  );
}
