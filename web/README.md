# TripSync web

The TripSync website and web dashboard, served at
https://gkm563.github.io/TripSync/.

- Marketing pages are prerendered to static HTML at build time (SEO, canonicals,
  JSON-LD, sitemap, redirects).
- The dashboard under `/app/` is a client-rendered SPA backed by Firebase Auth
  and Firestore.

## Development

```bash
npm install
cp .env.example .env   # fill in the Firebase web config locally
npm run dev
```

## Build

```bash
npm run build   # assets -> client -> SSR bundle -> prerendered pages
npm run preview
```

Set `VITE_FIREBASE_*` (see `.env.example`) before building; the Firebase web
config is compiled into the client bundle (the values are public client
identifiers, protected by Firestore rules).

## Deploy

The built `dist/` is published to the `gh-pages` branch:

```bash
npm run deploy
```

`deploy` publishes `dist/` as the site root; keep the sibling `/learning-os/`
folder on that branch when deploying other apps.
