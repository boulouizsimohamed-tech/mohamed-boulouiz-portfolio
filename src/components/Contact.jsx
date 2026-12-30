import React, { useState } from 'react';
import { 
  Mail, MapPin, Send, Check, Copy, Loader2,
  Clock, ArrowUpRight, Phone, AlertCircle
} from 'lucide-react';
import { 
  GithubIcon, LinkedinIcon, WhatsAppIcon, InstagramIcon, 
  XIcon, TelegramIcon, FacebookIcon, PaypalIcon 
} from './Icons';
import { profileData } from '../data/profile';
import { useLanguage } from '../i18n/LanguageContext';
import { trackEvent } from '../utils/analytics';
import ScrollReveal from './ScrollReveal';

export default function Contact() {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [honeypot, setHoneypot] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showFallback, setShowFallback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmitTime, setLastSubmitTime] = useState(0);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profileData.socials.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(profileData.socials.phoneRaw);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  // Input sanitizer for client-side hygiene (server validates & sanitizes independently)
  const sanitizeInput = (str, maxLength = 1000) => {
    if (!str) return '';
    return str
      .trim()
      .replace(/[<>]/g, '')
      .slice(0, maxLength);
  };

  const buildFallbackMessage = () => {
    const parts = [];
    if (formData.name.trim()) parts.push(`Name: ${formData.name.trim()}`);
    if (formData.email.trim()) parts.push(`Email: ${formData.email.trim()}`);
    if (formData.subject.trim()) parts.push(`Subject: ${formData.subject.trim()}`);
    if (formData.message.trim()) parts.push(`\n${formData.message.trim()}`);
    return parts.join('\n') || 'Hello Mohamed, I would like to discuss a project.';
  };

  const mailtoFallbackHref = `mailto:${profileData.socials.email}?subject=${encodeURIComponent(
    formData.subject.trim() || 'Portfolio Inquiry'
  )}&body=${encodeURIComponent(buildFallbackMessage())}`;

  const whatsappFallbackHref = `${profileData.socials.whatsapp}?text=${encodeURIComponent(
    buildFallbackMessage()
  )}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitted(false);
    setShowFallback(false);

    // Honeypot spam bot check
    if (honeypot) {
      return;
    }

    // Client-side cooldown (15s between submissions)
    const now = Date.now();
    if (now - lastSubmitTime < 15000) {
      setErrorMessage(t.contact.cooldownError);
      return;
    }

    const cleanName = sanitizeInput(formData.name, 100);
    const cleanEmail = sanitizeInput(formData.email, 160);
    const cleanSubject = sanitizeInput(formData.subject, 150);
    const cleanMessage = sanitizeInput(formData.message, 3000);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMessage(t.contact.requiredError);
      return;
    }

    if (!emailRegex.test(cleanEmail)) {
      setErrorMessage(t.contact.emailError);
      return;
    }

    if (cleanMessage.length < 10) {
      setErrorMessage(t.contact.messageLengthError);
      return;
    }

    setIsSubmitting(true);
    setLastSubmitTime(now);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          _website_url: honeypot,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data?.ok) {
        setErrorMessage(data?.error || t.contact.genericError);
        setShowFallback(true);
        trackEvent('contact_submit_error', { status: response.status, code: data?.code || 'unknown' });
        return;
      }

      setSubmitted(true);
      setShowFallback(false);
      setFormData({ name: '', email: '', subject: '', message: '' });
      trackEvent('contact_submit_success');
    } catch {
      setErrorMessage(t.contact.genericError);
      setShowFallback(true);
      trackEvent('contact_submit_error', { code: 'network' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#070709] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <ScrollReveal direction="up" delay={100}>
          <div className="flex flex-col items-start max-w-2xl mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs font-mono-accent text-zinc-600 dark:text-zinc-400 mb-3">
              <span>{t.contact.eyebrow}</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl md:text-5xl tracking-tight text-zinc-950 dark:text-white">
              {t.contact.heading}
            </h2>
            <p className="mt-3 text-zinc-600 dark:text-zinc-400 text-base">
              {t.contact.subtitle}
            </p>
          </div>
        </ScrollReveal>

        {/* 2-Column Grid: Contact Information & Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Direct Links & Status */}
          <div className="lg:col-span-5 space-y-6">
            <ScrollReveal direction="right" delay={150}>
            {/* Quick 1-Click Copy Email Card */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 mb-6">
              <span className="text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {t.contact.directEmail}
              </span>
              <div className="mt-2 flex items-center justify-between gap-2">
                <a
                  href={`mailto:${profileData.socials.email}`}
                  onClick={() => trackEvent('cta_contact_email')}
                  className="font-display font-bold text-base sm:text-lg text-zinc-950 dark:text-white hover:underline truncate"
                >
                  {profileData.socials.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition-all shadow-xs shrink-0"
                  title={t.contact.copyEmailTitle}
                  aria-label={t.contact.copyEmailTitle}
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {copiedEmail && (
                <p className="text-xs text-emerald-500 font-mono-accent mt-2 flex items-center gap-1">
                  ✓ {t.contact.copiedEmail}
                </p>
              )}
            </div>

            {/* Direct Phone & WhatsApp Card */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 mb-6">
              <span className="text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {t.contact.phoneWhatsapp}
              </span>
              <div className="mt-2 flex items-center justify-between gap-2">
                <a
                  href={`tel:${profileData.socials.phoneRaw}`}
                  className="font-display font-bold text-base sm:text-lg text-zinc-950 dark:text-white hover:underline truncate flex items-center gap-2"
                >
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>{profileData.socials.phone}</span>
                </a>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={profileData.socials.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('cta_whatsapp', { source: 'contact_card' })}
                    className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-zinc-700 transition-all shadow-xs"
                    title={t.contact.openWhatsapp}
                    aria-label={t.contact.openWhatsapp}
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="p-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white transition-all shadow-xs"
                    title={t.contact.copyPhoneTitle}
                    aria-label={t.contact.copyPhoneTitle}
                  >
                    {copiedPhone ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {copiedPhone && (
                <p className="text-xs text-emerald-500 font-mono-accent mt-2 flex items-center gap-1">
                  ✓ {t.contact.copiedPhone}
                </p>
              )}
            </div>

            {/* Location & Timezone Card */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-mono-accent text-zinc-500 dark:text-zinc-400">{t.contact.locationLabel}</div>
                  <div className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                    {t.contact.locationValue}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-mono-accent text-zinc-500 dark:text-zinc-400">{t.contact.timezoneLabel}</div>
                  <div className="font-display font-bold text-sm text-zinc-950 dark:text-white">
                    {t.contact.timezoneValue}
                  </div>
                </div>
              </div>
            </div>

            {/* Social Channels Cluster */}
            <div className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/40 space-y-3">
              <span className="text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {t.contact.socialsLabel}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {[
                  { label: 'GitHub', href: profileData.socials.github, Icon: GithubIcon, iconColor: 'text-zinc-900 dark:text-white' },
                  { label: 'LinkedIn', href: profileData.socials.linkedin, Icon: LinkedinIcon, iconColor: 'text-blue-500' },
                  { label: 'WhatsApp', href: profileData.socials.whatsapp, Icon: WhatsAppIcon, iconColor: 'text-emerald-500' },
                  { label: 'Telegram', href: profileData.socials.telegram, Icon: TelegramIcon, iconColor: 'text-sky-500' },
                  { label: 'Instagram', href: profileData.socials.instagram, Icon: InstagramIcon, iconColor: 'text-pink-500' },
                  { label: 'X (Twitter)', href: profileData.socials.x, Icon: XIcon, iconColor: 'text-zinc-900 dark:text-white' },
                  { label: 'Facebook', href: profileData.socials.facebook, Icon: FacebookIcon, iconColor: 'text-blue-600' },
                  { label: 'PayPal Support', href: profileData.socials.paypal, Icon: PaypalIcon, iconColor: 'text-indigo-500' },
                ].map(({ label, href, Icon, iconColor }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (label === 'WhatsApp') trackEvent('cta_whatsapp', { source: 'socials_grid' });
                    }}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                      <span className="text-xs font-semibold truncate">{label}</span>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
            </ScrollReveal>

          </div>

          {/* Right Column: Clean Contact Form */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="left" delay={200}>
            <div className="p-6 sm:p-10 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 backdrop-blur-md shadow-2xl premium-card">
              <h3 className="font-display font-extrabold text-2xl text-zinc-950 dark:text-white mb-2">
                {t.contact.formTitle}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-8">
                {t.contact.formSubtitle}
              </p>

              {submitted && (
                <div role="status" className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-xs font-mono-accent flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{t.contact.success}</span>
                </div>
              )}

              {errorMessage && (
                <div role="alert" className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-400 text-xs space-y-3">
                  <div className="flex items-start gap-2 font-mono-accent">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                  {showFallback && (
                    <div className="pt-2 border-t border-red-500/20 space-y-2">
                      <p className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                        {t.contact.fallbackTitle}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={mailtoFallbackHref}
                          onClick={() => trackEvent('cta_contact_fallback_email')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 transition-opacity"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>{t.contact.fallbackEmailBtn}</span>
                        </a>
                        <a
                          href={whatsappFallbackHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackEvent('cta_whatsapp', { source: 'contact_fallback' })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                        >
                          <WhatsAppIcon className="w-3.5 h-3.5" />
                          <span>{t.contact.fallbackWhatsappBtn}</span>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Anti-spam Honeypot Field */}
                <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                  <label htmlFor="website-url">Do not fill this</label>
                  <input
                    id="website-url"
                    type="text"
                    name="_website_url"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                      {t.contact.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={t.contact.namePlaceholder}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white transition-all"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                      {t.contact.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={160}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder={t.contact.emailPlaceholder}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                    {t.contact.subjectLabel}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    maxLength={150}
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder={t.contact.subjectPlaceholder}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono-accent uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={3000}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={t.contact.messagePlaceholder}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-zinc-950 dark:focus:ring-white transition-all resize-none"
                  />
                </div>

                <div className="pt-2 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-zinc-400">
                    {t.contact.requiredNote}
                  </span>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-100 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{t.contact.sending}</span>
                      </>
                    ) : (
                      <>
                        <span>{t.contact.send}</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
            </ScrollReveal>
          </div>

        </div>

      </div>
    </section>
  );
}
