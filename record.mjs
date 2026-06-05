/**
 * record.mjs — serve reel HTML locally, screenshot with Puppeteer, encode with ffmpeg
 *
 * Usage:  node record.mjs reel=1   (1-4)
 * Output: reel_d{N}.mp4
 */

import puppeteer from 'puppeteer-core';
import { transformSync } from '@babel/core';
import transformJsx from '@babel/plugin-transform-react-jsx';
import { execSync, spawn } from 'child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';

const __dir = dirname(fileURLToPath(import.meta.url));
const SRC   = resolve(__dir, 'reel-source');

function findChrome() {
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const p of candidates) if (existsSync(p)) return p;
  throw new Error('Chrome not found. Please install Google Chrome.');
}

const args   = Object.fromEntries(process.argv.slice(2).filter(a=>a.includes('=')).map(a=>a.split('=')));
const REEL   = parseInt(args.reel ?? '1');
const FPS    = parseInt(args.fps ?? '15');
const DUR    = parseFloat(args.duration ?? '9');
const OUTPUT = resolve(__dir, `reel_d${REEL}.mp4`);
const FRAMES = resolve(__dir, `frames_d${REEL}`);
const PORT   = 7771;

try { execSync('ffmpeg -version', { stdio: 'ignore' }); }
catch { console.error('ffmpeg not found: brew install ffmpeg'); process.exit(1); }

// ── Pre-compile JSX to JS ─────────────────────────────────────────────────────
const reelsCss = readFileSync(join(SRC, 'reel-styles.css'), 'utf8');
const arcCss   = readFileSync(join(SRC, 'arc/colors_and_type.css'), 'utf8');
const reelsJsx = readFileSync(join(SRC, 'Reels.jsx'), 'utf8');

// Patch: replace <image-slot> with plain <img> using the local asset path
const patched = reelsJsx.replace(
  /<image-slot[^>]*><\/image-slot>/g,
  `<img src="/assets/jeep-srt8.png" style={{width:'100%',height:'100%',objectFit:'cover',display:'block',position:'absolute',inset:0}} alt="" />`
);

const compiled = transformSync(patched, {
  plugins: [[transformJsx, { pragma: 'React.createElement', pragmaFrag: 'React.Fragment' }]],
  filename: 'Reels.jsx',
  compact: true,
}).code;

// ── Build HTML ────────────────────────────────────────────────────────────────
const componentName = `Reel${REEL}`;
const html = `<!DOCTYPE html>
<html><head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:405px;height:720px;overflow:hidden;background:#181021}
#root{transform:scale(0.375);transform-origin:top left;width:1080px;height:1920px;}
${arcCss}
${reelsCss}
</style>
</head><body>
<div id="root"></div>
<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
<script>
${compiled}
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(${componentName}));
</script>
</body></html>`;

// ── Tiny HTTP server ──────────────────────────────────────────────────────────
const assetBuf = readFileSync(join(SRC, 'assets/jeep-srt8.png'));

const server = createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.url === '/assets/jeep-srt8.png') {
    res.writeHead(200, { 'Content-Type': 'image/png' });
    res.end(assetBuf);
  } else {
    res.writeHead(404); res.end();
  }
});
await new Promise(res => server.listen(PORT, '127.0.0.1', res));

console.log(`\n📽  Reel D${REEL} — ${FPS}fps × ${DUR}s = ${Math.ceil(DUR*FPS)} frames\n`);

// ── Puppeteer ─────────────────────────────────────────────────────────────────
if (existsSync(FRAMES)) rmSync(FRAMES, { recursive: true });
mkdirSync(FRAMES);

// Use 405×720 viewport (the same preview size used in the editor)
// ffmpeg will scale up to 1080×1920
const VW = 405, VH = 720;

const browser = await puppeteer.launch({
  headless: true,
  executablePath: findChrome(),
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  defaultViewport: { width: VW, height: VH, deviceScaleFactor: 1 },
});

const page = await browser.newPage();
await page.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });

await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0', timeout: 30000 });

// Wait for React mount + Poppins font
await page.waitForFunction(() => !!document.querySelector('.reel'), { timeout: 15000 });
await Promise.race([
  page.evaluate(() => document.fonts.ready),
  new Promise(r => setTimeout(r, 4000)),
]);
console.log('  ✓ Page ready');

// Restart CSS animations
await page.evaluate(() => {
  const el = document.querySelector('.reel');
  if (!el) return;
  el.classList.remove('play');
  void el.offsetWidth;
  el.classList.add('play');
});
await new Promise(r => setTimeout(r, 150));

// ── Frame capture ─────────────────────────────────────────────────────────────
const totalFrames = Math.ceil(DUR * FPS);
const frameMs     = 1000 / FPS;

for (let i = 0; i < totalFrames; i++) {
  const framePath = join(FRAMES, `frame_${String(i).padStart(5,'0')}.jpg`);
  await page.screenshot({ path: framePath, type: 'jpeg', quality: 90 });
  if (i % 5 === 0) process.stdout.write(`\r  Frames: ${i}/${totalFrames} (${Math.round(i/totalFrames*100)}%)`);
  if (i < totalFrames - 1) await new Promise(r => setTimeout(r, frameMs));
}
process.stdout.write(`\r  Frames: ${totalFrames}/${totalFrames} (100%)\n`);

await browser.close();
server.close();

// ── ffmpeg ────────────────────────────────────────────────────────────────────
console.log(`\n🎬 Encoding → ${OUTPUT}`);
await new Promise((res, rej) => {
  const ff = spawn('ffmpeg', [
    '-y', '-framerate', String(FPS),
    '-i', join(FRAMES, 'frame_%05d.jpg'),
    '-vf', 'scale=1080:1920:flags=lanczos',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    OUTPUT,
  ], { stdio: ['ignore','ignore','pipe'] });

  ff.stderr.on('data', d => {
    const m = d.toString().match(/frame=\s*(\d+)/);
    if (m) process.stdout.write(`\r  Encoding: ${m[1]}/${totalFrames}`);
  });
  ff.on('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exit ${code}`)));
});

rmSync(FRAMES, { recursive: true });
console.log(`\n\n✅  Saved: ${OUTPUT}\n`);
