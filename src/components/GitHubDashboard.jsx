import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpRight, CalendarDays, CircleDot, Code2, ExternalLink, FolderPlus, GitCommit, GitFork, GitPullRequest, PackageCheck, RefreshCw, Star } from 'lucide-react';
import { githubDashboardConfig } from '../data/githubDashboard';
import { GithubIcon } from './Icons';
import TechnologyIcon from './TechnologyIcon';
import ScrollReveal from './ScrollReveal';
import { useLanguage } from '../i18n/LanguageContext';
import { dashboardProjects, projectTechnologyCategories, projectTechnologyProjects } from '../data/githubProjectDashboard';
import './github-dashboard.css';

const SNAPSHOT_KEY = 'github-dashboard-public-snapshot-v3';
const REFRESH_COOLDOWN_MS = 60_000;
const REFRESH_COOLDOWN_KEY = 'github-dashboard-refresh-until-v1';
let initialDashboardRequest = null;
const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', CSS: '#663399', HTML: '#e34c26', Dart: '#00b4ab',
  Python: '#3572a5', PHP: '#4f5d95', Kotlin: '#a97bff', Java: '#b07219', Swift: '#f05138',
  Shell: '#89e051', Go: '#00add8', Rust: '#dea584', Ruby: '#701516', C: '#555555', 'C++': '#f34b7d',
  'C#': '#178600', Vue: '#41b883', Svelte: '#ff3e00', Markdown: '#083fa1',
};
const LANGUAGE_TECH_ICONS = { Dart: 'Dart', Python: 'Python' };
const LANGUAGE_LOGOS = {
  JavaScript: '/icons/languages/javascript.svg',
  CSS: '/icons/languages/css3.svg',
  HTML: '/icons/languages/html5.svg',
};

function readSnapshot() {
  try {
    const saved = localStorage.getItem(SNAPSHOT_KEY);
    return saved ? { ...JSON.parse(saved), cacheState: 'client-cached' } : null;
  } catch {
    return null;
  }
}

function readRefreshDeadline() {
  try {
    return Number(localStorage.getItem(REFRESH_COOLDOWN_KEY)) || 0;
  } catch {
    return 0;
  }
}

function requestDashboard(forceRefresh = false) {
  if (!forceRefresh && initialDashboardRequest) return initialDashboardRequest;
  const request = fetch(`/api/github-dashboard?v=3${forceRefresh ? '&refresh=1' : ''}`, { cache: forceRefresh ? 'no-store' : 'default' })
    .then(async (response) => {
      const data = await response.json();
      if (!response.ok) {
        const error = new Error(data.error || 'GitHub data is temporarily unavailable.');
        error.retryAfter = Number(data.retryAfter) || 0;
        throw error;
      }
      return { data, response };
    });

  if (!forceRefresh) {
    initialDashboardRequest = request;
    request.then(() => {
      if (initialDashboardRequest === request) initialDashboardRequest = null;
    }, () => {
      if (initialDashboardRequest === request) initialDashboardRequest = null;
    });
  }
  return request;
}

function formatTimestamp(value) {
  if (!value) return 'Not synced yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not synced yet';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function formatShortDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
}

function formatRelative(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'date unavailable';
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const units = [['year', 31_536_000], ['month', 2_592_000], ['week', 604_800], ['day', 86_400], ['hour', 3_600], ['minute', 60]];
  const [unit, size] = units.find(([, unitSeconds]) => Math.abs(seconds) >= unitSeconds) || ['minute', 60];
  return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(Math.round(seconds / size), unit);
}

function useRevealOnView() {
  const nodeRef = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return undefined;
    }
    const node = nodeRef.current;
    if (!node || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: .12 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [nodeRef, visible];
}

function LanguageMark({ name, color }) {
  const image = LANGUAGE_LOGOS[name];
  if (image) return <img className="gh-language-icon" src={image} alt="" aria-hidden="true" loading="lazy" decoding="async" />;
  const technologyName = LANGUAGE_TECH_ICONS[name];
  if (technologyName) return <TechnologyIcon name={technologyName} size={16} className="gh-language-icon" />;
  return <span className="gh-language-swatch" style={{ '--gh-language-color': color }} />;
}

