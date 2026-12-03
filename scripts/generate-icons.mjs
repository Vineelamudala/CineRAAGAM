// Renders public/icons/icon.svg to the PNG sizes needed for PWA install,
// Apple home screen and favicons, plus the wide link-preview picture
// (public/og.png) shown when the site is shared on WhatsApp, X, Facebook…
// Usage: node scripts/generate-icons.mjs
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const BG = '#12100d'; // Sandalwood background (app/styles/concert.css)
const svg = readFileSync('public/icons/icon.svg', 'utf8');
const wallpaper = readFileSync('public/instruments.svg', 'utf8');
const targets = [
  { file: 'public/icons/icon-192.png', size: 192, pad: 0 },
  { file: 'public/icons/icon-512.png', size: 512, pad: 0 },
  // Maskable: launchers may crop to a circle, so keep the mark inside the 80% safe zone.
  { file: 'public/icons/maskable-512.png', size: 512, pad: 0.1 },
  { file: 'app/apple-icon.png', size: 180, pad: 0 },
  { file: 'app/icon.png', size: 48, pad: 0 },
];

const browser = await chromium.launch();
const page = await browser.newPage();
for (const t of targets) {
  await page.setViewportSize({ width: t.size, height: t.size });
  const inset = Math.round(t.size * t.pad);
  await page.setContent(`<html><body style="margin:0;background:${BG}">
    <div style="width:${t.size}px;height:${t.size}px;display:grid;place-items:center">
      <div style="width:${t.size - 2 * inset}px;height:${t.size - 2 * inset}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
    </div></body></html>`);
  await page.screenshot({ path: t.file, omitBackground: false });
  console.log(`wrote ${t.file}`);
}

// Link preview (Open Graph), 1200×630: logo, cineరాగం, tagline, instrument wallpaper.
const wallpaperUrl = `data:image/svg+xml;base64,${Buffer.from(wallpaper).toString('base64')}`;
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(`<!doctype html><html><head>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@500&family=DM+Sans:wght@500;700&family=Noto+Sans+Telugu:wght@700&display=block" rel="stylesheet">
  <style>
    body { margin: 0; width: 1200px; height: 630px; background: ${BG}; color: #f4eee5; font-family: 'DM Sans', sans-serif; overflow: hidden; position: relative; }
    .wall { position: absolute; inset: 0; background: url('${wallpaperUrl}') 0 0 / 560px 420px repeat; opacity: .09; }
    .glow { position: absolute; inset: 0; background: radial-gradient(55% 60% at 50% 42%, #2b241bcc 0%, transparent 70%); }
    .wrap { position: relative; height: 100%; display: grid; place-content: center; justify-items: center; text-align: center; }
    .mark { width: 132px; height: 132px; margin-bottom: 26px; filter: drop-shadow(0 12px 40px #e3d2b433); }
    .brand { font-weight: 700; font-size: 112px; line-height: 1.1; letter-spacing: -0.04em; }
    .te { font-family: 'Noto Sans Telugu', sans-serif; letter-spacing: 0; background: linear-gradient(110deg, #efe3cc 0%, #d6c19c 55%, #e9dcc4 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
    .tag { margin-top: 22px; display: flex; align-items: center; gap: 18px; font: 500 26px 'DM Mono', monospace; letter-spacing: .14em; color: #e3d2b4; }
    .tag i { width: 54px; height: 2px; background: #e3d2b4; opacity: .7; }
    .sub { margin-top: 22px; font-size: 27px; color: #a99d8b; }
  </style></head><body>
  <div class="wall"></div><div class="glow"></div>
  <div class="wrap">
    <div class="mark">${svg.replace('<svg ', '<svg width="100%" height="100%" style="border-radius:28px" ')}</div>
    <div class="brand">cine<span class="te">రాగం</span></div>
    <div class="tag"><i></i>THE DAILY TELUGU MUSIC CHALLENGE<i></i></div>
    <div class="sub">Three music clues. One Telugu movie. How well do you know your cinema?</div>
  </div></body></html>`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
console.log('wrote public/og.png');
await browser.close();
