import React, { useEffect, useState, useRef } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('color-scheme') || localStorage.getItem('theme');
      if (stored === 'dark') return true;
      if (stored === 'light') return false;
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return false;
      }
      return true;
    }
    return true;
  });

  const transitionOverlayRef = useRef(null);
  const transitionAnimationRef = useRef(null);

  const applyTheme = (dark) => {
    const root = document.documentElement;
    const body = document.body;
    const meta = document.querySelector('meta[name="color-scheme"]');

    if (dark) {
      root.classList.add('dark');
      body.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      if (meta) meta.content = 'dark';
      try {
        localStorage.setItem('color-scheme', 'dark');
        localStorage.setItem('theme', 'dark');
      } catch (e) {}
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      if (meta) meta.content = 'light';
      try {
        localStorage.setItem('color-scheme', 'light');
        localStorage.setItem('theme', 'light');
      } catch (e) {}
    }
  };

  useEffect(() => {
    applyTheme(isDark);
    const overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '9999',
      pointerEvents: 'none',
      opacity: '0',
      willChange: 'opacity'
    });
    document.body.appendChild(overlay);
    transitionOverlayRef.current = overlay;

    return () => {
      transitionAnimationRef.current?.cancel();
      overlay.remove();
      transitionOverlayRef.current = null;
    };
  }, []);

  const toggleTheme = () => {
    const targetDark = !isDark;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const overlay = transitionOverlayRef.current;

    if (!reduceMotion && overlay?.animate) {
      // Cancel and restart without forcing a synchronous page reflow.
      transitionAnimationRef.current?.cancel();
      overlay.style.backgroundColor = isDark ? '#070709' : '#fafafa';
      overlay.style.opacity = '1';
      const animation = overlay.animate(
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 240, easing: 'ease-out', fill: 'forwards' }
      );
      transitionAnimationRef.current = animation;
      animation.onfinish = () => {
        overlay.style.opacity = '0';
        transitionAnimationRef.current = null;
        animation.cancel();
      };
    }

    applyTheme(targetDark);
    setIsDark(targetDark);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="group relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-zinc-200/90 dark:border-zinc-800/90 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md shadow-xs hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-800 dark:text-zinc-100 transition-all duration-200 active:scale-90 cursor-pointer select-none"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-400 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110" />
      ) : (
        <Moon className="w-4 h-4 text-zinc-800 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
      )}
    </button>
  );
}