function AnimatedNumber({ value, unavailableLabel = 'Unavailable' }) {
  const elementRef = useRef(null);
  const [displayValue, setDisplayValue] = useState(() => (Number.isFinite(value) ? value : 0));

  useEffect(() => {
    if (!Number.isFinite(value)) return undefined;
    setDisplayValue(value);
    const node = elementRef.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      return undefined;
    }

    let frame = 0;
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;
      started = true;
      const startTime = performance.now();
      const duration = 700;
      const animate = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayValue(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(animate);
        else setDisplayValue(value);
      };
      frame = requestAnimationFrame(animate);
      observer.disconnect();
    }, { threshold: .4 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);

  if (!Number.isFinite(value)) return <span>{unavailableLabel}</span>;
  const formattedFinal = new Intl.NumberFormat().format(value);
  return <span ref={elementRef} aria-label={formattedFinal}>{new Intl.NumberFormat().format(displayValue)}</span>;
}

function StatisticsGrid({ statistics, latestReleases = {}, labels }) {
  const releaseEntries = Object.values(latestReleases || {}).filter((item) => item && item.version);
  const totalReleases = releaseEntries.length;
  const mostRecentRelease = [...releaseEntries].sort(
    (a, b) => Date.parse(b.releasedAt || 0) - Date.parse(a.releasedAt || 0)
  )[0];
  const latestReleaseDate = mostRecentRelease?.releasedAt ? formatShortDate(mostRecentRelease.releasedAt) : null;

  const stats = [
    {
      key: 'repos',
      label: labels?.repos || 'Public repositories',
      value: statistics?.publicRepositories,
      icon: Code2,
      note: labels?.reposNote || 'Visible repositories',
      show: Number.isFinite(statistics?.publicRepositories),
    },
    {
      key: 'stars',
      label: labels?.stars || 'Stars received',
      value: statistics?.stars,
      icon: Star,
      note: labels?.starsNote || 'Across public repositories',
      show: Number.isFinite(statistics?.stars) && statistics.stars > 0,
    },
    {
      key: 'contributions',
      label: labels?.contributions || 'Public contributions',
      value: statistics?.publicContributions,
      icon: CalendarDays,
      note: statistics?.publicContributions == null ? (labels?.contributionsUnavailable || 'Calendar unavailable') : (labels?.contributionsNote || 'Last 12 months'),
      show: Number.isFinite(statistics?.publicContributions),
    },
    {
      key: 'releases',
      label: labels?.releases || 'Public releases',
      value: totalReleases,
      icon: PackageCheck,
      note: labels?.releasesNote || 'Tracked release repos',
      show: totalReleases > 0,
    },
    {
      key: 'latest-release',
      label: labels?.latestRelease || 'Latest release',
      textValue: mostRecentRelease?.version || null,
      icon: GitCommit,
      note: latestReleaseDate || 'GitHub Releases',
      show: Boolean(mostRecentRelease?.version),
    },
    {
      key: 'forks',
      label: labels?.forks || 'Forks received',
      value: statistics?.forks,
      icon: GitFork,
      note: labels?.forksNote || 'Across public repositories',
      show: Number.isFinite(statistics?.forks) && statistics.forks > 0,
    },
    {
      key: 'followers',
      label: labels?.followers || 'Followers',
      value: statistics?.followers,
      icon: GithubIcon,
      note: labels?.followersNote || 'GitHub community',
      show: Number.isFinite(statistics?.followers) && statistics.followers > 0,
    },
  ].filter((stat) => stat.show);

  return <div className="gh-stat-grid gh-stat-slot" aria-label="GitHub public statistics">
    {stats.map(({ key, label, value, textValue, icon: Icon, note }) => <article className="gh-card gh-stat-card" key={key}>
      <span className="gh-stat-icon"><Icon aria-hidden="true" /></span>
      <strong className="gh-stat-value">{textValue ? <span>{textValue}</span> : <AnimatedNumber value={value} />}</strong>
      <span className="gh-stat-label">{label}</span><small>{note}</small>
    </article>)}
  </div>;
}

