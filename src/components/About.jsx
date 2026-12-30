import React from 'react';
import { GraduationCap, MapPin, CheckCircle, Smartphone, Layers, Sparkles, FileText } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { trackEvent } from '../utils/analytics';
import ScrollReveal from './ScrollReveal';

const PILLAR_STYLES = [
  { icon: Smartphone, accent: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
  { icon: Layers, accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
  { icon: Sparkles, accent: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
];

export default function About({ onOpenResume }) {
  const { t } = useLanguage();

  return (
    <section id="about" className="py-24 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#070709] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <ScrollReveal direction="up" delay={100}>
          <div className="flex flex-col items-start max-w-2xl mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs font-mono-accent text-zinc-600 dark:text-zinc-400 mb-3">
              <span>{t.about.eyebrow}</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-zinc-950 dark:text-white">
              {t.about.heading}
            </h2>
          </div>
        </ScrollReveal>

        {/* 2-Column Grid: Narrative & Credentials */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Narrative */}
          <div className="lg:col-span-7 space-y-6 text-zinc-600 dark:text-zinc-300 leading-relaxed text-base sm:text-lg">
            <ScrollReveal direction="up" delay={180}>
              <p>
                {t.about.p1Before}
                <strong className="text-zinc-900 dark:text-white font-semibold">{t.about.p1Name}</strong>
                {t.about.p1Mid}
                <strong className="text-zinc-900 dark:text-white font-semibold">{t.about.p1School}</strong>
                {t.about.p1After}
              </p>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={260}>
              <p>{t.about.p2}</p>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={340}>
              <p>{t.about.p3}</p>
            </ScrollReveal>

            {/* Quick points */}
            <ScrollReveal direction="up" delay={420}>
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {t.about.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-sm text-zinc-800 dark:text-zinc-200">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={500}>
              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('cta_download_cv', { source: 'about' });
                    onOpenResume?.();
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-sm font-semibold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shadow-xs"
                >
                  <FileText className="w-4 h-4" />
                  <span>{t.about.viewCv}</span>
                </button>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Education Card & Pillars */}
          <div className="lg:col-span-5 space-y-6">

            {/* OFPPT Education Card */}
            <ScrollReveal direction="left" delay={220}>
              <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 backdrop-blur-md relative overflow-hidden premium-card">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shrink-0">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold mb-1">
                      {t.about.eduBadge}
                    </div>
                    <h3 className="font-display font-bold text-lg text-zinc-950 dark:text-white">
                      {t.about.eduTitle}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {t.about.eduLocation}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 space-y-2">
                  <p>{t.about.eduDesc}</p>
                </div>
              </div>
            </ScrollReveal>

            {/* Core Capability Pillars */}
            <div className="space-y-4">
              {t.about.pillars.map((pillar, i) => {
                const { icon: Icon, accent } = PILLAR_STYLES[i] || PILLAR_STYLES[0];
                return (
                  <ScrollReveal key={i} direction="up" delay={280 + i * 100}>
                    <div className="p-5 rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/30 hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors premium-card">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded-lg border ${accent}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <h4 className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                          {pillar.title}
                        </h4>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pl-9">
                        {pillar.description}
                      </p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
