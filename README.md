# Shaishav Babariya · Game Portfolio

A one-page game portfolio built with React and Vite. Projects are grouped by studio
(tabs) and can be filtered to complete games or architecture work. It supports light
and dark mode and works on phones.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Edit content

All text, links and projects live in `src/data.js`. Cover artwork is in `src/icons.js`,
and colors and layout are in `src/styles.css`.

## Deploy on Vercel

1. Sign in at https://vercel.com with GitHub.
2. Click **Add New… → Project** and import this repository.
3. Vercel detects **Vite**. Keep the defaults: build command `npm run build`,
   output directory `dist`, install command `npm install`.
4. Click **Deploy**. Every push to `main` redeploys the site automatically.
