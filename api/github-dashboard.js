const USERNAME = 'boulouizsimohamed-tech';
const API_BASE = 'https://api.github.com';
const CACHE_KEY = '__mohamedBoulouizGitHubDashboardCache__';
const CACHE_TTL_MS = 30 * 60 * 1000;
const LANGUAGE_REPOSITORY_LIMIT = 50;
const REPOSITORY_PAGE_LIMIT = 10;

class GitHubApiError extends Error {
  constructor(message, status, retryAfter) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

function headersForGitHub(token) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'Mohamed-Boulouiz-Portfolio-Dashboard',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function safeUrl(value, fallback = null) {
  if (!value) return fallback;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeRepository(repository) {
  if (!repository || repository.private) return null;
  return {
    id: repository.id,
    name: repository.name,
    fullName: repository.full_name,
    description: repository.description || '',
    language: repository.language || null,
    stars: Number(repository.stargazers_count) || 0,
    forks: Number(repository.forks_count) || 0,
    updatedAt: repository.updated_at,
    createdAt: repository.created_at,
    url: safeUrl(repository.html_url),
    languagesUrl: safeUrl(repository.languages_url),
  };
}

function sanitizeEvent(event) {
  if (!event?.repo?.name || !event.created_at) return null;
  const repositoryUrl = `https://github.com/${event.repo.name}`;
  const payload = event.payload || {};
  let label;
  let detail = '';
  let url = repositoryUrl;

  switch (event.type) {
    case 'PushEvent':
      label = 'Pushed commits';
      if (Number.isFinite(payload.size) && payload.size > 0) detail = `${payload.size} commit${payload.size === 1 ? '' : 's'}`;
      break;
    case 'ReleaseEvent':
      if (payload.action && payload.action !== 'published' && payload.action !== 'created') return null;
      label = 'Published a release';
      detail = payload.release?.name || payload.release?.tag_name || '';
      url = safeUrl(payload.release?.html_url, repositoryUrl);
      break;
    case 'PullRequestEvent':
      label = `${capitalize(payload.action || 'updated')} a pull request`;
      detail = payload.pull_request?.title || '';
      url = safeUrl(payload.pull_request?.html_url, repositoryUrl);
      break;
    case 'IssuesEvent':
      label = `${capitalize(payload.action || 'updated')} an issue`;
      detail = payload.issue?.title || '';
      url = safeUrl(payload.issue?.html_url, repositoryUrl);
      break;
    case 'CreateEvent':
      if (payload.ref_type !== 'repository') return null;
      label = 'Created a repository';
      break;
    default:
      return null;
  }

  return {
    id: event.id,
    type: event.type,
    label,
    detail,
    repository: event.repo.name,
    repositoryUrl,
    url,
    createdAt: event.created_at,
  };
}

function capitalize(value) {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}

async function fetchGitHub(url, token, onResponse) {
  const response = await fetch(url, {
    headers: headersForGitHub(token),
    signal: AbortSignal.timeout(12_000),
  });
  onResponse?.(response);
  if (!response.ok) {
    const remaining = response.headers.get('x-ratelimit-remaining');
    const retryHeader = response.headers.get('retry-after');
    const resetAt = Number(response.headers.get('x-ratelimit-reset'));
    const retryAfter = retryHeader
      ? (Number(retryHeader) || Math.max(1, Math.ceil((Date.parse(retryHeader) - Date.now()) / 1000)))
      : Number.isFinite(resetAt) && resetAt > 0 ? Math.max(1, resetAt - Math.floor(Date.now() / 1000)) : null;
    const rateLimited = response.status === 403 && remaining === '0';
    throw new GitHubApiError(
      rateLimited ? 'GitHub API rate limit reached.' : `GitHub API returned ${response.status}.`,
      rateLimited ? 429 : response.status,
      retryAfter,
    );
  }
  return { data: await response.json(), headers: response.headers };
}

async function fetchAllRepositories(token, onResponse) {
  const repositories = [];
  let nextUrl = `${API_BASE}/users/${USERNAME}/repos?type=owner&sort=updated&per_page=100&page=1`;
  let complete = true;

  for (let page = 0; nextUrl && page < REPOSITORY_PAGE_LIMIT; page += 1) {
    const { data, headers } = await fetchGitHub(nextUrl, token, onResponse);
    repositories.push(...data.map(sanitizeRepository).filter(Boolean));
    const link = headers.get('link') || '';
    const next = link.match(/<([^>]+)>;\s*rel="next"/);
    nextUrl = next?.[1] || null;
    if (nextUrl && page === REPOSITORY_PAGE_LIMIT - 1) complete = false;
  }

  return { repositories, complete };
}

async function fetchLanguageTotals(repositories, token, onResponse) {
  const selected = repositories.slice(0, LANGUAGE_REPOSITORY_LIMIT);
  const totals = new Map();
  let includedRepositories = 0;
  let partial = selected.length < repositories.length;

  for (let start = 0; start < selected.length; start += 8) {
    const batch = selected.slice(start, start + 8);
    const results = await Promise.allSettled(batch.map(async (repository) => {
      if (!repository.languagesUrl) return null;
      const { data } = await fetchGitHub(repository.languagesUrl, token, onResponse);
      return data;
    }));

    results.forEach((result) => {
      if (result.status !== 'fulfilled' || !result.value) {
        partial = true;
        return;
      }
      includedRepositories += 1;
      Object.entries(result.value).forEach(([language, bytes]) => {
        totals.set(language, (totals.get(language) || 0) + (Number(bytes) || 0));
      });
    });
  }

  return {
    languages: [...totals.entries()]
      .map(([name, bytes]) => ({ name, bytes }))
      .sort((a, b) => b.bytes - a.bytes),
    includedRepositories,
    totalRepositories: repositories.length,
    partial,
  };
}

async function fetchPublicContributionCalendar(token, onResponse) {
  if (!token) {
    return { calendar: null, unavailableReason: 'Set a server-side public-only GitHub token to load the contribution calendar.' };
  }

  try {
    const { headers: userHeaders } = await fetchGitHub(`${API_BASE}/user`, token, onResponse);
    const scopes = (userHeaders.get('x-oauth-scopes') || '').toLowerCase().split(',').map((scope) => scope.trim());
    if (scopes.includes('read:user') || scopes.includes('user')) {
      return { calendar: null, unavailableReason: 'The configured token can read private contribution counts, so the calendar is hidden to keep this view public-only.' };
    }

    const now = new Date();
    const from = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
    const to = now.toISOString();
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        ...headersForGitHub(token),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `query PublicContributionCalendar($login: String!, $from: DateTime!, $to: DateTime!) {
          user(login: $login) {
            contributionsCollection(from: $from, to: $to) {
              restrictedContributionsCount
              contributionCalendar {
                totalContributions
                months { name year firstDay totalWeeks }
                weeks { firstDay contributionDays { date contributionCount weekday contributionLevel } }
              }
            }
          }
        }`,
        variables: { login: USERNAME, from, to },
      }),
      signal: AbortSignal.timeout(12_000),
    });
    onResponse?.(response);
    if (!response.ok) throw new GitHubApiError(`GitHub GraphQL returned ${response.status}.`, response.status);
    const result = await response.json();
    const collection = result.data?.user?.contributionsCollection;
    if (result.errors?.length || !collection) throw new Error('GitHub contribution calendar is unavailable.');
    if (collection.restrictedContributionsCount > 0) {
      return { calendar: null, unavailableReason: 'The calendar includes restricted contributions and is hidden in this public dashboard.' };
    }

    const calendar = collection.contributionCalendar;
    const days = calendar.weeks.flatMap((week) => week.contributionDays);
    return {
      calendar: {
        totalContributions: calendar.totalContributions,
        days,
        weeks: calendar.weeks.map((week) => week.contributionDays),
        maxDailyContributions: Math.max(1, ...days.map((day) => day.contributionCount)),
        months: calendar.months.map((month) => ({
          name: month.name,
          year: month.year,
          firstDay: month.firstDay,
          totalWeeks: month.totalWeeks,
          weekIndex: calendar.weeks.findIndex((week) => week.contributionDays.some((day) => day.date === month.firstDay)),
        })),
        mostActiveDay: days.reduce((best, day) => (!best || day.contributionCount > best.contributionCount ? day : best), null),
      },
      unavailableReason: null,
    };
  } catch (error) {
    return {
      calendar: null,
      unavailableReason: error instanceof GitHubApiError && error.status === 429
        ? 'GitHub rate limits prevented loading the public contribution calendar.'
        : 'A public-only contribution calendar is unavailable from GitHub right now.',
    };
  }
}

