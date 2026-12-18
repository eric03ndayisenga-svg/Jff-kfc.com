# KFC Crispy Kitchen — GitHub & Render Publish Guide

This Slim package (`kfc-github-render.zip`) contains everything required to publish **KFC Crispy Kitchen & Express Delivery** (React + TypeScript + Vite frontend + Express API & SSE backend) on **GitHub** and **Render** with external/public data visibility enabled.

## 1. Easy GitHub → Render Blueprint Publish (Recommended)
1. **Unzip `kfc-github-render.zip`** on your computer or phone.
2. **Upload the extracted files to GitHub** (`src/`, `public/`, `server.ts`, `package.json`, `render.yaml`, `index.html`, `.env.example`, `.gitignore`) into the root of your GitHub repository (using **Add file → Upload files** on GitHub.com or `git push`).
3. On **Render.com**:
   - Click **New + → Blueprint**.
   - Connect and select your GitHub repository.
   - Render automatically detects `render.yaml`, sets Node `22.22.0`, builds the app, generates `KFC_SESSION_SECRET`, and deploys automatically whenever you push to GitHub (`autoDeploy: true`).
4. **Manual Web Service (Alternative):**
   - **Runtime:** `Node`
   - **Build Command:** `npm install --include=dev --no-audit --no-fund && npm run build`
   - **Start Command:** `NODE_ENV=production npm start`
   - **Health Check Path:** `/api/health`

## 2. Admin Panel Credentials
- **Admin Phone:** `0798751223`
- **Admin Password:** `123456` (can be overridden in Render **Environment** via `KFC_ADMIN_PASS_OVERRIDE`)

## 3. External / Public Data & Persistence on Render
- **Public & External Endpoints (CORS enabled for external callers):**
  - `GET /api/health` — Render health check & live status
  - `GET /api/bootstrap` — VIP products catalog & Pay Code (`1299119`) settings
  - `GET /api/public/feed` — Public live JSON feed (products, Pay Code, member count, recent live activity)
  - `GET /api/live-activity` — Live deposits & withdrawals feed
- **Zero-Data-Loss Persistence on Render Free Plan (Recommended & Free):**
  - Create a secret GitHub Gist containing an empty `{}` file named `kfc-db.json` and a GitHub Personal Access Token (`gist` scope), then set `KFC_GITHUB_GIST_ID` and `KFC_GITHUB_TOKEN` in Render **Environment**. The server automatically backs up every change to your Gist and restores all members, balances, deposits, and settings on any Render restart or redeploy.
  - **Alternatives:** Attach a Render Disk and set `KFC_DATA_DIR=/var/data`, **or** use **Admin Panel → Backup (.json)** / **Restore JSON**, **or** set `KFC_BOOTSTRAP_STATE_URL` in Render Environment.

## 4. UptimeRobot Setup (Keep Render Free Plan Awake 24/7)
Render Free Web Services sleep after 15 minutes without traffic. Add a free monitor on **UptimeRobot.com**:
1. Click **+ Add New Monitor** → **HTTP(s)**.
2. **Friendly Name:** `KFC Kitchen`
3. **URL (or IP):** `https://YOUR-SERVICE.onrender.com/api/health` (or `/ping` / `/healthz`)
4. **Monitoring Interval:** `5 minutes`
5. Save — UptimeRobot supports both `HEAD` and `GET` on `/api/health`, `/ping`, `/healthz`, and `/` with HTTP `200 OK` and `no-store` cache headers.
