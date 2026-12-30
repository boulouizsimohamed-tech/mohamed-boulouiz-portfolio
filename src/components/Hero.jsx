import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowUpRight, MapPin, Download } from 'lucide-react';
import { profileData } from '../data/profile';
import { useLanguage } from '../i18n/LanguageContext';
import { trackEvent } from '../utils/analytics';
import ScrollReveal from './ScrollReveal';
import HolographicProfileCard from './HolographicProfileCard';

export default function Hero({ onOpenResume }) {
  const { language, t } = useLanguage();
  const phrases = t.hero.phrases;
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // Reset typewriter gracefully when language changes
  useEffect(() => {
    setPhraseIndex(0);
    setCurrentText('');
    setIsDeleting(false);
  }, [language]);

  useEffect(() => {
    const currentPhrase = phrases[phraseIndex % phrases.length];
    let timeout;

    if (!isDeleting) {
      if (currentText.length < currentPhrase.length) {
        timeout = setTimeout(() => {
          setCurrentText(currentPhrase.slice(0, currentText.length + 1));
        }, 75);
      } else {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, 1800);
      }
    } else if (currentText.length > 0) {
      timeout = setTimeout(() => {
        setCurrentText(currentPhrase.slice(0, currentText.length - 1));
      }, 42);
    } else {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, phraseIndex, phrases]);

  return (
    <section className="relative pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-24 lg:pb-20 min-h-[calc(100vh-4.5rem)] flex items-center overflow-hidden bg-grid-pattern">
      {/* Static lightweight radial glow (no animated blur-3xl repaint) */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[540px] h-[260px] sm:h-[320px] pointer-events-none -z-10 rounded-full opacity-70"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(245,158,11,0.12) 0%, rgba(16,185,129,0.08) 45%, rgba(6,182,212,0.06) 70%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">

          {/* Left Column: Introduction & Pitch */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">

            {/* Status & Location Pill */}
            <ScrollReveal direction="down" delay={80}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-1.5 rounded-full border border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-900/95 shadow-xs mb-4 sm:mb-5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {t.hero.available}
                </span>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
                  <MapPin className="w-3 h-3 text-zinc-400" />
                  {profileData.location}
                </span>
              </div>
            </ScrollReveal>

            {/* Main Headline with Typewriter & Fixed Height Container */}
            <ScrollReveal direction="up" delay={160} className="w-full">
              <div className="min-h-[120px] xs:min-h-[125px] sm:min-h-[135px] md:min-h-[155px] lg:min-h-[165px] flex items-start mb-5 sm:mb-6">
                <h1 className="font-display font-black text-4xl xs:text-[2.65rem] sm:text-5xl md:text-6xl lg:text-[4.25rem] xl:text-7xl tracking-tight text-zinc-950 dark:text-white leading-[1.1] sm:leading-[1.08]">
                  <span>{t.hero.hiIm}</span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-zinc-950 via-zinc-700 to-zinc-500 dark:from-white dark:via-zinc-200 dark:to-zinc-400">
                    {currentText}
                  </span>
                  <span
                    className="inline-block w-[3.5px] h-[0.8em] ml-1.5 bg-amber-500 dark:bg-amber-400 align-baseline animate-blink rounded-xs shadow-[0_0_10px_rgba(245,158,11,0.7)]"
                    aria-hidden="true"
                  />
                </h1>
              </div>
            </ScrollReveal>

            {/* Concise, grounded value proposition */}
            <ScrollReveal direction="up" delay={240}>
              <p className="text-base sm:text-lg md:text-xl text-zinc-600 dark:text-zinc-300 max-w-2xl font-normal leading-relaxed mb-6 sm:mb-8">
                {t.hero.subtitleBefore}
                <strong className="text-zinc-900 dark:text-white font-semibold">{t.hero.subtitleBold1}</strong>
                {t.hero.subtitleMid1}
                <strong className="text-zinc-900 dark:text-white font-semibold">{t.hero.subtitleBold2}</strong>
                {t.hero.subtitleMid2}
                <strong className="text-zinc-900 dark:text-white font-semibold">{t.hero.subtitleBold3}</strong>
                {t.hero.subtitleAfter}
              </p>
            </ScrollReveal>

            {/* Call to Actions */}
            <ScrollReveal direction="up" delay={320} className="w-full sm:w-auto">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8 sm:mb-10 w-full">
                <a
                  href="#projects"
                  onClick={() => trackEvent('cta_view_projects', { source: 'hero' })}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span>{t.hero.viewProjects}</span>
                  <ArrowDown className="w-4 h-4" />
                </a>

                <div className="flex items-center gap-2.5">
                  <a
                    href="#contact"
                    onClick={() => trackEvent('cta_contact', { source: 'hero' })}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full text-sm font-semibold border border-zinc-300 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200 active:scale-[0.98]"
                  >
                    <span>{t.hero.contactMe}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      trackEvent('cta_download_cv', { source: 'hero' });
                      onOpenResume?.();
                    }}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-full text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-all duration-200 border border-zinc-200/80 dark:border-zinc-800/80 sm:border-transparent active:scale-[0.98]"
                  >
                    <Download className="w-4 h-4 text-zinc-500" />
                    <span>{t.hero.summaryCv}</span>
                  </button>
                </div>
              </div>
            </ScrollReveal>

            {/* Quick Metrics Bar */}
            <ScrollReveal direction="up" delay={400} className="w-full">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full pt-6 sm:pt-7 border-t border-zinc-200/80 dark:border-zinc-800/80">
                {t.hero.stats.map((stat, idx) => (
                  <div key={idx} className="flex flex-col p-2.5 sm:p-0 rounded-xl bg-zinc-100/50 dark:bg-zinc-900/30 sm:bg-transparent">
                    <span className="font-display font-extrabold text-2xl sm:text-3xl text-zinc-950 dark:text-white tracking-tight">
                      {stat.value}
                    </span>
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-0.5">
                      {stat.label}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-zinc-400 dark:text-zinc-500">
                      {stat.detail}
                    </span>
                  </div>
                ))}
              </div>
            </ScrollReveal>

          </div>

          {/* Right Column: High-Contrast Portrait */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end lg:pt-1">
            <ScrollReveal direction="left" delay={200} className="w-full flex justify-center lg:justify-end">
              <HolographicProfileCard />
            </ScrollReveal>
          </div>

        </div>
      </div>
    </section>
  );
}
