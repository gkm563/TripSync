import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const root = process.cwd();
const pub = (...p) => path.join(root, 'public', ...p);
const src = (...p) => path.join(root, 'src', ...p);

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });

async function optimizeScreens() {
  const shots = fs.readdirSync(pub('screens')).filter((f) => f.endsWith('.png')).sort();
  const manifest = [];
  for (const file of shots) {
    const id = file.replace(/\.png$/, '');
    const input = pub('screens', file);
    const meta = await sharp(input).metadata();
    for (const width of [540, 810, 1080]) {
      const out = pub('screens', `${id}-${width}.webp`);
      await sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(out);
    }
    manifest.push({ id, width: meta.width, height: meta.height });
  }
  fs.writeFileSync(src('site', 'screenshots.json'), JSON.stringify(manifest, null, 2));
  return manifest;
}

async function buildIcons() {
  const icon = pub('icon.png');
  await sharp(icon).resize(512, 512).png({ compressionLevel: 9 }).toFile(pub('icon-512.png'));
  await sharp(icon).resize(192, 192).png({ compressionLevel: 9 }).toFile(pub('icon-192.png'));
  await sharp(icon).resize(180, 180).png({ compressionLevel: 9 }).toFile(pub('apple-touch-icon.png'));
  await sharp(icon).resize(32, 32).png({ compressionLevel: 9 }).toFile(pub('favicon-32.png'));
  await sharp(icon).resize(48, 48).png({ compressionLevel: 9 }).toFile(pub('favicon-48.png'));
}

async function buildOg() {
  const width = 1200;
  const height = 630;
  const bg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#050914"/>
        <stop offset="55%" stop-color="#0c1530"/>
        <stop offset="100%" stop-color="#062a2b"/>
      </linearGradient>
      <radialGradient id="glow1" cx="18%" cy="12%" r="55%">
        <stop offset="0%" stop-color="#6366f1" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="82%" cy="82%" r="55%">
        <stop offset="0%" stop-color="#14b8a6" stop-opacity="0.42"/>
        <stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#94a3b8" stroke-opacity="0.10" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#bg)"/>
    <rect width="${width}" height="${height}" fill="url(#glow1)"/>
    <rect width="${width}" height="${height}" fill="url(#glow2)"/>
    <rect width="${width}" height="${height}" fill="url(#grid)"/>
    <circle cx="1080" cy="90" r="210" fill="none" stroke="#14b8a6" stroke-opacity="0.25" stroke-width="1.5"/>
    <circle cx="1080" cy="90" r="150" fill="none" stroke="#6366f1" stroke-opacity="0.25" stroke-width="1.5"/>
    <g transform="translate(80,120)">
      <rect x="0" y="0" width="64" height="64" rx="16" fill="#0f172a" stroke="#818cf8" stroke-opacity="0.6"/>
      <path d="M17 36a17 17 0 0 1 28-13" fill="none" stroke="#818cf8" stroke-width="5" stroke-linecap="round"/>
      <path d="M47 26l-8 2 1-9" fill="#818cf8"/>
      <path d="M47 30a17 17 0 0 1-28 13" fill="none" stroke="#2dd4bf" stroke-width="5" stroke-linecap="round"/>
      <path d="M17 40l8-2-1 9" fill="#2dd4bf"/>
      <rect x="27" y="27" width="10" height="10" transform="rotate(45 32 32)" fill="#f8fafc"/>
    </g>
    <text x="158" y="168" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#f8fafc" letter-spacing="-0.5">TripSync</text>
    <text x="80" y="290" font-family="Segoe UI, Arial, sans-serif" font-size="72" font-weight="800" fill="#f8fafc" letter-spacing="-2.5">Group trips.</text>
    <text x="80" y="370" font-family="Segoe UI, Arial, sans-serif" font-size="72" font-weight="800" fill="#5eead4" letter-spacing="-2.5">One shared ledger.</text>
    <text x="82" y="428" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="400" fill="#c7d2fe">Track contributions. Approve as a team. Settle in one tap.</text>
    <g font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="600">
      <rect x="80" y="480" width="150" height="42" rx="21" fill="#ffffff" fill-opacity="0.06" stroke="#94a3b8" stroke-opacity="0.25"/>
      <text x="107" y="507" fill="#e2e8f0">100% free</text>
      <rect x="244" y="480" width="120" height="42" rx="21" fill="#ffffff" fill-opacity="0.06" stroke="#94a3b8" stroke-opacity="0.25"/>
      <text x="272" y="507" fill="#e2e8f0">No ads</text>
      <rect x="378" y="480" width="224" height="42" rx="21" fill="#ffffff" fill-opacity="0.06" stroke="#94a3b8" stroke-opacity="0.25"/>
      <text x="404" y="507" fill="#e2e8f0">No admin portal</text>
    </g>
  </svg>`;

  const screenshotHeight = 560;
  const shotMeta = await sharp(pub('screens', '07-settlement.png')).metadata();
  const shotWidth = Math.round((shotMeta.width / shotMeta.height) * screenshotHeight);
  const rounded = Buffer.from(
    `<svg width="${shotWidth}" height="${screenshotHeight}"><rect width="${shotWidth}" height="${screenshotHeight}" rx="38" ry="38" fill="#fff"/></svg>`
  );
  const shot = await sharp(pub('screens', '07-settlement.png'))
    .resize({ height: screenshotHeight })
    .composite([{ input: rounded, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const rotated = await sharp(shot).rotate(-5, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();

  await sharp(Buffer.from(bg))
    .composite([{ input: rotated, left: 870, top: 42 }])
    .png({ compressionLevel: 9 })
    .toFile(pub('og.png'));

  await sharp(pub('og.png')).webp({ quality: 88 }).toFile(pub('og.webp'));
}

function buildApkMeta() {
  const apk = pub('TripSync.apk');
  const buf = fs.readFileSync(apk);
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const meta = {
    version: '1.0.0',
    bytes: buf.length,
    mb: (buf.length / 1024 / 1024).toFixed(1),
    sha256,
    updated: '2026-12-09',
    minAndroid: '8.0',
  };
  fs.writeFileSync(src('site', 'appMeta.json'), JSON.stringify(meta, null, 2));
  console.log(`APK ${meta.mb} MB, sha256 ${sha256.slice(0, 16)}…`);
}

ensureDir(src('site'));
await optimizeScreens();
await buildIcons();
await buildOg();
buildApkMeta();
console.log('Assets prepared.');
