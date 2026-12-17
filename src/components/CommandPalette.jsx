import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine, AudioLines, ChevronRight, Code, Command, Download,
  FileText, FolderGit2, Mail, MoveRight, Palette, Search, Smartphone, Sparkles,
  SunMoon, User, X,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, WhatsAppIcon } from './Icons';
import { projectsData } from '../data/projects';
import { getSkillAnchorId, skillCategories } from '../data/skills';
import { profileData } from '../data/profile';
import './command-palette.css';

const CORE_TECHNOLOGIES = ['Flutter', 'Dart', 'Python', 'FastAPI', 'Laravel', 'MySQL', 'React', 'Next.js', 'UI/UX Design'];

const normalize = (value = '') => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function createCommandIndex({ onOpenResume, onProjectDetails, onOpenShowcase, onSelectTechnology, onSelectSkill }) {
  const commands = [
    { id: 'nav-home', title: 'Home', category: 'Navigation', description: 'Return to the top of the portfolio.', keywords: 'hero start beginning', icon: User, suggested: true, run: () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) },
    { id: 'nav-about', title: 'About Me', category: 'Navigation', description: 'Learn more about Mohamed and his approach.', keywords: 'profile about biography', icon: User, suggested: true, run: () => scrollToSection('about') },
    { id: 'nav-universe', title: 'Technology Universe', category: 'Navigation', description: 'Explore the interactive technology constellation.', keywords: 'skills technology constellation stack', icon: Sparkles, suggested: true, run: () => scrollToSection('technology-universe') },
    { id: 'nav-matrix', title: 'Technical Matrix', category: 'Navigation', description: 'Browse the complete technical skills breakdown.', keywords: 'skills frameworks tooling matrix', icon: Code, run: () => scrollToSection('technical-matrix') },
    { id: 'nav-projects', title: 'Featured Projects', category: 'Navigation', description: 'Explore project details, architectures, and demos.', keywords: 'work portfolio projects', icon: FolderGit2, suggested: true, run: () => scrollToSection('projects') },
    { id: 'nav-apps', title: 'Interactive App Showcase', category: 'Navigation', description: 'Open the BO Music and BO Downloader demos.', keywords: 'demo phone music downloader', icon: Smartphone, suggested: true, run: () => scrollToSection('bo-music-experience') },
    { id: 'nav-github-dashboard', title: 'GitHub Dashboard', category: 'Navigation', description: 'Explore public GitHub activity, repositories, and language data.', keywords: 'github developer command center open source stars contributions', icon: GithubIcon, suggested: true, run: () => scrollToSection('github-dashboard') },
    { id: 'nav-contact', title: 'Contact', category: 'Navigation', description: 'Go to contact information and the message form.', keywords: 'email whatsapp message', icon: Mail, suggested: true, run: () => scrollToSection('contact') },
  ];

  commands.push({ id: 'github-explore-repositories', title: 'Explore public repositories', category: 'GitHub Dashboard', description: 'Browse, sort, and filter public GitHub repositories.', keywords: 'github repos code languages stars forks', icon: FolderGit2, suggested: true, run: () => scrollToSection('github-repositories') });

  for (const project of projectsData) {
    const projectSearch = [project.title, project.subtitle, project.tagline, project.summary, project.tags.join(' '), project.architecture?.overview, ...(project.architecture?.layers || []), ...(project.features || []).flatMap((feature) => [feature.title, feature.desc])].filter(Boolean).join(' ');
    const openDetails = () => onProjectDetails(project.id);
    commands.push({ id: `project-${project.id}`, title: project.title, category: 'Projects', description: project.tagline, keywords: projectSearch, icon: FolderGit2, suggested: true, run: openDetails });
    commands.push({ id: `architecture-${project.id}`, title: `View architecture · ${project.title}`, category: 'Projects', description: project.architecture?.overview || 'Open project details and technical design.', keywords: `${projectSearch} architecture system design layers`, icon: Code, run: openDetails });

    if (project.demoType === 'audio-player') {
      commands.push({ id: 'demo-bo-music', title: 'Open BO Music interactive demo', category: 'Projects', description: 'Open BO Music in the shared interactive app showcase.', keywords: `${projectSearch} audio player demo`, icon: AudioLines, suggested: true, run: () => onOpenShowcase('music') });
    }
    if (project.demoType === 'downloader') {
      commands.push({ id: 'demo-bo-downloader', title: 'Open BO Downloader interactive demo', category: 'Projects', description: 'Open BO Downloader in the shared interactive app showcase.', keywords: `${projectSearch} download demo`, icon: ArrowDownToLine, suggested: true, run: () => onOpenShowcase('downloader') });
    }
    if (project.downloadUrl) {
      commands.push({ id: `download-${project.id}`, title: `Download APK · ${project.title}`, category: 'Projects', description: 'Open the existing project release page.', keywords: `${project.title} release apk download`, icon: Download, runImmediately: () => window.open(project.downloadUrl, '_blank', 'noopener,noreferrer') });
    }
  }

  const allSkills = skillCategories.flatMap((category) => category.skills.map((skill) => ({ ...skill, categoryId: category.id, categoryTitle: category.title })));
  for (const name of CORE_TECHNOLOGIES) {
    const skill = allSkills.find((item) => item.name === name);
    const relatedProjects = projectsData.filter((project) => project.tags.some((tag) => normalize(tag) === normalize(name))).map((project) => project.title);
    commands.push({
      id: `technology-${normalize(name).replace(/[^a-z0-9]+/g, '-')}`,
      title: name,
      category: 'Technologies',
      description: skill?.highlight || 'User journeys, visual systems, and digital product design.',
      keywords: [skill?.level, skill?.categoryTitle, name, ...relatedProjects].filter(Boolean).join(' '),
      icon: Palette,
      run: () => onSelectTechnology(name),
    });
  }
  for (const skill of allSkills) {
    if (CORE_TECHNOLOGIES.includes(skill.name)) continue;
    const relatedProjects = projectsData.filter((project) => project.tags.some((tag) => normalize(tag) === normalize(skill.name))).map((project) => project.title);
    commands.push({
      id: `skill-${getSkillAnchorId(skill.name)}`,
      title: skill.name,
      category: 'Technical Matrix',
      description: `${skill.level} · ${skill.highlight}`,
      keywords: [skill.categoryTitle, skill.level, skill.highlight, ...relatedProjects].join(' '),
      icon: Code,
      run: () => onSelectSkill(skill.name),
    });
  }

  commands.push(
    { id: 'quick-github', title: 'Open GitHub profile', category: 'Quick Actions', description: 'Visit Mohamed’s GitHub profile.', keywords: 'source code repositories social', icon: GithubIcon, suggested: true, runImmediately: () => window.open(profileData.socials.github, '_blank', 'noopener,noreferrer') },
    { id: 'quick-linkedin', title: 'Open LinkedIn profile', category: 'Quick Actions', description: 'Visit Mohamed’s LinkedIn profile.', keywords: 'professional network social', icon: LinkedinIcon, runImmediately: () => window.open(profileData.socials.linkedin, '_blank', 'noopener,noreferrer') },
    { id: 'quick-cv-summary', title: 'View CV Summary', category: 'Quick Actions', description: 'Open the portfolio’s CV summary and preview.', keywords: 'resume curriculum vitae pdf', icon: FileText, suggested: true, run: onOpenResume },
    { id: 'quick-cv-download', title: 'Download CV PDF', category: 'Quick Actions', description: 'Download Mohamed Boulouiz’s PDF CV.', keywords: 'resume curriculum vitae file', icon: Download, runImmediately: () => downloadFile('/Mohamed_Boulouiz_CV.pdf', 'Mohamed_Boulouiz_CV.pdf') },
    { id: 'quick-copy-email', title: 'Copy email address', category: 'Quick Actions', description: profileData.socials.email, keywords: 'clipboard email contact copy', icon: Mail, suggested: true, runImmediately: () => copyEmail() },
    { id: 'quick-whatsapp', title: 'Contact via WhatsApp', category: 'Quick Actions', description: 'Open the existing WhatsApp contact link.', keywords: profileData.socials.phone, icon: WhatsAppIcon, runImmediately: () => window.open(profileData.socials.whatsapp, '_blank', 'noopener,noreferrer') },
    { id: 'quick-theme', title: 'Toggle dark/light theme', category: 'Quick Actions', description: 'Switch the portfolio color theme.', keywords: 'appearance color scheme dark light', icon: SunMoon, runImmediately: () => document.querySelector('[data-theme-toggle="true"]')?.click() },
    { id: 'quick-top', title: 'Scroll to top', category: 'Quick Actions', description: 'Return to the beginning of the page.', keywords: 'home up start', icon: MoveRight, runImmediately: () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) },
  );
  return commands;
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const navHeight = document.querySelector('header.fixed')?.getBoundingClientRect().height || 0;
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  window.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + window.scrollY - navHeight - 16), behavior });
}

