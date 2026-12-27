#!/usr/bin/env node
/**
 * Zero-dependency headless Chrome CDP renderer for deterministic code MV projects.
 * Serves the project directory over a local 127.0.0.1 HTTP server to avoid file:// CORS issues,
 * enables WebGL cleanly for p5.brush / Canvas 2D, and supports:
 *   --character-sheet     -> character_sheet.png
 *   --contact [--count=N] -> N keyframes + timestamp-labeled contact_sheet.png (default 9)
 *   --auto-shots          -> auto-samples entry & peak timestamps of EVERY registered shot
 *   --times=t1,t2,...     -> samples exact storyboard / key-event timestamps into a labeled grid
 *   --strip=a:b           -> slow-motion frame strip between a and b seconds
 *   --metrics [--audio-map] -> outputs 4fps visual curves & optional audio-aligned summary JSON
 *   --video [--workers=N] -> out/final.mp4 rendered in parallel Chrome workers (with --audio)
 *   --gif                 -> out/preview.gif (palette-optimized 640px @ 10fps)
 * Diagnostic modifiers: --nosub, --nochar, --no-decor, --mobile-360, --feed-card, --silhouette[=0.42], --sub-boxes
 */
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

function parseArgs(argv) {
  const opts = {
    project: process.cwd(),
    mode: 'contact',
    modeExplicit: false,
    duration: 10,
    fps: 24,
    fpsExplicit: false,
    width: 1280,
    height: 720,
    audio: '',
    out: '',
    strip: '',
    times: '',
    count: 9,
    framesPerShot: 2,
    nosub: false,
    nochar: false,
    noDecor: false,
    mobile360: false,
    feedCard: false,
    silhouette: false,
    silThresh: 0.42,
    subBoxes: false,
    audioMap: false,
    metricsOut: '',
    lowMotionThresh: 0.0025,
    workers: 0,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--character-sheet') { opts.mode = 'character-sheet'; opts.modeExplicit = true; }
    else if (a === '--contact') { opts.mode = 'contact'; opts.modeExplicit = true; }
    else if (a === '--auto-shots') { opts.mode = 'auto-shots'; opts.modeExplicit = true; }
    else if (a === '--metrics') { opts.mode = 'metrics'; opts.modeExplicit = true; }
    else if (a === '--video') { opts.mode = 'video'; opts.modeExplicit = true; }
    else if (a === '--gif') { opts.mode = 'gif'; opts.modeExplicit = true; }
    else if (a === '--nosub') opts.nosub = true;
    else if (a === '--nochar') opts.nochar = true;
    else if (a === '--no-decor') opts.noDecor = true;
    else if (a === '--mobile-360') opts.mobile360 = true;
    else if (a === '--feed-card') { opts.feedCard = true; opts.mobile360 = true; }
    else if (a === '--silhouette') opts.silhouette = true;
    else if (a.startsWith('--silhouette=')) { opts.silhouette = true; opts.silThresh = Number(a.slice(13)) || 0.42; }
    else if (a === '--sub-boxes') opts.subBoxes = true;
    else if (a === '--audio-map') { opts.audioMap = true; if (!opts.modeExplicit) opts.mode = 'metrics'; }
    else if (a.startsWith('--metrics-out=')) opts.metricsOut = path.resolve(a.slice(14));
    else if (a === '--metrics-out' && argv[i + 1]) opts.metricsOut = path.resolve(argv[++i]);
    else if (a.startsWith('--low-motion-thresh=')) opts.lowMotionThresh = Number(a.slice(20)) || 0.0025;
    else if (a.startsWith('--times=')) { opts.mode = 'times'; opts.modeExplicit = true; opts.times = a.slice(8); }
    else if (a === '--times' && argv[i + 1]) { opts.mode = 'times'; opts.modeExplicit = true; opts.times = argv[++i]; }
    else if (a.startsWith('--count=')) opts.count = Math.max(1, Number(a.slice(8)));
    else if (a === '--count' && argv[i + 1]) opts.count = Math.max(1, Number(argv[++i]));
    else if (a.startsWith('--frames-per-shot=')) opts.framesPerShot = Math.max(1, Number(a.slice(18)));
    else if (a.startsWith('--workers=')) opts.workers = Math.max(1, Number(a.slice(10)));
    else if (a === '--workers' && argv[i + 1]) opts.workers = Math.max(1, Number(argv[++i]));
    else if (a.startsWith('--strip=')) { opts.mode = 'strip'; opts.modeExplicit = true; opts.strip = a.slice(8); }
    else if (a === '--project' && argv[i + 1]) opts.project = path.resolve(argv[++i]);
    else if (a === '--duration' && argv[i + 1]) opts.duration = Number(argv[++i]);
    else if (a === '--fps' && argv[i + 1]) { opts.fps = Number(argv[++i]); opts.fpsExplicit = true; }
    else if (a === '--width' && argv[i + 1]) opts.width = Number(argv[++i]);
    else if (a === '--height' && argv[i + 1]) opts.height = Number(argv[++i]);
    else if (a === '--audio' && argv[i + 1]) opts.audio = path.resolve(argv[++i]);
    else if (a === '--out' && argv[i + 1]) opts.out = path.resolve(argv[++i]);
  }
  return opts;
}