function buildSanitizedData(profile, repositories, repoComplete, events, languageData, contributionData, rateLimitRemaining, warnings) {
  const stars = repositories.reduce((sum, repository) => sum + repository.stars, 0);
  const forks = repositories.reduce((sum, repository) => sum + repository.forks, 0);
  const totalPublicRepositories = Number(profile.public_repos) || repositories.length;
  return {
    profile: {
      login: USERNAME,
      name: profile.name || profile.login,
      avatarUrl: safeUrl(profile.avatar_url),
      url: `https://github.com/${USERNAME}`,
      publicRepositories: totalPublicRepositories,
      followers: Number(profile.followers) || 0,
      following: Number(profile.following) || 0,
      createdAt: profile.created_at,
    },
    statistics: {
      publicRepositories: totalPublicRepositories,
      stars: repoComplete ? stars : null,
      forks: repoComplete ? forks : null,
      followers: Number(profile.followers) || 0,
      publicContributions: contributionData.calendar?.totalContributions ?? null,
    },
    repositories,
    repositoriesComplete: repoComplete,
    languages: languageData.languages,
    languageCoverage: {
      includedRepositories: languageData.includedRepositories,
      totalRepositories: totalPublicRepositories,
      partial: languageData.partial || !repoComplete || languageData.includedRepositories < totalPublicRepositories,
    },
    contributionCalendar: contributionData.calendar,
    contributionUnavailableReason: contributionData.unavailableReason,
    events,
    fetchedAt: new Date().toISOString(),
    rateLimitRemaining,
    warnings,
  };
}

