# Smart Resident Pass

Society / visitor-pass management app with three roles: **resident**, **guard**, **admin**.

This repo contains the deployable artifacts split into two standalone projects:

```
backend/    Express 5 + Drizzle ORM + PostgreSQL.
            Runs under PM2 on the prod VM.

frontend/   Vite + React 19 SPA (wouter + TanStack Query + Tailwind v4 + shadcn).
            Built to dist/, served by Nginx on the prod VM.
```

Each folder is self-contained — no monorepo, no pnpm workspace. `cd` in, `npm install`, `npm run …`.

## Live

- Frontend: https://gaurav-smart-resident-pass.ddnsgeek.com
- API:      https://api-gaurav-smart-resident-pass.gleeze.com/api/healthz

Hosted on a single GCP `e2-micro` (free tier) running:
Nginx (TLS via Let's Encrypt) → Node (PM2) → PostgreSQL 16, all on the same VM.

## Local dev

### Backend

```bash
cd backend
cp .env.example .env
# edit .env with a local Postgres URL
npm install
npm run db:push     # create tables
npm run dev         # tsx watch, listens on PORT (default 5000)
```

### Frontend

```bash
cd frontend
# .env.production is committed and used for prod builds.
# For local dev, leave VITE_API_BASE_URL unset — Vite proxies /api/* to localhost:5050.
npm install
npm run dev         # http://localhost:5173
```

## Deploy

See `backend/README.md` for the full Ubuntu/Debian + Nginx + PM2 + Certbot walkthrough.
The `frontend/` README has the equivalent for Vercel-style hosts; the live setup
serves it directly from Nginx on the same VM.

## What's not in the box

- **No real auth.** `frontend/src/lib/auth-context.tsx` stores role in `localStorage`.
  Backend has zero authorization checks. Fine for a demo / portfolio; not for
  exposing real user data.
- **No tests.** Add as needed.