function ContributionHeatmap({ calendar, unavailableReason }) {
  const [cardRef, visible] = useRevealOnView();
  if (!calendar?.weeks?.length) return <article className="gh-card gh-contribution-card gh-heatmap-slot">
    <div className="gh-card-heading"><div><span className="gh-eyebrow"><CalendarDays aria-hidden="true" /> Public contribution calendar</span><h3>Contribution activity</h3></div></div>
    <div className="gh-unavailable-state"><span className="gh-calendar-mark" aria-hidden="true">▦</span><strong>Calendar unavailable</strong><p>{unavailableReason || 'GitHub did not provide a public-only contribution calendar for this sync. No contribution values are estimated.'}</p></div>
  </article>;

  const dayName = (date) => new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));
  const weekCount = calendar.weeks.length;
  return <article ref={cardRef} className={`gh-card gh-contribution-card gh-heatmap-slot gh-reveal-on-view${visible ? ' is-visible' : ''}`}>
    <div className="gh-card-heading"><div><span className="gh-eyebrow"><CalendarDays aria-hidden="true" /> Public contribution calendar</span><h3><AnimatedNumber value={calendar.totalContributions} /> contributions</h3></div><span className="gh-calendar-window">Last 12 months</span></div>
    <div className="gh-calendar-scroll" role="group" aria-label="Daily public GitHub contributions over the last 12 months">
      <div className="gh-calendar-inner" style={{ '--gh-week-count': weekCount }}>
        <div className="gh-calendar-month-track">
          <span className="gh-calendar-month-gutter" aria-hidden="true" />
          <div className="gh-month-row" role="group" aria-label="Months in the contribution calendar">{calendar.months.map((month) => <span key={`${month.year}-${month.name}`} title={`${month.name} ${month.year}`} aria-label={`${month.name} ${month.year}`} style={{ gridColumn: `${month.weekIndex + 1} / span ${month.totalWeeks}`, gridRow: 1 }}>{month.name.slice(0, 3)}</span>)}</div>
        </div>
        <div className="gh-calendar-main"><div className="gh-weekday-labels" aria-hidden="true"><span>Sun</span><span></span><span>Tue</span><span></span><span>Thu</span><span></span><span>Sat</span></div>
          <div className="gh-week-columns">{calendar.weeks.map((week, weekIndex) => <div className="gh-week-column" key={weekIndex}>
            {Array.from({ length: 7 }, (_, weekday) => {
              const day = week.find((item) => item.weekday === weekday);
              if (!day) return <span className="gh-calendar-empty-day" key={`empty-${weekday}`} aria-hidden="true" />;
              const intensity = day.contributionCount === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil(day.contributionCount / Math.max(1, calendar.maxDailyContributions / 4))));
              return <span key={day.date} className={`gh-calendar-day gh-level-${intensity}`} title={`${dayName(day.date)} · ${day.contributionCount} public contributions`} aria-label={`${dayName(day.date)}: ${day.contributionCount} public contributions`} />;
            })}
          </div>)}</div>
        </div>
      </div>
    </div>
    <div className="gh-calendar-footer"><span>Most active: {calendar.mostActiveDay ? `${dayName(calendar.mostActiveDay.date)} · ${calendar.mostActiveDay.contributionCount}` : '—'}</span><span className="gh-calendar-legend"><span>Less</span>{[0, 1, 2, 3, 4].map((level) => <i className={`gh-calendar-day gh-level-${level}`} key={level} />)}<span>More</span></span></div>
  </article>;
}

