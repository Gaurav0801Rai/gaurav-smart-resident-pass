# Backend — Smart Resident Pass API

Standalone Node.js + Express + Drizzle + Postgres backend. No monorepo, no workspace — `cd` in, install, run.

---

## Layout

```
backend/
├── src/
│   ├── index.ts            entry — reads PORT, starts server
│   ├── app.ts              express app, cors, pino-http, /api router mount
│   ├── routes/
│   │   ├── index.ts        mounts all sub-routers
│   │   ├── health.ts       GET /api/healthz
│   │   ├── visitor-passes.ts   visitor pass CRUD + state machine
│   │   ├── complaints.ts       complaint CRUD + admin updates
│   │   └── dashboard.ts        resident / admin / guard summaries
│   ├── db/
│   │   ├── index.ts        drizzle + pg.Pool, reads DATABASE_URL
│   │   └── schema/
│   │       ├── index.ts
│   │       ├── visitor-passes.ts
│   │       └── complaints.ts
│   ├── schemas/
│   │   └── index.ts        zod schemas for request/response validation
│   └── lib/
│       └── logger.ts       pino logger (pretty in dev, json in prod)
├── drizzle.config.ts       drizzle-kit config (schema path + DATABASE_URL)
├── tsconfig.json
├── package.json
├── .env.example            copy to .env, fill in values
└── .gitignore
```

---

## Quick start (local dev)

```bash
cd exports/backend
cp .env.example .env       # then edit .env with your local Postgres URL
npm install                # or pnpm install / yarn — no workspace required
npm run db:push            # creates tables in the DB pointed at by DATABASE_URL
npm run dev                # tsx watch — restarts on file change
```

Then:

```bash
curl http://localhost:5000/api/healthz
```

---

## Required environment variables

| Var | Required | Example |
|---|---|---|
| `PORT` | yes | `5000` |
| `DATABASE_URL` | yes | `postgresql://user:pass@host:5432/dbname` |
| `NODE_ENV` | recommended | `production` |
| `LOG_LEVEL` | optional | `info` (default) |
| `CORS_ORIGIN` | optional | `https://yourapp.vercel.app,https://yourdomain.com` (comma-separated). Unset = allow all (dev only). |

---

## Deployment — Ubuntu server + Nginx + PM2

End-to-end guide for a fresh Ubuntu 22.04 / 24.04 box (EC2, DigitalOcean, Hetzner, etc.).

### What you'll install on the server

| Software | Why |
|---|---|
| **Node.js 20+** | Runtime |
| **PostgreSQL 16** | Database (or use Neon / RDS / Supabase instead) |
| **Nginx** | TLS termination + reverse proxy → Node on `:5000` |
| **PM2** | Keeps Node alive, auto-restarts, starts on boot |
| **Certbot** | Free Let's Encrypt TLS cert |
| **git** | To pull the code |

### 1. SSH in and update

```bash
ssh ubuntu@your-server-ip
sudo apt update && sudo apt upgrade -y
sudo apt install -y build-essential git curl ufw
```

### 2. Firewall

Allow SSH + HTTP/HTTPS only. Don't expose Node's port 5000 directly.

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

### 3. Install Node.js 20

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # v20.x
```

### 4. Install PM2

```bash
sudo npm install -g pm2
```

### 5. Install Nginx

```bash
sudo apt install -y nginx
sudo systemctl enable --now nginx
```

### 6. Install Postgres (skip if using a managed DB)

```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable --now postgresql

sudo -u postgres psql <<'SQL'
CREATE USER srp_app WITH PASSWORD 'CHANGE_ME_STRONG_PASSWORD';
CREATE DATABASE smart_resident_pass OWNER srp_app;
GRANT ALL PRIVILEGES ON DATABASE smart_resident_pass TO srp_app;
SQL
```

> **Recommendation:** for anything beyond a hobby deployment, use **Neon** or **RDS** instead of Postgres on the same box. Backups, point-in-time recovery, no disk-full surprises.

### 7. Deploy the app

```bash
sudo mkdir -p /var/www && sudo chown $USER:$USER /var/www
cd /var/www
git clone https://github.com/<your-user>/Smart-Resident-Pass.git
cd Smart-Resident-Pass/exports/backend

npm install --omit=optional
```

### 8. Set environment variables

```bash
cp .env.example .env
nano .env
```

Set at minimum:

```
PORT=5000
DATABASE_URL=postgresql://srp_app:CHANGE_ME_STRONG_PASSWORD@localhost:5432/smart_resident_pass
NODE_ENV=production
CORS_ORIGIN=https://yourapp.vercel.app
```

### 9. Push the database schema

```bash
set -a; source .env; set +a
npm run db:push
```

This creates the `visitor_passes` and `complaints` tables.

### 10. Start with PM2

```bash
sudo mkdir -p /var/log/gaurav-srp-api && sudo chown $USER:$USER /var/log/gaurav-srp-api

pm2 start npm \
  --name gaurav-srp-api \
  --cwd /var/www/Smart-Resident-Pass/exports/backend \
  --output /var/log/gaurav-srp-api/out.log \
  --error /var/log/gaurav-srp-api/error.log \
  -- run start

pm2 save
pm2 startup systemd -u $USER --hp $HOME   # follow the printed sudo command
```

Verify:

```bash
pm2 status
curl http://localhost:5000/api/healthz
```

---

## Nginx reverse proxy + TLS

### Server block

Create `/etc/nginx/sites-available/gaurav-srp-api`:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        proxy_pass         http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header   Host              $host;
        proxy_set_header   X-Real-IP         $remote_addr;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }

    client_max_body_size 10m;
}
```

Enable + reload:

```bash
sudo ln -s /etc/nginx/sites-available/gaurav-srp-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Point `api.yourdomain.com` DNS A record at the server's public IP.

### TLS with Let's Encrypt

```bash
sudo snap install --classic certbot
sudo ln -s /snap/bin/certbot /usr/bin/certbot
sudo certbot --nginx -d api.yourdomain.com
```

Certbot rewrites the server block to add 443 + redirect and sets up auto-renewal.

```bash
curl https://api.yourdomain.com/api/healthz
```

---

## Deploying updates

```bash
cd /var/www/Smart-Resident-Pass
git pull
cd exports/backend
npm install --omit=optional
# If schema changed:
set -a; source .env; set +a
npm run db:push
# Always:
pm2 restart gaurav-srp-api
```

---

## Operations

```bash
pm2 status
pm2 logs gaurav-srp-api --lines 200
pm2 restart gaurav-srp-api
pm2 monit                         # live cpu/mem

sudo systemctl status nginx
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

sudo -u postgres psql smart_resident_pass
```

---

## Backups (if Postgres is on the same box)

```bash
sudo mkdir -p /var/backups/srp && sudo chown postgres:postgres /var/backups/srp
sudo crontab -u postgres -e
```

Add:

```
0 3 * * * pg_dump -Fc smart_resident_pass > /var/backups/srp/srp-$(date +\%F).dump && find /var/backups/srp -mtime +14 -delete
```

For real production, ship dumps off-box (S3, etc.).

---

## Known gaps to address before going live

1. **No real auth.** The frontend stores role in `localStorage`; the API has zero auth/authorization. Anyone who finds the API URL can read/write all data. Add session cookies or JWT before exposing real data.
2. **No rate limiting.** Consider `express-rate-limit` or Nginx `limit_req`.
3. **CORS** — set `CORS_ORIGIN` env var to lock down to your Vercel domain.
