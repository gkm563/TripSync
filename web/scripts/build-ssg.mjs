import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const siteDir = path.join(root, 'src', 'site');

const SITE_ORIGIN = 'https://gkm563.github.io';
const SITE_BASE = '/TripSync';
const SITE_URL = `${SITE_ORIGIN}${SITE_BASE}/`;
const TODAY = '2026-12-10';

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const pages = readJson(path.join(siteDir, 'pages.json'));
const redirects = readJson(path.join(siteDir, 'redirects.json'));
const screenshots = readJson(path.join(siteDir, 'screenshots.json'));

const ssrEntry = ['entry-server.js', 'entry-server.mjs']
  .map((name) => path.join(ssrDir, name))
  .find((file) => fs.existsSync(file));

if (!ssrEntry) {
  throw new Error('SSR bundle not found. Run "npm run build:ssr" first.');
}

const templatePath = path.join(dist, 'index.html');
if (!fs.existsSync(templatePath)) {
  throw new Error('Client build not found. Run "npm run build:client" first.');
}

const template = fs.readFileSync(templatePath, 'utf8');
const { render, headFor } = await import(pathToFileURL(ssrEntry).href);

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const safeJson = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

const absolute = (pathname) => (pathname === '/' ? SITE_URL : `${SITE_URL}${pathname.replace(/^\//, '')}`);

const stripMeta = (html) =>
  html
    .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/?>\s*/i, '')
    .replace(/<link\s+rel="canonical"[\s\S]*?\/?>\s*/i, '')
    .replace(/<meta\s+name="robots"[\s\S]*?\/?>\s*/i, '');

const buildHead = ({ title, description, canonical, robots, schemas = [], preloads = [], extra = [] }) => {
  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
    `<meta name="author" content="Gautam Kumar Maurya" />`,
    `<meta name="application-name" content="TripSync" />`,
    `<meta name="apple-mobile-web-app-title" content="TripSync" />`,
    `<meta name="apple-mobile-web-app-capable" content="yes" />`,
    `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />`,
  ];

  if (canonical) tags.push(`<link rel="canonical" href="${escapeHtml(canonical)}" />`);

  tags.push(
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="TripSync" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  if (canonical) tags.push(`<meta property="og:url" content="${escapeHtml(canonical)}" />`);
  tags.push(
    `<meta property="og:image" content="${SITE_URL}og.png" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="TripSync — group trips, one shared ledger" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:image" content="${SITE_URL}og.png" />`,
    `<meta name="twitter:image:alt" content="TripSync — group trips, one shared ledger" />`
  );

  for (const preload of preloads) tags.push(preload);
  for (const line of extra) tags.push(line);

  if (schemas.length) {
    tags.push(
      `<script type="application/ld+json" id="tripsync-page-schema">${safeJson(schemas)}</script>`
    );
  }

  return tags.join('\n    ');
};

const pageFromTemplate = ({ head, body }) => {
  const withBody = body
    ? template.replace(/<div id="root"><\/div>/i, `<div id="root">${body}</div>`)
    : template;
  return stripMeta(withBody).replace(/<\/head>/i, `  ${head}\n  </head>`);
};

const writePage = (route, html) => {
  const clean = route === '/' ? '' : route.replace(/^\/+|\/+$/g, '');
  const dir = clean ? path.join(dist, ...clean.split('/')) : dist;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
};

const heroScreens = [540, 810, 1080]
  .map((width) => `${SITE_BASE}/screens/07-settlement-${width}.webp ${width}w`)
  .join(', ');

const homePreload = `<link rel="preload" as="image" href="${SITE_BASE}/screens/07-settlement-810.webp" imagesrcset="${heroScreens}" imagesizes="(max-width: 720px) 280px, 340px" fetchpriority="high" />`;

let renderedCount = 0;

for (const page of pages) {
  const url = `${SITE_BASE}${page.path === '/' ? '/' : page.path}`;
  const body = render(url);
  const meta = headFor(page.key, page.path);
  const head = buildHead({
    ...meta,
    schemas: meta.schemas,
    preloads: page.key === 'home' ? [homePreload] : [],
  });
  writePage(page.path, pageFromTemplate({ head, body }));
  renderedCount += 1;
  console.log(`prerendered ${page.path} (${body.length.toLocaleString()} chars)`);
}

const appMeta = headFor('app', '/app/', {
  title: 'TripSync Web Dashboard — Sign In',
  description: 'Sign in to the TripSync web dashboard with Google or email to create trips, approve shared expenses and settle up.',
  noindex: true,
  schemas: [],
});
const appHead = buildHead({
  ...appMeta,
  preloads: [
    `<link rel="preconnect" href="https://identitytoolkit.googleapis.com" crossorigin />`,
    `<link rel="preconnect" href="https://firestore.googleapis.com" crossorigin />`,
  ],
});
writePage('/app/', pageFromTemplate({ head: appHead }));

