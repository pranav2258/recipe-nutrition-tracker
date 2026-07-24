# Recipe Nutrition Tracker

A small full-stack app for logging recipes and getting an automatic nutrition
breakdown, paired with a full Playwright + TypeScript regression suite
(E2E, API, validation, and CI).

- **App**: Next.js 15 (App Router) + React 19 + TypeScript, Prisma + PostgreSQL, cookie/JWT auth
- **Tests**: Playwright — E2E across Chromium/Firefox/WebKit, API-level tests,
  negative/boundary cases, row-level data isolation checks
- **CI**: GitHub Actions — spins up Postgres, runs migrations, runs the full
  suite on every PR and push to `main`

## Features

- Email/password signup & login (bcrypt + signed JWT session cookie)
- Create recipes from a list of ingredients (name + grams)
- Automatic nutrition calculation (calories/protein/carbs/fat) — tries the
  USDA FoodData Central API if `USDA_API_KEY` is set, otherwise falls back to
  a small built-in lookup table so behavior is deterministic in CI/demos
- Weekly meal planner (assign a recipe to each day)
- Per-user data isolation (a user can't read or delete another user's recipes)

## Getting started locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Set up Postgres**

   Easiest path: create a free project at [supabase.com](https://supabase.com)
   and copy its connection string. Or run Postgres locally / via Docker.

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   # then edit .env with your DATABASE_URL and a random JWT_SECRET
   # generate a secret with: openssl rand -base64 32
   ```

4. **Create the database schema**

   ```bash
   npx prisma migrate dev --name init
   ```

5. **Run the app**

   ```bash
   npm run dev
   ```

   Visit http://localhost:3000.

## Running the tests

The Playwright config boots the app itself (`webServer`), so you just need a
reachable `DATABASE_URL` first.

```bash
npx playwright install     # first time only, installs browser binaries
npm test                   # runs everything: E2E + API, all 3 browsers
npm run test:e2e           # E2E only
npm run test:api           # API only
```

View the HTML report after a run:

```bash
npx playwright show-report
```

## CI

`.github/workflows/tests.yml` runs on every pull request and push to `main`:
it spins up a disposable Postgres service container, applies migrations,
installs Playwright's browsers, and runs the full suite. The HTML report is
uploaded as a build artifact whether the run passes or fails.

To use it on your own fork/repo, no extra secrets are needed — the workflow
uses a throwaway local Postgres container and a dummy `JWT_SECRET`, not your
real database.

## Deploying

The app deploys cleanly to Vercel:

```bash
npm i -g vercel
vercel
```

In the Vercel project settings, set `DATABASE_URL` and `JWT_SECRET` as
environment variables (point `DATABASE_URL` at your production Postgres/
Supabase instance), then run `npx prisma migrate deploy` against that
database once before your first deploy.

## Project structure

```
src/app/            Pages and API routes (App Router)
src/lib/             Auth, DB client, nutrition engine
prisma/schema.prisma Database schema
tests/e2e/           Playwright end-to-end specs
tests/api/           Playwright API-level specs
.github/workflows/   CI pipeline
```
