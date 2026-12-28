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