function LanguageDistribution({ languages, coverage }) {
  const [cardRef, visible] = useRevealOnView();
  const totals = useMemo(() => {
    const totalBytes = languages.reduce((sum, language) => sum + language.bytes, 0);
    let cumulative = 0;
    const items = languages.map((language) => {
      const percentage = totalBytes ? (language.bytes / totalBytes) * 100 : 0;
      const start = cumulative;
      cumulative += percentage;
      return { ...language, percentage, color: LANGUAGE_COLORS[language.name] || '#a1a1aa', start, end: cumulative };
    });
    const gradient = items.length ? `conic-gradient(${items.map((item) => `${item.color} ${item.start}% ${item.end}%`).join(', ')})` : 'conic-gradient(#a1a1aa 0 100%)';
    return { totalBytes, items, gradient };
  }, [languages]);

  return <article ref={cardRef} className={`gh-card gh-language-card gh-language-slot gh-reveal-on-view${visible ? ' is-visible' : ''}`}>
    <div className="gh-card-heading"><div><span className="gh-eyebrow"><Code2 aria-hidden="true" /> Language distribution</span><h3>Repository languages</h3></div></div>
    {totals.totalBytes ? <>
      <div className="gh-language-layout"><div className="gh-donut" style={{ '--gh-language-gradient': totals.gradient }} role="img" aria-label={totals.items.map((item) => `${item.name} ${item.percentage.toFixed(1)} percent`).join(', ')}><div><strong>{totals.items.length}</strong><span>languages</span></div></div>
        <ul className="gh-language-list">{totals.items.map((item) => <li key={item.name} title={`${item.name}: ${item.percentage.toFixed(1)}% (${new Intl.NumberFormat().format(item.bytes)} bytes)`}>
          <LanguageMark name={item.name} color={item.color} />
          <span className="gh-language-name">{item.name}</span><strong>{item.percentage.toFixed(1)}%</strong>
        </li>)}</ul></div>
      <p className="gh-chart-caption">Calculated from GitHub language byte counts for {coverage.includedRepositories} of {coverage.totalRepositories} public repositories{coverage.partial ? ' (most recently updated subset)' : ''}.</p>
    </> : <div className="gh-empty-inline">Language byte counts are not available yet.</div>}
    <ProjectTechnologyStack />
  </article>;
}