const resetHead = buildHead({
  ...headFor('app', '/reset/', {
    title: 'Reset your TripSync password',
    description: 'Choose a new password for your TripSync account.',
    noindex: true,
    schemas: [],
  }),
  preloads: [
    `<link rel="preconnect" href="https://identitytoolkit.googleapis.com" crossorigin />`,
    `<link rel="preconnect" href="https://firestore.googleapis.com" crossorigin />`,
  ],
});
writePage('/reset/', pageFromTemplate({ head: resetHead }));

const notFoundBody = render(`${SITE_BASE}/404/`);
const notFoundHead = buildHead({
  title: 'Page not found — TripSync',
  description: 'That page is not part of TripSync. Head back to the group trip ledger, download the Android app or contact the developer.',
  robots: 'noindex, nofollow',
  schemas: [],
});
const notFoundHtml = pageFromTemplate({ head: notFoundHead, body: notFoundBody });
fs.writeFileSync(path.join(dist, '404.html'), notFoundHtml);
console.log('wrote 404.html');

const realPaths = new Set(pages.map((page) => page.path.replace(/^\/+|\/+$/g, '')));

for (const { from, to } of redirects) {
  const clean = from.replace(/^\/+|\/+$/g, '');
  if (!clean || realPaths.has(clean)) continue;
  if (`/${clean}/` === to) continue;

  const destination = `${SITE_BASE}${to}`;
  const canonical = absolute(to);
  const html = `<!doctype html>
<html lang="en-IN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Redirecting to TripSync</title>
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <meta http-equiv="refresh" content="0; url=${escapeHtml(destination)}" />
    <link rel="icon" type="image/png" sizes="32x32" href="${SITE_BASE}/favicon-32.png" />
    <script>window.location.replace(${JSON.stringify(destination)});</script>
    <style>
      body{margin:0;min-height:100vh;display:grid;place-items:center;background:#070b16;color:#f8fafc;font:16px/1.6 system-ui,sans-serif}
      a{color:#5eead4}
    </style>
  </head>
  <body>
    <main>
      <p>This page has moved to <a href="${escapeHtml(destination)}">${escapeHtml(destination)}</a>.</p>
    </main>
  </body>
</html>
`;
  const dir = path.join(dist, ...clean.split('/'));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (page) => `  <url>
    <loc>${escapeHtml(absolute(page.path))}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority.toFixed(1)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);

const robots = `# TripSync — https://gkm563.github.io/TripSync/
User-agent: *
Allow: /
Disallow: ${SITE_BASE}/app/
Disallow: ${SITE_BASE}/reset/

Sitemap: ${SITE_URL}sitemap.xml
`;
fs.writeFileSync(path.join(dist, 'robots.txt'), robots);

const shotFor = (id, width) => {
  const meta = screenshots.find((shot) => shot.id === id) ?? screenshots[0];
  return `{
      "src": "${SITE_BASE}/screens/${meta.id}-${width}.webp",
      "sizes": "${width}x${Math.round((width * meta.height) / meta.width)}",
      "type": "image/webp",
      "form_factor": "narrow",
      "label": "TripSync ${meta.id.replace(/^\d+-/, '').replace(/-/g, ' ')} screen"
    }`;
};

const manifest = {
  id: `${SITE_BASE}/`,
  name: 'TripSync — Group trip ledger',
  short_name: 'TripSync',
  description:
    'Track who paid for the group, approve expenses together and settle in one tap. Free, with no ads and no admin portal.',
  lang: 'en-IN',
  dir: 'ltr',
  start_url: `${SITE_BASE}/`,
  scope: `${SITE_BASE}/`,
  display: 'standalone',
  orientation: 'portrait-primary',
  background_color: '#070b16',
  theme_color: '#070b16',
  categories: ['finance', 'travel', 'productivity'],
  icons: [
    { src: `${SITE_BASE}/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${SITE_BASE}/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
  ],
  screenshots: [
    JSON.parse(shotFor('06-dashboard', 810)),
    JSON.parse(shotFor('07-settlement', 810)),
  ],
  shortcuts: [
    {
      name: 'Download for Android',
      short_name: 'Download',
      url: `${SITE_BASE}/download/`,
    },
    {
      name: 'Open web dashboard',
      short_name: 'Dashboard',
      url: `${SITE_BASE}/app/`,
    },
  ],
};

fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`);
fs.writeFileSync(path.join(dist, '.nojekyll'), '');

console.log(`${renderedCount} marketing pages, app/reset shells, 404, redirects, sitemap, robots and manifest written.`);