function downloadFile(href, filename) {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function copyEmail() {
  const email = profileData.socials.email;
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(email);
    return email;
  }
  const field = document.createElement('textarea');
  field.value = email;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand('copy');
  field.remove();
  if (!copied) throw new Error('Clipboard copy failed');
  return email;
}

function scoreCommand(command, query) {
  const needle = normalize(query.trim());
  if (!needle) return command.suggested ? 1 : 0;
  const title = normalize(command.title);
  const category = normalize(command.category);
  const description = normalize(command.description);
  const keywords = normalize(command.keywords);
  if (title === needle) return 1000;
  if (title.startsWith(needle)) return 800;
  if (title.includes(needle)) return 650;
  if (keywords.startsWith(needle)) return 550;
  if (keywords.includes(needle)) return 420;
  if (category.includes(needle)) return 250;
  if (description.includes(needle)) return 180;
  const tokens = needle.split(/\s+/).filter(Boolean);
  const haystack = `${title} ${category} ${description} ${keywords}`;
  return tokens.length > 1 && tokens.every((token) => haystack.includes(token)) ? 120 : 0;
}

function HighlightMatch({ text, query }) {
  const value = query.trim();
  if (!value) return text;
  const start = text.toLowerCase().indexOf(value.toLowerCase());
  if (start < 0) return text;
  return <>{text.slice(0, start)}<mark>{text.slice(start, start + value.length)}</mark>{text.slice(start + value.length)}</>;
}

