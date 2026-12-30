import React from 'react';
import { Smartphone, Globe, PenTool, Check, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { testimonialsData } from '../data/testimonials';
import { trackEvent } from '../utils/analytics';
import ScrollReveal from './ScrollReveal';

const SERVICE_ICONS = {
  mobile: Smartphone,
  web: Globe,
  design: PenTool,
};

export default function Services() {
  const { t } = useLanguage();

  return (
    <section
      id="services"
      className="py-24 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#070709] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal direction="up" delay={80}>
          <div className="flex flex-col items-start max-w-2xl mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-mono-accent text-zinc-600 dark:text-zinc-400 mb-3">
              <span>{t.services.eyebrow}</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-zinc-950 dark:text-white">
              {t.services.heading}
            </h2>
            <p className="mt-3 text-zinc-600 dark:text-zinc-400 text-base">
              {t.services.subtitle}
            </p>
          </div>
        </ScrollReveal>

        {/* Service Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14">
          {t.services.items.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.id] || Globe;
            return (
              <ScrollReveal key={service.id} direction="up" delay={idx * 90} className="h-full">
                <article className="h-full rounded-3xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/40 p-6 sm:p-7 flex flex-col justify-between hover:border-zinc-400 dark:hover:border-zinc-600 transition-all duration-200 shadow-xs hover:shadow-xl">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="p-3 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono-accent bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        {service.badge}
                      </span>
                    </div>

                    <h3 className="font-display font-extrabold text-xl text-zinc-950 dark:text-white mb-2">
                      {service.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                      {service.description}
                    </p>

                    <div className="text-[11px] font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                      {t.services.includedTitle}
                    </div>
                    <ul className="space-y-2.5 mb-6">
                      {service.included.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-mono-accent text-zinc-400 dark:text-zinc-500">
                      {t.services.pricingLabel}: Custom quote
                    </span>
                    <a
                      href="#contact"
                      onClick={() => trackEvent('cta_contact', { source: `service_${service.id}` })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 dark:text-white hover:underline underline-offset-4 shrink-0"
                    >
                      <span>{t.services.discussCta}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Delivery Process */}
        <ScrollReveal direction="up" delay={180}>
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 sm:p-8">
            <h3 className="text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-6">
              {t.services.processTitle}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {t.services.processSteps.map((phase, idx) => (
                <div key={phase.step} className="relative flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-accent font-bold text-amber-600 dark:text-amber-400">
                      {phase.step}
                    </span>
                    <span className="font-display font-bold text-base text-zinc-950 dark:text-white">
                      {phase.label}
                    </span>
                    {idx < t.services.processSteps.length - 1 && (
                      <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-zinc-300 dark:text-zinc-700 ml-auto" />
                    )}
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {phase.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Empty, hidden-until-filled Testimonials block (TODO: populate src/data/testimonials.js) */}
        {testimonialsData.length > 0 && (
          <div className="mt-14">
            <h3 className="font-display font-bold text-2xl text-zinc-950 dark:text-white mb-6">
              {t.services.testimonialsHeading}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {testimonialsData.map((item) => (
                <blockquote
                  key={item.id}
                  className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-6 flex flex-col justify-between"
                >
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    "{item.quote}"
                  </p>
                  <footer className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                      {item.name}
                    </div>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400">
                      {item.role}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