function findExecutable(envKey, candidates, whichNames = []) {
  if (process.env[envKey] && fs.existsSync(process.env[envKey])) {
    return process.env[envKey];
  }
  for (const name of whichNames) {
    try {
      const cmd = process.platform === 'win32' ? 'where' : 'which';
      const found = execFileSync(cmd, [name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split(/\r?\n/)[0];
      if (found && fs.existsSync(found)) return found;
    } catch {}
  }
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function findChrome() {
  return findExecutable('CHROME_BIN', [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ], ['google-chrome', 'chromium', 'chromium-browser']);
}

function findFfmpeg() {
  const candidates = [
    '/opt/homebrew/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
    '/Applications/EVCapture.app/Contents/Frameworks/ffmpeg',
    '/Applications/VideoFusion-macOS.app/Contents/Resources/ffmpeg',
  ];
  // Prefer an ffmpeg build that supports libx264
  const foundAll = [];
  if (process.env.FFMPEG_BIN && fs.existsSync(process.env.FFMPEG_BIN)) {
    foundAll.push(process.env.FFMPEG_BIN);
  }
  const fromPath = findExecutable('__NONE__', [], ['ffmpeg']);
  if (fromPath) foundAll.push(fromPath);
  for (const c of candidates) {
    if (fs.existsSync(c) && !foundAll.includes(c)) foundAll.push(c);
  }
  for (const bin of foundAll) {
    try {
      const out = execFileSync(bin, ['-hide_banner', '-encoders'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      if (out.includes('libx264')) return { bin, vcodec: ['-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p'] };
    } catch {}
  }
  if (foundAll.length > 0) {
    return { bin: foundAll[0], vcodec: ['-c:v', 'h264_videotoolbox', '-allow_sw', '1', '-b:v', '6M', '-pix_fmt', 'yuv420p'] };
  }
  return null;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
};

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
      const filePath = path.join(rootDir, safeRel === '/' ? 'studio.html' : safeRel);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function waitForCDP(port, timeoutMs = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(150);
  }
  throw new Error('Timed out waiting for Chrome DevTools Protocol.');
}

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() { this.ws.close(); }
}

function stitchLabeledGrid(previewDir, outSheetPath, times, prefix = 'key_', opts = {}) {
  const mobile360 = Boolean(opts.mobile360);
  const feedCard = Boolean(opts.feedCard);
  const py = `
from PIL import Image, ImageDraw
import math, os, sys
d, out_path, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
times = [float(x) for x in sys.argv[4].split(",") if x]
mobile360 = sys.argv[5] == "1"
feed_card = sys.argv[6] == "1"
n = len(times)
cols = (2 if feed_card else 3) if mobile360 else (3 if n <= 9 else (4 if n <= 16 else 6))
rows = math.ceil(n / cols)
tw = 360 if mobile360 else (426 if cols <= 3 else (360 if cols == 4 else 320))
vid_h = round(tw * 9 / 16)
th = round(tw * 16 / 9) if feed_card else vid_h
sheet = Image.new("RGB", (cols * tw, rows * th), (14, 15, 18) if feed_card else (24, 24, 30))
draw = ImageDraw.Draw(sheet)
for i, t in enumerate(times):
    p = os.path.join(d, f"{prefix}{i}.png")
    if os.path.exists(p):
        im = Image.open(p).convert("RGB").resize((tw, vid_h), Image.Resampling.LANCZOS)
        x, y = (i % cols) * tw, (i // cols) * th
        if feed_card:
            draw.rectangle([x + 4, y + 4, x + tw - 4, y + th - 4], fill=(20, 22, 28))
            vy = y + round((th - vid_h) * 0.36)
            sheet.paste(im, (x, vy))
            draw.rectangle([x + 14, vy + vid_h + 22, x + round(tw * 0.60), vy + vid_h + 32], fill=(50, 54, 66))
            draw.rectangle([x + 14, vy + vid_h + 40, x + round(tw * 0.84), vy + vid_h + 48], fill=(42, 46, 56))
            draw.rectangle([x + 6, y + 6, x + 76, y + 26], fill=(16, 18, 26))
            draw.text((x + 12, y + 10), f"{t:.2f}s", fill=(255, 255, 255))
        else:
            sheet.paste(im, (x, y))
            draw.rectangle([x, y, x + 64, y + 20], fill=(16, 18, 26))
            draw.text((x + 6, y + 4), f"{t:.2f}s", fill=(255, 255, 255))
sheet.save(out_path)
`;
  try {
    execFileSync('python3', ['-c', py, previewDir, outSheetPath, prefix, times.join(','), mobile360 ? '1' : '0', feedCard ? '1' : '0'], { stdio: 'inherit' });
    return true;
  } catch {
    return false;
  }
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  const studioHtml = path.join(opts.project, 'studio.html');
  if (!fs.existsSync(studioHtml)) {
    console.error(`ERROR: studio.html not found in project: ${opts.project}`);
    process.exit(2);
  }

  const chromeBin = findChrome();
  if (!chromeBin) {
    console.error('ERROR: Google Chrome / Chromium not found. Set CHROME_BIN or install Chrome.');
    process.exit(2);
  }

  const ff = (opts.mode === 'video' || opts.mode === 'gif') ? findFfmpeg() : null;
  if ((opts.mode === 'video' || opts.mode === 'gif') && !ff) {
    console.error('ERROR: FFmpeg not found. Install ffmpeg or set FFMPEG_BIN.');
    process.exit(2);
  }

  const { server, port: httpPort } = await startStaticServer(opts.project);
  const baseCdpPort = 9220 + Math.floor(Math.random() * 400);
  const qParts = [];
  if (opts.nosub) qParts.push('nosub=1');
  if (opts.nochar) qParts.push('nochar=1');
  if (opts.noDecor) { qParts.push('nodecor=1'); qParts.push('noboil=1'); }
  const targetUrl = `http://127.0.0.1:${httpPort}/studio.html${qParts.length ? '?' + qParts.join('&') : ''}`;

  async function spawnWorker(workerIdx) {
    const cdpPort = baseCdpPort + workerIdx * 7;
    const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), `vibe-sb-w${workerIdx}-`));
    const chrome = spawn(chromeBin, [
      '--headless=new',
      '--no-sandbox',
      '--hide-scrollbars',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      `--window-size=${opts.width},${opts.height}`,
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      targetUrl,
    ], { stdio: 'ignore' });

    let cdp = null;
    try {
      const wsUrl = await waitForCDP(cdpPort);
      const ws = new WebSocket(wsUrl);
      await new Promise((res, rej) => {
        ws.addEventListener('open', res, { once: true });
        ws.addEventListener('error', rej, { once: true });
      });
      cdp = new CDPClient(ws);
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: opts.width,
        height: opts.height,
        deviceScaleFactor: 1,
        mobile: false,
      });

      let ready = false;
      for (let i = 0; i < 120; i++) {
        const r = await cdp.send('Runtime.evaluate', {
          expression: 'Boolean(window.__STUDIO_READY__ && typeof window.renderFrame === "function")',
          returnByValue: true,
        });
        if (r.result && r.result.value === true) { ready = true; break; }
        const errR = await cdp.send('Runtime.evaluate', {
          expression: 'window.__STUDIO_ERROR__ || ""',
          returnByValue: true,
        });
        if (errR.result && errR.result.value) throw new Error(`Studio initialization error: ${errR.result.value}`);
        await sleep(100);
      }
      if (!ready) throw new Error(`Worker ${workerIdx} timed out waiting for window.__STUDIO_READY__`);

      const captureEval = async (expr, outPath, asJpeg = false) => {
        const mime = asJpeg ? 'image/jpeg' : 'image/png';
        const evalRes = await cdp.send('Runtime.evaluate', {
          expression: `(() => { ${expr}; const cv = document.getElementById('stage') || document.querySelector('canvas'); return cv ? cv.toDataURL('${mime}', 0.94) : null; })()`,
          awaitPromise: true,
          returnByValue: true,
        });
        if (evalRes.exceptionDetails) throw new Error(`Frame render error: ${evalRes.exceptionDetails.text}`);
        const dataUrl = evalRes.result && evalRes.result.value;
        if (typeof dataUrl === 'string' && dataUrl.startsWith('data:')) {
          const b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
          fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
          return;
        }
        const { data } = await cdp.send('Page.captureScreenshot', {
          format: asJpeg ? 'jpeg' : 'png',
          quality: asJpeg ? 94 : undefined,
          clip: { x: 0, y: 0, width: opts.width, height: opts.height, scale: 1 },
        });
        fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      };

      const evalVal = async (expression) => {
        const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
        if (r.exceptionDetails) throw new Error(`Studio eval error: ${r.exceptionDetails.text}`);
        return r.result ? r.result.value : null;
      };

      const close = async () => {
        try { if (cdp) cdp.close(); } catch {}
        try { chrome.kill('SIGKILL'); } catch {}
        await sleep(120);
        try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
      };
      return { captureEval, evalVal, close };
    } catch (err) {
      try { if (cdp) cdp.close(); } catch {}
      try { chrome.kill('SIGKILL'); } catch {}
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
      throw err;
    }
  }

  const workers = [];
  try {
    if (opts.mode === 'video') {
      const framesDir = path.join(opts.project, 'frames');
      const outDir = path.join(opts.project, 'out');
      fs.rmSync(framesDir, { recursive: true, force: true });
      fs.mkdirSync(framesDir, { recursive: true });
      fs.mkdirSync(outDir, { recursive: true });

      const totalFrames = Math.max(1, Math.round(opts.duration * opts.fps));
      const defaultW = Math.min(4, Math.max(1, Math.floor(os.cpus().length / 2)));
      const workerCount = Math.min(totalFrames, opts.workers > 0 ? opts.workers : defaultW);
      console.log(`Starting ${workerCount} parallel Chrome worker(s) for ${totalFrames} frames...`);

      for (let w = 0; w < workerCount; w++) workers.push(await spawnWorker(w));

      const t0 = Date.now();
      let nextFrame = 0;
      let doneCount = 0;
      await Promise.all(workers.map(async (wk) => {
        while (true) {
          const f = nextFrame++;
          if (f >= totalFrames) break;
          const t = f / opts.fps;
          const fname = path.join(framesDir, `frame_${String(f).padStart(4, '0')}.jpg`);
          await wk.captureEval(`window.renderFrame(${t.toFixed(4)})`, fname, true);
          doneCount++;
          if (doneCount % 30 === 0 || doneCount === totalFrames) {
            console.log(`Rendered ${doneCount}/${totalFrames} frames (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
          }
        }
      }));

      const outMp4 = opts.out || path.join(outDir, 'final.mp4');
      fs.mkdirSync(path.dirname(outMp4), { recursive: true });
      const ffArgs = ['-y', '-framerate', String(opts.fps), '-i', path.join(framesDir, 'frame_%04d.jpg')];
      if (opts.audio && fs.existsSync(opts.audio)) {
        ffArgs.push('-i', opts.audio, ...ff.vcodec, '-c:a', 'aac', '-b:a', '192k', '-shortest', outMp4);
      } else {
        ffArgs.push(...ff.vcodec, outMp4);
      }
      execFileSync(ff.bin, ffArgs, { stdio: 'inherit' });
      console.log('OK: exported video:', outMp4);
    } else {
      const wk = await spawnWorker(0);
      workers.push(wk);
      const { captureEval, evalVal } = wk;

      const dbgExpr = JSON.stringify({ silhouette: opts.silhouette, silThresh: opts.silThresh, subBoxes: opts.subBoxes });
      if (opts.silhouette && !opts.nosub) {
        console.warn('TIP: Running --silhouette without --nosub also binarizes subtitle text. Pass --nosub for clean character/scene silhouettes.');
      }

      if (opts.mode === 'character-sheet') {
        const outPath = opts.out || path.join(opts.project, 'character_sheet.png');
        await captureEval('if (typeof window.renderCharacterSheet === "function") { window.renderCharacterSheet(); } else { window.renderFrame(0.5); }', outPath);
        console.log('OK: wrote character sheet:', outPath);
      } else if (opts.mode === 'metrics') {
        const hasStats = await evalVal('typeof window.frameStats === "function"');
        if (!hasStats) {
          throw new Error('Project template is missing window.frameStats (outdated src/timeline.js). Re-scaffold or update template src files to use --metrics.');
        }
        const fps = opts.fpsExplicit ? Math.max(1, opts.fps) : 4;
        await evalVal('if (typeof window.resetMetrics === "function") window.resetMetrics()');
        const samples = [];
        const totalSteps = Math.max(2, Math.floor(opts.duration * fps));
        for (let i = 0; i < totalSteps; i++) {
          const t = Math.min(opts.duration - 0.02, i / fps);
          const st = await evalVal(`window.frameStats(${t.toFixed(4)})`);
          if (st) samples.push(st);
        }
        const avg = (arr) => arr.length ? Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(4)) : 0;
        const pct = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
        const diffs = samples.map(s => s.frameDiff).filter(v => v != null);
        const lums = samples.map(s => s.lumaMean);
        const q = Math.max(1, Math.floor(samples.length / 4));
        const lumaQ = [0, 1, 2, 3].map(k => avg(lums.slice(k * q, k === 3 ? lums.length : (k + 1) * q)));
        const lowMotionRatio = diffs.length ? Number((diffs.filter(v => v < opts.lowMotionThresh).length / diffs.length).toFixed(4)) : 0;
        const hiAreas = samples.map(s => s.hiArea);
        const hiAreaMean = avg(hiAreas);
        const hiAreaSaturation = hiAreaMean > 0.6;
        // Cross-frame visual-plate similarity across 2-second intervals
        const step2s = Math.max(1, Math.round(fps * 2));
        const pairSims = [];
        for (let i = 0; i + step2s < samples.length; i++) {
          const a = samples[i].sig16x9, b = samples[i + step2s].sig16x9;
          if (a && b && a.length === b.length) {
            let mad = 0; for (let k = 0; k < a.length; k++) mad += Math.abs(a[k] - b[k]);
            pairSims.push(1 - mad / a.length);
          }
        }
        const highSimRatio = pairSims.length ? Number((pairSims.filter(v => v > 0.92).length / pairSims.length).toFixed(4)) : 0;
        const highBackdropReuse = highSimRatio > 0.60;
        let audioComparison = null;
        let sectionPeakRatio = null;
        if (opts.audioMap) {
          const moodPath = path.join(opts.project, 'analysis', 'mood_timeline.json');
          if (fs.existsSync(moodPath)) {
            const mood = JSON.parse(fs.readFileSync(moodPath, 'utf8'));
            const secs = (mood.sections || []).map((sec) => {
              const segS = samples.filter(s => s.t >= sec.start && s.t <= sec.end);
              const segD = segS.map(s => s.frameDiff).filter(v => v != null);
              return {
                section: sec.section, start: sec.start, end: sec.end,
                audio_arousal: sec.arousal, audio_valence: sec.valence,
                visual_motion: avg(segD), visual_luma: avg(segS.map(s => s.lumaMean)),
                visual_contrast: avg(segS.map(s => s.lumaContrast)), highlight_area: avg(segS.map(s => s.hiArea)),
              };
            });
            const activeSecs = secs.filter(s => s.visual_luma > 0 || s.visual_motion > 0);
            if (activeSecs.length >= 2) {
              const peakSec = [...activeSecs].sort((a, b) => (b.audio_arousal || 0) - (a.audio_arousal || 0))[0];
              const baseSecs = activeSecs.filter(s => s !== peakSec && s.section !== 'climax');
              const baseMotion = avg(baseSecs.map(s => s.visual_motion));
              const baseContrast = avg(baseSecs.map(s => s.visual_contrast));
              sectionPeakRatio = {
                peak_section: `${peakSec.section} (${peakSec.start}-${peakSec.end}s)`,
                motion_ratio: baseMotion > 1e-4 ? Number((peakSec.visual_motion / baseMotion).toFixed(3)) : null,
                contrast_ratio: baseContrast > 1e-4 ? Number((peakSec.visual_contrast / baseContrast).toFixed(3)) : null,
              };
            }
            audioComparison = { source: moodPath, section_peak_ratio: sectionPeakRatio, sections: secs };
          } else {
            audioComparison = { warning: 'analysis/mood_timeline.json not found; degraded to visual-only metrics.' };
          }
        }
        const cleanSamples = samples.map(({ sig16x9, ...rest }) => rest);
        const report = {
          project: path.basename(opts.project), duration: opts.duration, fps, noDecor: opts.noDecor,
          lowMotionThresh: opts.lowMotionThresh,
          summary: {
            luma_mean: avg(lums), luma_by_quarter: lumaQ,
            contrast_mean: avg(samples.map(s => s.lumaContrast)),
            sat_mean: avg(samples.map(s => s.satMean)),
            hi_area_mean: hiAreaMean,
            hi_area_peak: Number(Math.max(0, ...hiAreas).toFixed(4)),
            hi_area_saturation: hiAreaSaturation,
            frame_diff_mean: avg(diffs), frame_diff_p90: Number(pct(diffs, 0.90).toFixed(5)),
            low_motion_ratio: lowMotionRatio,
            backdrop_sim_2s_ratio: highSimRatio,
            high_backdrop_reuse: highBackdropReuse,
            section_peak_ratio: sectionPeakRatio,
          },
          audio_map: audioComparison,
          samples: cleanSamples,
        };
        const defName = opts.noDecor ? 'audit_metrics_nodecor.json' : 'audit_metrics.json';
        const outJson = opts.metricsOut || opts.out || path.join(opts.project, defName);
        fs.mkdirSync(path.dirname(outJson), { recursive: true });
        fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
        console.log(`OK: wrote metrics (${cleanSamples.length} samples @ ${fps}fps): ${outJson}`);
        console.log('Summary:', JSON.stringify(report.summary));
        if (hiAreaSaturation) console.warn(`WARN: hi_area_saturation (mean ${hiAreaMean} > 0.60) — evaluate dynamic contrast via lumaContrast/satMean instead of hiArea.`);
        if (highBackdropReuse) console.warn(`WARN: high_backdrop_reuse (${(highSimRatio * 100).toFixed(1)}% of 2s-apart frames > 0.92 similar) — inspect audit_world for F-BackdropReuse.`);
        if (audioComparison && audioComparison.sections) {
          console.table(audioComparison.sections);
        }
      } else if (opts.mode === 'contact' || opts.mode === 'auto-shots' || opts.mode === 'times') {
        const previewDir = path.join(opts.project, 'preview_frames');
        fs.rmSync(previewDir, { recursive: true, force: true });
        fs.mkdirSync(previewDir, { recursive: true });

        let times = [];
        if (opts.mode === 'contact') {
          const n = opts.count || 9;
          for (let i = 0; i < n; i++) times.push(Number((opts.duration * (i + 0.5) / n).toFixed(4)));
        } else if (opts.mode === 'times') {
          times = opts.times.split(',').map((s) => Number(s.trim())).filter((v) => Number.isFinite(v));
        } else {
          const starts = await evalVal(`(() => {
            const list = (window.StorybookTimeline && Array.isArray(window.StorybookTimeline.SHOTS)) ? window.StorybookTimeline.SHOTS : [];
            return list.map(s => Number(s[0])).filter(v => Number.isFinite(v));
          })()`);
          if (!starts || !starts.length) {
            for (let i = 0; i < 12; i++) times.push(Number((opts.duration * (i + 0.5) / 12).toFixed(4)));
          } else {
            const k = Math.max(1, opts.framesPerShot || 2);
            for (let i = 0; i < starts.length; i++) {
              const t0 = starts[i];
              const t1 = i + 1 < starts.length ? starts[i + 1] : opts.duration;
              const span = Math.max(0.1, t1 - t0);
              for (let j = 0; j < k; j++) {
                const frac = k === 1 ? 0.5 : (0.20 + 0.60 * (j / (k - 1)));
                times.push(Number(Math.min(opts.duration - 0.02, t0 + span * frac).toFixed(4)));
              }
            }
          }
        }
        for (let i = 0; i < times.length; i++) {
          await captureEval(`window.renderFrame(${times[i]}, ${dbgExpr})`, path.join(previewDir, `key_${i}.png`));
        }
        const defaultName = opts.mobile360 ? 'audit_mobile360.png' : (opts.silhouette ? 'audit_silhouette.png' : (opts.mode === 'contact' ? 'contact_sheet.png' : (opts.mode === 'auto-shots' ? 'shot_audit_sheet.png' : 'events_sheet.png')));
        const outSheet = opts.out || path.join(opts.project, defaultName);
        const stitched = stitchLabeledGrid(previewDir, outSheet, times, 'key_', { mobile360: opts.mobile360, feedCard: opts.feedCard });
        console.log(stitched ? `OK: wrote ${opts.mode} sheet (${times.length} frames): ${outSheet}` : `OK: wrote ${times.length} keyframes to ${previewDir}`);
      } else if (opts.mode === 'strip') {
        const [a, b] = opts.strip.split(':').map(Number);
        const stripDir = path.join(opts.project, 'strip_frames');
        fs.rmSync(stripDir, { recursive: true, force: true });
        fs.mkdirSync(stripDir, { recursive: true });
        const times = [];
        for (let t = a; t <= b + 1e-4; t += 1 / opts.fps) times.push(Number(t.toFixed(4)));
        for (let i = 0; i < times.length; i++) {
          await captureEval(`window.renderFrame(${times[i]}, ${dbgExpr})`, path.join(stripDir, `s_${String(i).padStart(4, '0')}.png`));
        }
        const outStrip = opts.out || path.join(opts.project, opts.noDecor ? 'strip_nodecor.png' : 'strip.png');
        const py = `
from PIL import Image, ImageDraw
import math, os, sys
d, out_path, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
times = [float(x) for x in sys.argv[4].split(",")]
cols = min(6, max(1, n))
rows = math.ceil(n / cols)
tw, th = 320, 180
sheet = Image.new("RGB", (cols * tw, rows * th), (20, 20, 26))
draw = ImageDraw.Draw(sheet)
for i in range(n):
    p = os.path.join(d, f"s_{i:04d}.png")
    if os.path.exists(p):
        im = Image.open(p).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        x, y = (i % cols) * tw, (i // cols) * th
        sheet.paste(im, (x, y))
        draw.rectangle([x, y, x + 64, y + 20], fill=(0, 0, 0))
        draw.text((x + 6, y + 4), f"{times[i]:.2f}s", fill=(255, 255, 255))
sheet.save(out_path)
`;
        try {
          execFileSync('python3', ['-c', py, stripDir, outStrip, String(times.length), times.join(',')], { stdio: 'inherit' });
          console.log(`OK: wrote slow-motion strip (${times.length} frames): ${outStrip}`);
        } catch {
          console.warn(`WARN: Pillow stitch failed; ${times.length} raw strip frames kept in ${stripDir}`);
        }
      } else if (opts.mode === 'gif') {
        const gifFramesDir = path.join(opts.project, 'gif_frames');
        const outDir = path.join(opts.project, 'out');
        fs.rmSync(gifFramesDir, { recursive: true, force: true });
        fs.mkdirSync(gifFramesDir, { recursive: true });
        fs.mkdirSync(outDir, { recursive: true });

        const gifFps = 10;
        const totalFrames = Math.max(1, Math.round(opts.duration * gifFps));
        for (let f = 0; f < totalFrames; f++) {
          const t = f / gifFps;
          const fname = path.join(gifFramesDir, `g_${String(f).padStart(4, '0')}.png`);
          await captureEval(`window.renderFrame(${t.toFixed(4)})`, fname);
        }
        const palette = path.join(gifFramesDir, 'palette.png');
        const outGif = opts.out || path.join(outDir, 'preview.gif');
        fs.mkdirSync(path.dirname(outGif), { recursive: true });
        execFileSync(ff.bin, [
          '-y', '-framerate', String(gifFps),
          '-i', path.join(gifFramesDir, 'g_%04d.png'),
          '-vf', 'scale=640:-1:flags=lanczos,palettegen=stats_mode=diff',
          '-frames:v', '1', '-update', '1',
          palette,
        ], { stdio: 'inherit' });
        execFileSync(ff.bin, [
          '-y', '-framerate', String(gifFps),
          '-i', path.join(gifFramesDir, 'g_%04d.png'),
          '-i', palette,
          '-lavfi', 'scale=640:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3',
          outGif,
        ], { stdio: 'inherit' });
        fs.rmSync(gifFramesDir, { recursive: true, force: true });
        console.log('OK: exported GIF:', outGif);
      }
    }
  } finally {
    await Promise.all(workers.map((wk) => wk.close()));
    server.close();
  }
}

run().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
