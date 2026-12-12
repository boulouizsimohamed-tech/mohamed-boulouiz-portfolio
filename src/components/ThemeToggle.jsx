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

    const commitThemeChange = () => {
      flushSync(() => setIsDark(targetDark));
      applyTheme(targetDark);
    };

    if (reduceMotion || !supportsViewTransition) {
      commitThemeChange();
      return;
    }

    // Measure the tapped button synchronously, before React releases currentTarget.
    const rect = e.currentTarget.getBoundingClientRect();
    const rootRect = document.getElementById('root')?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const hasVisibleRect = rect.width > 0 && rect.height > 0;
    // Both rectangles share viewport coordinates; subtract to get shell-local pixels.
    const x = (hasVisibleRect ? rect.left + rect.width / 2 : e.clientX) - rootRect.left;
    const y = (hasVisibleRect ? rect.top + rect.height / 2 : e.clientY) - rootRect.top;
    // Cover the visible viewport in shell coordinates, including when scrolled.
    const viewportLeft = -rootRect.left;
    const viewportTop = -rootRect.top;
    const endRadius = Math.hypot(
      Math.max(Math.abs(x - viewportLeft), Math.abs(viewportLeft + window.innerWidth - x)),
      Math.max(Math.abs(y - viewportTop), Math.abs(viewportTop + window.innerHeight - y))
    );
    const root = document.documentElement;
    const directionClass = targetDark ? 'to-dark' : 'to-light';

    isTransitioningRef.current = true;
    root.classList.add('theme-transitioning', directionClass);

    let transition;
    try {
      transition = document.startViewTransition(commitThemeChange);
    } catch {
      root.classList.remove('theme-transitioning', 'to-dark', 'to-light');
      isTransitioningRef.current = false;
      commitThemeChange();
      return;
    }

    transition.ready
      .then(() => {
        const clipPath = targetDark
          ? [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`]
          : [`circle(${endRadius}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`];
        const pseudoElement = targetDark
          ? '::view-transition-new(theme-shell)'
          : '::view-transition-old(theme-shell)';

        root.animate(
          { clipPath },
          {
            duration: 850,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'forwards',
            pseudoElement
          }
        );
      })
      .catch(() => {
        // The browser may cancel a view transition during navigation.
      });

    transition.finished
      .catch(() => {})
      .finally(() => {
        root.classList.remove('theme-transitioning', 'to-dark', 'to-light');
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
      className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200/90 bg-white/90 text-zinc-800 shadow-xs backdrop-blur-md transition-all duration-200 hover:border-zinc-400 active:scale-90 dark:border-zinc-800/90 dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-zinc-600"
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