export default function CommandPalette({ onOpenResume, onProjectDetails, onOpenShowcase, onSelectTechnology, onSelectSkill }) {
  const [phase, setPhase] = useState('closed');
  const isOpen = phase === 'open';
  const isClosing = phase === 'closing';
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [shortcut, setShortcut] = useState('Ctrl K');
  const [toast, setToast] = useState('');
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const optionRefs = useRef([]);
  const openerRef = useRef(null);
  const paletteActionsRef = useRef(null);
  const closeTimer = useRef(null);
  const toastTimer = useRef(null);

  const commands = useMemo(() => createCommandIndex({ onOpenResume, onProjectDetails, onOpenShowcase, onSelectTechnology, onSelectSkill }), [onOpenResume, onProjectDetails, onOpenShowcase, onSelectTechnology, onSelectSkill]);
  const results = useMemo(() => commands
    .map((command) => ({ command, score: scoreCommand(command, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.command.title.localeCompare(b.command.title))
    .map((item) => item.command), [commands, query]);

  const groups = useMemo(() => {
    const order = ['Navigation', 'Projects', 'Technologies', 'Technical Matrix', 'GitHub Dashboard', 'Quick Actions'];
    return order.map((category) => ({ category, items: results.map((command, index) => ({ command, index })).filter(({ command }) => command.category === category) })).filter((group) => group.items.length);
  }, [results]);

  useEffect(() => {
    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    setShortcut(/mac|iphone|ipad/i.test(platform) ? '⌘ K' : 'Ctrl K');
  }, []);

  const openPalette = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    if (phase === 'closed') openerRef.current = document.activeElement;
    setQuery('');
    setSelectedIndex(0);
    setPhase('open');
  };

  const finishClose = (afterClose) => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    closeTimer.current = null;
    setPhase('closed');
    setQuery('');
    setSelectedIndex(0);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener?.isConnected) requestAnimationFrame(() => opener.focus());
    afterClose?.();
  };

  const closeAnimated = (afterClose) => {
    if (phase !== 'open') return;
    window.clearTimeout(closeTimer.current);
    setPhase('closing');
    closeTimer.current = window.setTimeout(() => finishClose(afterClose), 150);
  };

  const togglePalette = () => {
    if (phase === 'closed') {
      openPalette();
    } else if (phase === 'closing') {
      openPalette();
    } else {
      closeAnimated();
    }
  };

  paletteActionsRef.current = { openPalette, togglePalette };

  useEffect(() => {
    const handleOpenRequest = () => paletteActionsRef.current?.openPalette();
    const handleShortcut = (event) => {
      if (event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
      event.preventDefault();
      paletteActionsRef.current?.togglePalette();
    };
    window.addEventListener('open-command-palette', handleOpenRequest);
    window.addEventListener('keydown', handleShortcut);
    return () => {
      window.removeEventListener('open-command-palette', handleOpenRequest);
      window.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return undefined;
    if (!dialog.open) dialog.showModal();
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
    optionRefs.current = [];
  }, [query, results.length]);

  useEffect(() => {
    optionRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex, results]);

  useEffect(() => () => {
    window.clearTimeout(closeTimer.current);
    window.clearTimeout(toastTimer.current);
    if (dialogRef.current?.open) dialogRef.current.close();
  }, []);

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2200);
  };

  const execute = (command) => {
    if (command.runImmediately) {
      try {
        const result = command.runImmediately();
        if (result && typeof result.then === 'function') result.then(() => notify('Email address copied.')).catch(() => notify('Could not copy email address.'));
      } catch {
        notify('This action could not be completed.');
      }
      closeAnimated();
      return;
    }
    closeAnimated(command.run);
  };

  const handleDialogKeyDown = (event) => {
    if (event.key === 'ArrowDown' && results.length) {
      event.preventDefault();
      setSelectedIndex((index) => (index + 1) % results.length);
    } else if (event.key === 'ArrowUp' && results.length) {
      event.preventDefault();
      setSelectedIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === 'Enter' && results[selectedIndex]) {
      event.preventDefault();
      execute(results[selectedIndex]);
    }
  };

  const activeOption = results[selectedIndex];
  return <>
    {phase !== 'closed' && <dialog
      ref={dialogRef}
      className={`command-palette-dialog${isClosing ? ' is-closing' : ''}`}
      aria-labelledby="command-palette-title"
      onCancel={(event) => { event.preventDefault(); closeAnimated(); }}
      onClick={(event) => { if (event.target === dialogRef.current) closeAnimated(); }}
      onKeyDown={handleDialogKeyDown}
    >
      <div className="command-palette-panel">
        <div className="command-palette-brand-row">
          <div className="command-palette-brand"><span>MB</span><div><strong id="command-palette-title">Command Palette</strong><small>MOHAMED BOULOUIZ · PORTFOLIO</small></div></div>
          <button type="button" className="command-palette-close" aria-label="Close command palette" onClick={() => closeAnimated()}><X /></button>
        </div>

        <div className="command-palette-search">
          <Search aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search portfolio commands"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="command-palette-results"
            aria-activedescendant={activeOption ? `command-option-${selectedIndex}` : undefined}
            placeholder="Search pages, projects, technologies..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>{shortcut}</kbd>
        </div>

        <div className="command-palette-results" id="command-palette-results" role="listbox" aria-label={query ? 'Search results' : 'Suggested commands'}>
          {groups.map((group) => <section className="command-palette-group" key={group.category} role="group" aria-label={group.category}>
            <h3>{group.category}</h3>
            {group.items.map(({ command, index }) => {
              const Icon = command.icon;
              return <button
                ref={(element) => { optionRefs.current[index] = element; }}
                id={`command-option-${index}`}
                key={command.id}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={selectedIndex === index}
                className={`command-palette-option${selectedIndex === index ? ' is-active' : ''}`}
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={() => execute(command)}
              >
                <span className="command-palette-option-icon"><Icon aria-hidden="true" /></span>
                <span className="command-palette-option-copy"><strong><HighlightMatch text={command.title} query={query} /></strong><small>{command.description}</small></span>
                <ChevronRight className="command-palette-option-arrow" aria-hidden="true" />
              </button>;
            })}
          </section>)}
          {!results.length && <div className="command-palette-empty"><Search aria-hidden="true" /><strong>No matching commands</strong><span>Try a project, skill, section, or action.</span></div>}
        </div>

        <footer className="command-palette-footer"><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Select</span><span><kbd>Esc</kbd> Close</span><span className="command-palette-footer-brand"><Command aria-hidden="true" /> Quick access</span></footer>
      </div>
    </dialog>}
    <div className={`command-palette-toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite"><span /><span>{toast}</span></div>
  </>;
}
