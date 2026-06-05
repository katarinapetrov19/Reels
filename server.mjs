/**
 * server.mjs — local recording API server
 *
 * Run once:  node server.mjs
 * Then click "Record MP4" in the reel editor browser app.
 *
 * Listens on http://localhost:7773
 * GET /record?reel=1   → records reel D1, streams the MP4 back
 * GET /health          → {"ok":true}
 */

import puppeteer from 'puppeteer-core';
import { transformSync } from '@babel/core';
import transformJsx from '@babel/plugin-transform-react-jsx';
import { execSync, spawn } from 'child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync, readFileSync, createReadStream } from 'fs';
import { resolve, join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createServer as createHttpServer } from 'http';

const __dir = dirname(fileURLToPath(import.meta.url));
const SRC   = resolve(__dir, 'reel-source');

// Find the system Chrome/Chromium — works on Mac, Linux, Windows
import { existsSync as _existsSync } from 'fs';
function findChrome() {
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ];
  for (const p of candidates) if (_existsSync(p)) return p;
  throw new Error('Chrome not found. Please install Google Chrome.');
}

const PORT  = 7773;
const FPS   = 15;
const DUR   = 3;

try { execSync('ffmpeg -version', { stdio: 'ignore' }); }
catch { console.error('ffmpeg not found: brew install ffmpeg'); process.exit(1); }

// ── Pre-read source files once ────────────────────────────────────────────────
const reelsCss  = readFileSync(join(SRC, 'reel-styles.css'), 'utf8');
const arcCss    = readFileSync(join(SRC, 'arc/colors_and_type.css'), 'utf8');
const reelsJsx  = readFileSync(join(SRC, 'Reels.jsx'), 'utf8');
const assetBuf  = readFileSync(join(SRC, 'assets/jeep-srt8.png'));

function buildHtml(reelN, listing) {
  // Determine photo src: use listing.photoUrl if provided (data URL), else fallback
  const photoSrc = (listing && listing.photoUrl) ? listing.photoUrl : '/assets/jeep-srt8.png';

  // Patch image-slot → plain img with the correct photo
  let jsx = reelsJsx.replace(
    /<image-slot[^>]*><\/image-slot>/g,
    `<img src="${photoSrc}" style={{width:'100%',height:'100%',objectFit:'cover',display:'block',position:'absolute',inset:0}} alt="" />`
  );

  // Patch the LISTING const with all fields from the editor
  if (listing) {
    // Build a clean LISTING that matches what Reels.jsx expects
    const cleanListing = {
      category:   listing.category   ?? 'Avtomobili',
      title:      listing.title      ?? '',
      subtitle:   listing.subtitle   ?? '',
      price:      listing.price      ?? '',
      priceShort: listing.priceShort ?? '',
      chips:      Array.isArray(listing.chips) ? listing.chips : [],
      specs:      Array.isArray(listing.specs) ? listing.specs : [],
      kicker:     listing.kicker     ?? '',
      tagline:    listing.tagline    ?? '',
      cta:        listing.cta        ?? 'trg.si',
    };
    const listingStr = JSON.stringify(cleanListing, null, 2);
    jsx = jsx.replace(
      /\/\/ --- Real listing content.*?\nconst LISTING = \{[\s\S]*?\};/,
      `const LISTING = ${listingStr};`
    );
  }

  const compiled = transformSync(jsx, {
    plugins: [[transformJsx, { pragma: 'React.createElement', pragmaFrag: 'React.Fragment' }]],
    filename: 'Reels.jsx',
    compact: true,
  }).code;

  return `<!DOCTYPE html>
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
ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(Reel${reelN}));
</script>
</body></html>`;
}

// ── Recording function ────────────────────────────────────────────────────────
let recording = false;

