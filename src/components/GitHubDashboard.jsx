import React, { useEffect, useState } from 'react';
import { ArrowUpRight, RefreshCw } from 'lucide-react';
import { githubDashboardConfig } from '../data/githubDashboard';
import { GithubIcon } from './Icons';
import ScrollReveal from './ScrollReveal';
import './github-dashboard.css';

const SNAPSHOT_KEY = 'github-dashboard-public-snapshot-v1';
const REFRESH_COOLDOWN_MS = 60_000;
const REFRESH_COOLDOWN_KEY = 'github-dashboard-refresh-until-v1';

function readSnapshot() {
  try {
    const saved = localStorage.getItem(SNAPSHOT_KEY);
    return saved ? JSON.parse(saved) : null;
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

function formatTimestamp(value) {
  if (!value) return 'Not synced yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not synced yet';
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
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
    <div className="gh-profile-bottom"><span>On GitHub since {profile?.createdAt ? new Date(profile.createdAt).getFullYear() : '—'}</span>
      <a className="gh-inline-link" href={profile?.url || githubDashboardConfig.profileUrl} target="_blank" rel="noopener noreferrer">View profile <ArrowUpRight aria-hidden="true" /></a>
    </div>
  </article>;
}

export default function GitHubDashboard() {
  const [snapshot, setSnapshot] = useState(readSnapshot);
  const [loading, setLoading] = useState(!readSnapshot());
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [refreshUntil, setRefreshUntil] = useState(readRefreshDeadline);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch('/api/github-dashboard');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'GitHub data is temporarily unavailable.');
        if (!active) return;
        setSnapshot(data);
        setError('');
        try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(data)); } catch { /* Storage is optional. */ }
      } catch (loadError) {
        if (active) setError(loadError.message || 'GitHub data is temporarily unavailable.');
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
      const response = await fetch('/api/github-dashboard?refresh=1', { cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'GitHub refresh failed.');
      setSnapshot(data);
      setError('');
      try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(data)); } catch { /* Storage is optional. */ }
    } catch (refreshError) {
      setError(refreshError.message || 'GitHub refresh failed.');
    } finally {
      setRefreshing(false);
    }
  };

  const isCached = snapshot?.cacheState === 'cached' || snapshot?.cacheState === 'stale' || snapshot?.stale;

  return <section id="github-dashboard" className="github-dashboard-section border-t border-zinc-200 bg-zinc-50 py-24 transition-colors dark:border-zinc-800 dark:bg-[#070709]">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <ScrollReveal direction="up">
        <div className="gh-section-heading">
          <div><span className="gh-section-kicker">05 // DEVELOPER COMMAND CENTER</span><h2>Behind the Code.</h2><p>Explore my development activity, technologies, and open-source projects.</p></div>
          <div className="gh-sync-control">
            <div className="gh-sync-copy" aria-live="polite"><span>{refreshing ? 'Syncing public data…' : isCached ? 'Cached public data' : snapshot ? 'Last successful sync' : loading ? 'Connecting to GitHub…' : 'Sync unavailable'}</span><time dateTime={snapshot?.fetchedAt || undefined}>{formatTimestamp(snapshot?.fetchedAt)}</time></div>
            <button type="button" className="gh-refresh-button" onClick={refreshDashboard} disabled={refreshing || cooldownSeconds > 0} aria-label={cooldownSeconds ? `Refresh available in ${cooldownSeconds} seconds` : 'Refresh GitHub data'} title={cooldownSeconds ? `Available in ${cooldownSeconds}s` : 'Refresh public GitHub data'}><RefreshCw aria-hidden="true" className={refreshing ? 'gh-spin' : ''} />{cooldownSeconds ? `${cooldownSeconds}s` : 'Refresh'}</button>
          </div>
        </div>
      </ScrollReveal>

      {error && <div className={`gh-notice ${snapshot ? 'gh-notice-stale' : 'gh-notice-error'}`} role={snapshot ? 'status' : 'alert'}>{snapshot ? `GitHub sync failed. Showing the last successful snapshot from ${formatTimestamp(snapshot.fetchedAt)}.` : error}</div>}
      {snapshot?.warning && <div className="gh-notice gh-notice-stale" role="status">{snapshot.warning}</div>}

      <div className="gh-bento-grid">
        {loading && !snapshot ? <>
          <SkeletonCard className="gh-profile-slot" /><SkeletonCard className="gh-heatmap-slot" /><SkeletonCard className="gh-stat-slot" /><SkeletonCard className="gh-repos-slot" /><SkeletonCard className="gh-language-slot" />
        </> : <>
          <ProfileCard profile={snapshot?.profile} />
          <article className="gh-card gh-contribution-card gh-heatmap-slot">
            <span className="gh-eyebrow">Public contribution calendar</span>
            <div className="gh-unavailable-state"><span className="gh-calendar-mark" aria-hidden="true">▦</span><strong>{snapshot?.contributionCalendar ? `${snapshot.contributionCalendar.totalContributions} public contributions` : 'Calendar unavailable'}</strong><p>{snapshot?.contributionUnavailableReason || 'GitHub did not provide a public-only contribution calendar for this sync. No contribution values are estimated.'}</p></div>
          </article>
          <SkeletonCard className="gh-stat-slot" />
          <SkeletonCard className="gh-repos-slot" />
          <SkeletonCard className="gh-language-slot" />
          <article className="gh-card gh-building-card"><span className="gh-eyebrow">Currently building</span><strong>{githubDashboardConfig.currentlyBuilding?.name || 'Not configured'}</strong><p>{githubDashboardConfig.currentlyBuilding?.description || 'A current project has not been explicitly configured yet.'}</p></article>
        </>}
      </div>
      <p className="gh-data-footnote">Public GitHub data only · Cached for about 30 minutes · No private repository information is requested.</p>
    </div>
  </section>;
}