function ProjectTechnologyStack() {
  const technologyCount = Object.keys(projectTechnologyProjects).length;
  return <section className="gh-project-stack" aria-labelledby="gh-project-stack-title">
    <div className="gh-stack-heading"><div><span className="gh-eyebrow">Across featured work</span><h4 id="gh-project-stack-title">Project technology stack</h4></div><strong><span>{technologyCount}</span> unique</strong></div>
    <p className="gh-stack-caption">Frameworks, tools and languages mapped to the projects that use them.</p>
    <div className="gh-stack-categories">{projectTechnologyCategories.map((category) => <div className="gh-stack-category" key={category.label}>
      <h5>{category.label}</h5>
      <div className="gh-stack-tech-grid">{category.technologies.map((technology, index) => {
        const relatedProjects = dashboardProjects.filter((project) => projectTechnologyProjects[technology]?.includes(project.id)).map((project) => project.title);
        const tooltipId = `gh-stack-tooltip-${technology.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
        const relatedLabel = relatedProjects.join(', ');
        return <span className="gh-stack-tech" key={technology} tabIndex="0" role="img" aria-label={`${technology}. Used in ${relatedLabel}.`} aria-describedby={tooltipId} style={{ '--gh-tech-index': index }}>
          <TechnologyIcon name={technology} size={18} />
          <span className="gh-stack-tech-name">{technology}</span>
          <span className="gh-stack-tooltip" id={tooltipId} role="tooltip"><strong>{technology}</strong><span>Used in {relatedLabel}</span></span>
        </span>;
      })}</div>
    </div>)}</div>
  </section>;
}

function RepositoryExplorer({ repositories, repositoriesComplete }) {
  const [sortBy, setSortBy] = useState('updated');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [visibleCount, setVisibleCount] = useState(6);
  const languages = useMemo(() => [...new Set(repositories.map((repository) => repository.language).filter(Boolean))].sort(), [repositories]);
  const filteredRepositories = useMemo(() => repositories
    .filter((repository) => languageFilter === 'all' || repository.language === languageFilter)
    .sort((a, b) => sortBy === 'stars' ? b.stars - a.stars || Date.parse(b.updatedAt) - Date.parse(a.updatedAt) : Date.parse(b.updatedAt) - Date.parse(a.updatedAt)), [repositories, languageFilter, sortBy]);
  const visibleRepositories = filteredRepositories.slice(0, visibleCount);

  useEffect(() => setVisibleCount(6), [sortBy, languageFilter]);

  return <article id="github-repositories" className="gh-card gh-repository-card gh-repos-slot">
    <div className="gh-card-heading gh-repository-heading"><div><span className="gh-eyebrow"><GithubIcon aria-hidden="true" /> Public repository explorer</span><h3>Open-source projects</h3></div>
      <div className="gh-repo-controls"><label><span className="sr-only">Sort repositories</span><select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="updated">Recently updated</option><option value="stars">Most starred</option></select></label>
        <label><span className="sr-only">Filter by programming language</span><select value={languageFilter} onChange={(event) => setLanguageFilter(event.target.value)}><option value="all">All languages</option>{languages.map((language) => <option key={language} value={language}>{language}</option>)}</select></label>
      </div>
    </div>
    <div className="gh-repository-list">{visibleRepositories.map((repository) => <div className="gh-repository-row" key={repository.id}>
      <div className="gh-repository-main"><a href={repository.url} target="_blank" rel="noopener noreferrer">{repository.name}<ExternalLink aria-hidden="true" /></a><p>{repository.description || 'Public repository'}</p>
        <div className="gh-repository-meta">{repository.language && <span><i style={{ '--gh-language-color': LANGUAGE_COLORS[repository.language] || '#a1a1aa' }} />{repository.language}</span>}<span><Star aria-hidden="true" />{repository.stars}</span><span><GitFork aria-hidden="true" />{repository.forks}</span><time dateTime={repository.updatedAt} title={formatTimestamp(repository.updatedAt)}>Updated {formatRelative(repository.updatedAt)}</time></div>
      </div>
    </div>)}
      {!visibleRepositories.length && <div className="gh-empty-inline">No public repositories match this language.</div>}
    </div>
    {!repositoriesComplete && <p className="gh-chart-caption">The repository list reached the API pagination limit; totals are marked unavailable when the full public list is not included.</p>}
    {visibleCount < filteredRepositories.length && <button type="button" className="gh-show-more" onClick={() => setVisibleCount((count) => count + 6)}>Show more repositories <ArrowUpRight aria-hidden="true" /></button>}
  </article>;
}

const EVENT_ICONS = {
  PushEvent: GitCommit,
  ReleaseEvent: PackageCheck,
  PullRequestEvent: GitPullRequest,
  IssuesEvent: CircleDot,
  CreateEvent: FolderPlus,
};

function ActivityTimeline({ events, warnings = [] }) {
  const [cardRef, visible] = useRevealOnView();
  const [visibleCount, setVisibleCount] = useState(6);
  useEffect(() => setVisibleCount(6), [events]);
  const shownEvents = events.slice(0, visibleCount);
  const activityWarning = warnings.find((warning) => warning.toLowerCase().includes('activity'));

  return <article ref={cardRef} className={`gh-card gh-activity-card gh-activity-slot gh-reveal-on-view${visible ? ' is-visible' : ''}`}>
    <div className="gh-card-heading"><div><span className="gh-eyebrow"><Activity aria-hidden="true" /> Recent public activity</span><h3>Development timeline</h3></div><span className="gh-calendar-window">Public events</span></div>
    {shownEvents.length ? <ol className="gh-activity-list">{shownEvents.map((event, index) => {
      const Icon = EVENT_ICONS[event.type] || Activity;
      return <li className="gh-activity-item" key={event.id} style={{ '--gh-activity-index': index }}>
        <span className="gh-activity-marker"><Icon aria-hidden="true" /></span>
        <div className="gh-activity-copy"><p><strong>{event.label}</strong> <a href={event.repositoryUrl} target="_blank" rel="noopener noreferrer">{event.repository}</a></p>
          {event.detail && <span className="gh-activity-detail">{event.detail}</span>}
          <div className="gh-activity-meta"><time dateTime={event.createdAt} title={formatTimestamp(event.createdAt)}>{formatRelative(event.createdAt)}</time><a href={event.url} target="_blank" rel="noopener noreferrer">Open activity <ArrowUpRight aria-hidden="true" /></a></div>
        </div>
      </li>;
    })}</ol> : <div className="gh-empty-inline">{activityWarning || 'No recent public activity is available from GitHub.'}</div>}
    {visibleCount < events.length && <button type="button" className="gh-show-more" onClick={() => setVisibleCount((count) => count + 6)}>Show older activity <ArrowUpRight aria-hidden="true" /></button>}
  </article>;
}

function ProjectLogo({ project }) {
  if (project.logo.type === 'monogram') return <span className="gh-project-logo gh-project-logo-monogram" aria-hidden="true">{project.logo.text}</span>;
  if (project.logo.style === 'shop') return <span className="gh-project-logo gh-project-logo-shop" style={{ backgroundImage: `url(${project.logo.src})` }} aria-hidden="true" />;
  return <img className={`gh-project-logo gh-project-logo-image gh-project-logo-${project.logo.style || ''}`} src={project.logo.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />;
}

function CurrentlyBuildingCard({ latestReleases = {}, repositories = [] }) {
  const [cardRef, visible] = useRevealOnView();
  return <article ref={cardRef} className={`gh-card gh-building-slot gh-projects-panel gh-reveal-on-view${visible ? ' is-visible' : ''}`}>
    <div className="gh-projects-heading"><div><span className="gh-eyebrow">Currently building</span><h3>Work in progress</h3></div><span className="gh-projects-count">04 projects</span></div>
    <div className="gh-current-project-grid">{dashboardProjects.map((project, index) => {
      const release = latestReleases[project.id];
      const repository = project.repository && repositories.find((item) => item.fullName.toLowerCase() === project.repository.toLowerCase());
      const updatedAt = release?.releasedAt || repository?.updatedAt || null;
      const displayDate = formatShortDate(updatedAt);
      return <article className="gh-current-project" key={project.id} style={{ '--gh-project-accent': project.accent, '--gh-project-index': index }}>
        <div className="gh-current-project-head"><ProjectLogo project={project} /><div className="gh-current-project-title"><h4>{project.title}</h4><span className="gh-project-status" title={project.status}><i aria-hidden="true" />{project.status}</span></div></div>
        <p className="gh-current-project-description">{project.description}</p>
        <p className="gh-current-project-focus"><span>Focus</span>{project.focus}</p>
        <div className="gh-current-project-tech" role="group" aria-label={`${project.title} technologies`}>{project.technologies.map((technology) => <span key={technology} title={technology} aria-label={technology}><TechnologyIcon name={technology} size={17} /></span>)}</div>
        <div className="gh-current-project-meta">{release ? <a href={release.url} target="_blank" rel="noopener noreferrer" className="gh-project-version" aria-label={`${project.title} latest release ${release.version}`}>{release.version}<ArrowUpRight aria-hidden="true" /></a> : <span className="gh-project-version gh-project-version-muted">{repository ? 'No tagged release' : 'No public release'}</span>}
          {displayDate ? <time dateTime={updatedAt} title={formatTimestamp(updatedAt)}>{release ? 'Released' : 'Updated'} {displayDate}</time> : <span title="No public repository or release date is available">Date not public</span>}</div>
        <a className="gh-current-project-link" href={project.url} target={project.url.startsWith('http') ? '_blank' : undefined} rel={project.url.startsWith('http') ? 'noopener noreferrer' : undefined}>{project.linkLabel}<ArrowUpRight aria-hidden="true" /></a>
      </article>;
    })}</div>
  </article>;
}

function SkeletonCard({ className = '' }) {
  return <div className={`gh-card gh-skeleton-card ${className}`} aria-hidden="true">
    <span className="gh-skeleton gh-skeleton-short" />
    <span className="gh-skeleton gh-skeleton-line" />
    <span className="gh-skeleton gh-skeleton-line gh-skeleton-wide" />
  </div>;
}

function ProfileCard({ profile }) {
  return <article className="gh-card gh-profile-card">
    <div className="gh-profile-topline"><span className="gh-eyebrow"><GithubIcon aria-hidden="true" /> Public GitHub profile</span><span className="gh-live-dot">Public data</span></div>
    <div className="gh-profile-main">
      {profile?.avatarUrl
        ? <img className="gh-avatar" src={profile.avatarUrl} alt={`${profile.name} GitHub avatar`} loading="lazy" decoding="async" />
        : <div className="gh-avatar gh-avatar-fallback" aria-hidden="true">MB</div>}
      <div className="gh-profile-name"><h3>{profile?.name || 'GitHub profile'}</h3><p>@{profile?.login || githubDashboardConfig.username}</p></div>
    </div>
    <div className="gh-profile-metrics">
      <div><strong>{profile ? profile.publicRepositories : '—'}</strong><span>Public repos</span></div>
      <div><strong>{profile ? profile.followers : '—'}</strong><span>Followers</span></div>
      <div><strong>{profile ? profile.following : '—'}</strong><span>Following</span></div>
    </div>
    <div className="gh-profile-bottom"><span>On GitHub since {profile?.createdAt ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(profile.createdAt)) : '—'}</span>
      <a className="gh-inline-link" href={profile?.url || githubDashboardConfig.profileUrl} target="_blank" rel="noopener noreferrer">View profile <ArrowUpRight aria-hidden="true" /></a>
    </div>
  </article>;
}

export default function GitHubDashboard() {
  const { t } = useLanguage();
  const [snapshot, setSnapshot] = useState(readSnapshot);
  const [loading, setLoading] = useState(() => !snapshot);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [refreshUntil, setRefreshUntil] = useState(readRefreshDeadline);
  const [cooldownSeconds, setCooldownSeconds] = useState(() => Math.max(0, Math.ceil((refreshUntil - Date.now()) / 1000)));

  const applyRateLimitCooldown = (retryAfter) => {
    if (!retryAfter) return;
    const deadline = Math.max(refreshUntil, Date.now() + retryAfter * 1000);
    setRefreshUntil(deadline);
    setCooldownSeconds(Math.ceil((deadline - Date.now()) / 1000));
    try { localStorage.setItem(REFRESH_COOLDOWN_KEY, String(deadline)); } catch { /* Storage is optional. */ }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data, response } = await requestDashboard();
        if (!active) return;
        const edgeCache = (response.headers.get('x-vercel-cache') || '').toLowerCase();
        const responseCache = response.headers.get('x-github-dashboard-cache');
        const receivedData = edgeCache === 'hit' || edgeCache === 'stale' || responseCache === 'HIT'
          ? { ...data, cacheState: edgeCache === 'stale' ? 'stale' : 'cached' }
          : data;
        setSnapshot(receivedData);
        setError('');
        try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(receivedData)); } catch { /* Storage is optional. */ }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || 'GitHub data is temporarily unavailable.');
          applyRateLimitCooldown(loadError.retryAfter);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const updateCooldown = () => setCooldownSeconds(Math.max(0, Math.ceil((refreshUntil - Date.now()) / 1000)));
    updateCooldown();
    const timer = window.setInterval(updateCooldown, 1000);
    return () => window.clearInterval(timer);
  }, [refreshUntil]);

  const refreshDashboard = async () => {
    if (refreshing || cooldownSeconds > 0) return;
    const deadline = Date.now() + REFRESH_COOLDOWN_MS;
    setRefreshUntil(deadline);
    setCooldownSeconds(Math.ceil(REFRESH_COOLDOWN_MS / 1000));
    try { localStorage.setItem(REFRESH_COOLDOWN_KEY, String(deadline)); } catch { /* Storage is optional. */ }
    setRefreshing(true);
    try {
      const { data } = await requestDashboard(true);
      const receivedData = { ...data, cacheState: data.stale ? 'stale' : 'refreshed' };
      setSnapshot(receivedData);
      setError('');
      try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(receivedData)); } catch { /* Storage is optional. */ }
    } catch (refreshError) {
      setError(refreshError.message || 'GitHub refresh failed.');
      applyRateLimitCooldown(refreshError.retryAfter);
    } finally {
      setRefreshing(false);
    }
  };

  const isCached = snapshot?.cacheState === 'cached' || snapshot?.cacheState === 'client-cached' || snapshot?.cacheState === 'stale' || snapshot?.stale;

  return <section id="github-dashboard" className="github-dashboard-section border-t border-zinc-200 bg-zinc-50 py-24 transition-colors dark:border-zinc-800 dark:bg-[#070709]">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <ScrollReveal direction="up">
        <div className="gh-section-heading">
          <div><span className="gh-section-kicker">{t.github.kicker}</span><h2>{t.github.heading}</h2><p>{t.github.subtitle}</p></div>
          <div className="gh-sync-control">
            <div className="gh-sync-copy" aria-live="polite"><span>{refreshing ? t.github.syncing : isCached ? t.github.cached : snapshot?.cacheState === 'refreshed' ? t.github.refreshed : snapshot ? t.github.fresh : loading ? t.github.connecting : t.github.unavailable}</span><time dateTime={snapshot?.fetchedAt || undefined}>{formatTimestamp(snapshot?.fetchedAt)}</time></div>
            <button type="button" className="gh-refresh-button" onClick={refreshDashboard} disabled={refreshing || cooldownSeconds > 0} aria-label={cooldownSeconds ? `Refresh available in ${cooldownSeconds} seconds` : t.github.refresh} title={cooldownSeconds ? `Available in ${cooldownSeconds}s` : t.github.refresh}><RefreshCw aria-hidden="true" className={refreshing ? 'gh-spin' : ''} />{cooldownSeconds ? `${cooldownSeconds}s` : t.github.refresh}</button>
          </div>
        </div>
      </ScrollReveal>

      {error && <div className={`gh-notice ${snapshot ? 'gh-notice-stale' : 'gh-notice-error'}`} role={snapshot ? 'status' : 'alert'}>{snapshot ? `GitHub sync failed. Showing the last successful snapshot from ${formatTimestamp(snapshot.fetchedAt)}.` : error}</div>}
      {snapshot?.warning && <div className="gh-notice gh-notice-stale" role="status">{snapshot.warning}</div>}

      <div className="gh-bento-grid">
        {loading && !snapshot ? <>
          <SkeletonCard className="gh-profile-slot" /><SkeletonCard className="gh-heatmap-slot" /><SkeletonCard className="gh-stat-slot" /><SkeletonCard className="gh-repos-slot" /><SkeletonCard className="gh-language-slot" /><SkeletonCard className="gh-activity-slot" /><SkeletonCard className="gh-building-slot" />
        </> : <>
          <ProfileCard profile={snapshot?.profile} />
          <ContributionHeatmap calendar={snapshot?.contributionCalendar} unavailableReason={snapshot?.contributionUnavailableReason} />
          <StatisticsGrid statistics={snapshot?.statistics} latestReleases={snapshot?.latestReleases} labels={t.github.stats} />
          <RepositoryExplorer repositories={snapshot?.repositories || []} repositoriesComplete={snapshot?.repositoriesComplete !== false} />
          <LanguageDistribution languages={snapshot?.languages || []} coverage={snapshot?.languageCoverage || { includedRepositories: 0, totalRepositories: 0, partial: false }} />
          <ActivityTimeline events={snapshot?.events || []} warnings={snapshot?.warnings || []} />
          <CurrentlyBuildingCard latestReleases={snapshot?.latestReleases} repositories={snapshot?.repositories || []} />
        </>}
      </div>
      <p className="gh-data-footnote">{t.github.footnote}</p>
    </div>
  </section>;
}