async function recordReel(reelN, listing, onProgress) {
  const FRAMES = resolve(__dir, `frames_d${reelN}_tmp`);
  const OUTPUT = resolve(__dir, `reel_d${reelN}.mp4`);

  if (existsSync(FRAMES)) rmSync(FRAMES, { recursive: true });
  mkdirSync(FRAMES);

  const html = buildHtml(reelN, listing);

  // Mini HTTP server to serve the reel HTML + asset
  const reelServer = createHttpServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } else if (req.url === '/assets/jeep-srt8.png') {
      res.writeHead(200, { 'Content-Type': 'image/png' });
      res.end(assetBuf);
    } else { res.writeHead(404); res.end(); }
  });
  const REEL_PORT = 7774 + reelN;
  await new Promise(r => reelServer.listen(REEL_PORT, '127.0.0.1', r));

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: findChrome(),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    defaultViewport: { width: 405, height: 720, deviceScaleFactor: 1 },
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 405, height: 720, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${REEL_PORT}/`, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForFunction(() => !!document.querySelector('.reel'), { timeout: 15000 });
  await Promise.race([
    page.evaluate(() => document.fonts.ready),
    new Promise(r => setTimeout(r, 3000)),
  ]);

  // Restart animations
  await page.evaluate(() => {
    const el = document.querySelector('.reel');
    if (!el) return;
    el.classList.remove('play'); void el.offsetWidth; el.classList.add('play');
  });
  await new Promise(r => setTimeout(r, 150));

  const totalFrames = Math.ceil(DUR * FPS);
  const frameMs = 1000 / FPS;

  for (let i = 0; i < totalFrames; i++) {
    await page.screenshot({
      path: join(FRAMES, `frame_${String(i).padStart(5,'0')}.jpg`),
      type: 'jpeg', quality: 90,
    });
    onProgress?.(Math.round((i / totalFrames) * 80));
    if (i < totalFrames - 1) await new Promise(r => setTimeout(r, frameMs));
  }

  await browser.close();
  reelServer.close();
  onProgress?.(85);

  // Encode
  await new Promise((res, rej) => {
    const ff = spawn('ffmpeg', [
      '-y', '-framerate', String(FPS),
      '-i', join(FRAMES, 'frame_%05d.jpg'),
      '-vf', 'scale=1080:1920:flags=lanczos',
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '18',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      OUTPUT,
    ], { stdio: 'ignore' });
    ff.on('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exit ${code}`)));
  });

  rmSync(FRAMES, { recursive: true });
  onProgress?.(100);
  return OUTPUT;
}

// ── HTTP API server ───────────────────────────────────────────────────────────
const apiServer = createHttpServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);

  // CORS headers for the browser
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, recording }));
    return;
  }

  if (url.pathname === '/record') {
    if (recording) {
      res.writeHead(409, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Already recording' }));
      return;
    }

    const reelN = parseInt(url.searchParams.get('reel') ?? '1');
    if (reelN < 1 || reelN > 4) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'reel must be 1-4' }));
      return;
    }

    // Parse listing from POST body if provided
    let listing = null;
    if (req.method === 'POST') {
      const body = await new Promise(r => {
        let d = ''; req.on('data', c => d += c); req.on('end', () => r(d));
      });
      try { listing = JSON.parse(body); } catch {}
    }

    recording = true;
    console.log(`\n▶  Recording D${reelN}...`);
    if (listing) {
      console.log(`   Title: ${listing.title}`);
      console.log(`   Photo: ${listing.photoUrl ? '✓ custom (' + listing.photoUrl.length + ' chars)' : '— default'}`);
    }

    try {
      const outputPath = await recordReel(reelN, listing, pct => {
        process.stdout.write(`\r  Progress: ${pct}%`);
      });
      process.stdout.write('\n');
      console.log(`✅  Done: ${outputPath}`);

      // Stream MP4 back
      const stat = (await import('fs')).statSync(outputPath);
      res.writeHead(200, {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="reel_d${reelN}.mp4"`,
        'Content-Length': stat.size,
      });
      createReadStream(outputPath).pipe(res);
    } catch (err) {
      console.error('Recording failed:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    } finally {
      recording = false;
    }
    return;
  }

  res.writeHead(404); res.end();
});

apiServer.listen(PORT, '127.0.0.1', () => {
  console.log(`\n🎬 Reel Recorder API ready at http://localhost:${PORT}`);
  console.log(`   Click "Record MP4" in the reel editor to start.\n`);
});