async function fetchDashboardData() {
  const token = process.env.GITHUB_PUBLIC_TOKEN || '';
  const warnings = [];
  let rateLimitRemaining = null;
  const observeResponse = (response) => {
    const remaining = Number(response.headers.get('x-ratelimit-remaining'));
    if (Number.isFinite(remaining)) rateLimitRemaining = rateLimitRemaining === null ? remaining : Math.min(rateLimitRemaining, remaining);
  };

  const [{ data: profile }, repoResult, eventsResult] = await Promise.all([
    fetchGitHub(`${API_BASE}/users/${USERNAME}`, token, observeResponse),
    fetchAllRepositories(token, observeResponse),
    fetchGitHub(`${API_BASE}/users/${USERNAME}/events/public?per_page=30`, token, observeResponse)
      .then(({ data }) => ({ data, error: null }))
      .catch((error) => ({ data: [], error })),
  ]);

  const { repositories, complete: repoComplete } = repoResult;
  const events = eventsResult.data.map(sanitizeEvent).filter(Boolean);
  const [languageData, contributionData] = await Promise.all([
    fetchLanguageTotals(repositories, token, observeResponse),
    fetchPublicContributionCalendar(token, observeResponse),
  ]);

  if (languageData.partial || !repoComplete || languageData.includedRepositories < Number(profile.public_repos)) warnings.push(`Language totals include ${languageData.includedRepositories} of ${Number(profile.public_repos) || repositories.length} public repositories.`);
  if (!repoComplete) warnings.push('The public repository list was capped at 1,000 repositories.');
  if (eventsResult.error) warnings.push('Recent public activity could not be refreshed.');
  else if (eventsResult.data.length === 0) warnings.push('No recent public activity is available.');

  return buildSanitizedData(profile, repositories, repoComplete, events, languageData, contributionData, rateLimitRemaining, warnings);
}

function sendJson(response, status, body, cacheHeader, dataCache) {
  response.status(status);
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', cacheHeader);
  response.setHeader('X-GitHub-Dashboard-Cache', dataCache);
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Vary', 'Accept-Encoding');
  response.json(body);
}

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return sendJson(response, 405, { error: 'Method not allowed.' }, 'no-store', 'BYPASS');
  }

  const forceRefresh = new URL(request.url, 'https://portfolio.invalid').searchParams.get('refresh') === '1';
  const cached = globalThis[CACHE_KEY];
  const cacheHeader = forceRefresh
    ? 'no-store'
    : `public, max-age=0, s-maxage=${Math.floor(CACHE_TTL_MS / 1000)}, stale-while-revalidate=3600`;

  if (!forceRefresh && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return sendJson(response, 200, { ...cached.data, cacheState: 'cached' }, cacheHeader, 'HIT');
  }

  try {
    const data = await fetchDashboardData();
    globalThis[CACHE_KEY] = { data, cachedAt: Date.now() };
    return sendJson(response, 200, { ...data, cacheState: forceRefresh ? 'refreshed' : 'fresh' }, cacheHeader, forceRefresh ? 'REFRESH' : 'MISS');
  } catch (error) {
    const stale = globalThis[CACHE_KEY];
    if (stale) {
      const staleData = {
        ...stale.data,
        cacheState: 'stale',
        stale: true,
        warning: 'GitHub could not be reached. Showing the last successful public data sync.',
      };
      return sendJson(response, 200, staleData, forceRefresh ? 'no-store' : cacheHeader, 'STALE');
    }

    const status = error.status === 429 ? 429 : 502;
    if (error.retryAfter) response.setHeader('Retry-After', String(error.retryAfter));
    return sendJson(response, status, {
      error: status === 429 ? `GitHub rate limit reached.${error.retryAfter ? ` Retry in about ${error.retryAfter} seconds.` : ' Try again after the cooldown.'}` : 'GitHub public data is temporarily unavailable.',
      retryAfter: error.retryAfter || null,
    }, 'no-store', 'ERROR');
  }
}
