# Nguyen Hoang Vu — AI Engineer Portfolio

Personal freelance landing page built with **React**, **Vite**, **TypeScript**, and **Three.js**, featuring trilingual support (`EN` / `VI` / `ZH`), an interactive 3D neural network image classification stage, and zero-cost 24/7 static hosting support for **GitHub Pages** and **Vercel**.

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Deploy 24/7 on GitHub Pages (Free)

This repo includes a ready-to-use workflow at `.github/workflows/deploy.yml` and relative asset paths (`base: "./"` in `vite.config.ts`) so it works on both `https://<username>.github.io/<repo>/` and custom domains.

1. Create a new repository on GitHub (e.g. `vu-ai`).
2. Add it as your remote and push `main`:
   ```bash
   git add .
   git commit -m "Redesign portfolio with React, Vite, and Three.js"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. The workflow builds and publishes `./dist` automatically on every push to `main`.

## Deploy 24/7 on Vercel (Free)

This repo includes `vercel.json` preconfigured for Vite.

1. Push this repository to GitHub (steps 1–2 above).
2. Go to [vercel.com/new](https://vercel.com/new), import your GitHub repository, and click **Deploy**.
3. Every push to `main` automatically rebuilds and updates your live site with HTTPS and global CDN caching.

## Contact Inquiries (Vercel Serverless API + Supabase) & Anti-Spam / DDoS Protection

The **Contact / Discuss a project** form sends requests only to `POST /api/inquiry` (a Vercel Serverless Function in `api/inquiry.ts`). **No Supabase URL, API key, or database password is ever bundled into the browser JS or committed to Git.**

> **Note:** GitHub Pages is static-only and cannot execute `api/inquiry.ts`. Deploy on **Vercel** so every `git push` to `main` automatically deploys both the Vite frontend and `/api/inquiry` together.

### Setup Steps

1. Apply `supabase/schema.sql` once in the Supabase SQL Editor.
2. In Vercel (**Project Settings → Environment Variables**), add:
   - `SUPABASE_URL` = your Supabase project URL (`https://<project-ref>.supabase.co`)
   - `SUPABASE_API_KEY` = your Supabase key (never prefix with `VITE_`)
   - *(Optional)* `ALLOWED_ORIGINS` = comma-separated extra allowed origins/hosts
3. Redeploy on Vercel (automatic on every push to `main`).

### Active 3-Layer Defense-in-Depth

- **Layer 1 — Frontend (`src/components/Contact.tsx` + `src/lib/inquiry.ts`)**
  - Zero Supabase URLs or keys exposed in client bundles.
  - Hidden honeypot field (`website`) to silently drop naive automated bots.
  - Minimum fill-time check (`1.5s`) after mount against instant submissions.
  - `60s` client-side cooldown stored in `localStorage`.
- **Layer 2 — Vercel Serverless Proxy (`api/inquiry.ts`)**
  - Server-side `SUPABASE_URL` and `SUPABASE_API_KEY` environment variables.
  - `Origin` header validation, `8KB` request body cap, and strict field validation.
  - In-memory IP sliding-window burst limiter (`5` requests / `10 min` / IP).
  - Hashes client IP with SHA-256 (`ip_hash`) before forwarding to Postgres (raw IPs are never stored).
- **Layer 3 — Database (`supabase/schema.sql`)**
  - Row Level Security (RLS) with column-level **INSERT-only** privileges for `anon`/`authenticated` (no public `SELECT`, `UPDATE`, or `DELETE`).
  - `CHECK` constraints enforcing field lengths, email format, allowed languages (`en`, `vi`, `zh`), and `ip_hash` length.
  - Global circuit breaker trigger: max **20 inquiries / hour** and **100 inquiries / day** across the entire table to cap flood/storage abuse.
  - Persistent per-IP-hash rate limit: max **5 inquiries / IP hash / hour**.
  - Per-email rate limit: max **3 inquiries / email / hour**.
  - Duplicate guard: blocks identical `(email + brief)` submissions within **10 minutes**.
