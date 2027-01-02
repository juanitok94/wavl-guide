# AGENTS.md

Notes for any coding agent (Codex, Claude Code or a person). Written Jan 1, 2027.

Haywood Hopper: walking passport for Haywood Road, West Asheville. The original of the passport family.

Read CLAUDE.md and README.md first. CLAUDE.md applies to every agent, not only Claude. Where it disagrees with this file on addresses or versions, check the code.

## Where it runs

- Live: https://wavl-guide.vercel.app
- Vercel: project wavl-guide (team john-keans-projects)
- Deploy: a push to main is a production deploy.
- Custom domains: peachykeandev.com DNS is at Wix. Add the domain in Vercel (Project, Settings, Domains), then add the CNAME Vercel shows in Wix DNS.

## Commands

- npm ci (install from the lock file)
- npm run dev (next dev)
- npm run build (next build)
- npm run lint (eslint)
- npx tsc --noEmit (type check)

There is no unit test suite. Before pushing: build, then look at it at phone width (about 390px).

## Content

Place content lives in data files, not in components:

- src/data/badges.json
- src/data/layers.json
- src/data/shops.json
- src/data/trivia.json

## Working rules

- This GitHub repo is the source of truth for code. ChatGPT/Codex and Claude both keep this file current; work that exists only in a chat or on one machine is not done.
- Get John's yes before pushing a visible change to a live site.
- Pull before you start and push small commits. Only one agent works in a repo at a time.
- Never fill in a place fact (address, hours, coordinates) from memory. Use the business's own page and record source and date.
- Do not label maps or pages as samples or demos with a "sample" badge. Keep existing not-affiliated lines.
- Keep any noindex setting until John says to launch.
- Phone first. Where a repo has its own colors and fonts, keep them.
- Never commit keys, passwords or .env files. Values live in the Vercel, Supabase or Render dashboards.
- If you change how this repo builds or deploys, update this file.
