# Frontend — Smart Resident Pass

Standalone Vite + React SPA. No monorepo, no workspace.

---

## Layout

```
frontend/
├── src/
│   ├── main.tsx          entry — reads VITE_API_BASE_URL, mounts App
│   ├── App.tsx           wouter routes for resident / guard / admin
│   ├── index.css         tailwind + tw-animate-css
│   ├── api-client/       inlined React Query hooks (orval-generated)
│   │   ├── index.ts
│   │   ├── custom-fetch.ts
│   │   └── generated/
│   ├── components/       layouts + Radix-based UI primitives (shadcn)
│   ├── hooks/
│   ├── lib/
│   │   ├── auth-context.tsx   localStorage-backed role/user (no real auth)
│   │   └── utils.ts
│   └── pages/
│       ├── login.tsx
│       ├── not-found.tsx
│       ├── resident/
│       ├── guard/
│       └── admin/
├── public/favicon.svg
├── index.html
├── vite.config.ts
├── vercel.json           SPA catch-all rewrite for deep links
├── tsconfig.json
├── components.json       shadcn config
├── package.json
├── .env.example          copy to .env
└── .gitignore
```

---

## Quick start (local dev)

```bash
cd exports/frontend
cp .env.example .env
# edit .env: VITE_API_BASE_URL=http://localhost:5000

npm install
npm run dev          # http://localhost:5173
```

Backend must be running on the URL you put in `VITE_API_BASE_URL`. See `exports/backend/README.md`.

---

## Environment variables

| Var | Required | Example |
|---|---|---|
| `VITE_API_BASE_URL` | yes (in prod) | `https://api.yourdomain.com` — no trailing slash, no `/api` suffix |

How it's used: `src/main.tsx` reads `VITE_API_BASE_URL` and calls `setBaseUrl(...)` on the custom-fetch client. Generated hooks call paths like `/api/visitor-passes`, and the client prepends the base URL.

If unset, requests go to same-origin (only useful when frontend and backend share a domain, e.g. via Nginx).

---

## Deployment — Vercel

### 1. Push the repo to GitHub

Vercel pulls from GitHub. Make sure this `exports/frontend` folder is committed.

### 2. Create a Vercel project

In the Vercel dashboard → **New Project** → **Import** your GitHub repo.

### 3. Project settings

| Setting | Value |
|---|---|
| **Root Directory** | `exports/frontend` |
| **Framework Preset** | Vite |
| **Build Command** | `npm run build` (default) |
| **Output Directory** | `dist` (default) |
| **Install Command** | `npm install` (default) |

### 4. Environment variables

In **Project Settings → Environment Variables**, add:

```
VITE_API_BASE_URL = https://api.yourdomain.com
```

Set it for **Production**, **Preview**, and **Development** as appropriate.

> Note: `VITE_*` variables are baked into the build at compile time, not read at runtime. Changing the env var requires a redeploy.

### 5. Deploy

Click **Deploy**. Vercel will run `npm install && npm run build` and serve `dist/`. The included `vercel.json` ensures deep links like `/resident/dashboard` rewrite to `/index.html` so refreshes don't 404.

### 6. Backend CORS

On the backend (`exports/backend/.env`), set:

```
CORS_ORIGIN=https://your-vercel-domain.vercel.app
```

…then restart the backend with `pm2 restart gaurav-srp-api`.

---

## Build verification

```bash
npm run typecheck
npm run build
npm run preview   # serves dist on http://localhost:4173
```

---

## Known gaps

- **No real auth.** `src/lib/auth-context.tsx` writes role/user to `localStorage`. Anyone can open DevTools and grant themselves admin. The backend has no auth either. Add real auth before exposing real data.
- **API base URL is baked in at build time.** If you change backends, redeploy.
