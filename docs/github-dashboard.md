# GitHub Dashboard deployment

The dashboard calls the fixed account `boulouizsimohamed-tech` through the Vercel Node function at `/api/github-dashboard`. The function requests public profile, repository, language, and public activity data from GitHub's official APIs, returns a sanitized response, and caches successful data for about 30 minutes. It never accepts a username from the browser and never requests private repository content.

The public REST dashboard works without credentials. To raise the GitHub API rate limit and enable the contribution calendar, add `GITHUB_PUBLIC_TOKEN` in the Vercel project's server-side Environment Variables and redeploy. Do not use a `VITE_` variable name. Keep the token out of `.env` commits, client code, and logs.

Use a fine-grained token restricted to the `boulouizsimohamed-tech` account and public repositories with read-only access. Do not grant private repository access or `read:user`/`user` scope. The API checks classic OAuth scopes and hides the calendar if those user scopes are present. It also omits the calendar when GitHub reports restricted contributions. If a token is absent or GitHub cannot return a public-only calendar, the dashboard shows an honest unavailable message while profile, repositories, language totals, and public events continue to work.

Vercel automatically deploys files in the root `api/` directory as serverless functions; no frontend token or extra runtime dependency is needed.

The “Currently building” card intentionally shows “Not configured” until the portfolio data explicitly names a project. To configure it, set `currentlyBuilding` in `src/data/githubDashboard.js` to an object with `name`, `description`, `technologies` (an array), and optional `logoUrl` and `url` fields. Keep it `null` when no current project has been confirmed; the dashboard does not infer activity from release timestamps.
