/**
 * timeline.js — Modular shot registry, frame compositor & QA telemetry hooks for storybook-chibi-mv.
 * Supports `--no-decor`, `--silhouette`, `--sub-boxes`, and `--metrics` (`window.frameStats(t)`).
 */
(() => {
  const W = 1280, H = 720;
  const SHOTS = [];
  const _PARAMS = new URLSearchParams(location.search);
  window.NO_DECOR = _PARAMS.has('nodecor');
  window.FREEZE_BOIL = window.NO_DECOR || _PARAMS.has('noboil');

  function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Pre-baked cotton picture-book paper grain overlay
  const paperCanvas = document.createElement('canvas');
  paperCanvas.width = W;
  paperCanvas.height = H;
  const pCtx = paperCanvas.getContext('2d');
  {
    const img = pCtx.createImageData(W, H);
    const data = img.data;
    const rng = mulberry32(20261224);
    for (let i = 0; i < data.length; i += 4) {
      const n = (rng() - 0.5) * 32;
      const base = 243 + n;
      data[i] = clamp(base, 0, 255);
      data[i + 1] = clamp(base - 3, 0, 255);
      data[i + 2] = clamp(base - 9, 0, 255);
      data[i + 3] = 26;
    }
    pCtx.putImageData(img, 0, 0);
    const rng2 = mulberry32(991122);
    for (let k = 0; k < 24; k++) {
      const x = rng2() * W, y = rng2() * H, r = 90 + rng2() * 210;
      const g = pCtx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, k % 2 === 0 ? 'rgba(255,248,236,0.06)' : 'rgba(120,130,150,0.04)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      pCtx.fillStyle = g;
      pCtx.beginPath(); pCtx.arc(x, y, r, 0, Math.PI * 2); pCtx.fill();
    }
  }

  function shots(list) {
    SHOTS.push(...list);
    SHOTS.sort((a, b) => a[0] - b[0]);
  }

  function renderFrame(t, debugOpts = null) {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const dur = (window.PROJECT && window.PROJECT.duration) || 8.0;
    t = clamp(t, 0, dur);
    ctx.clearRect(0, 0, W, H);
    if (window.SubtitleBus) window.SubtitleBus.reset();

    if (SHOTS.length > 0) {
      let i = 0;
      while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
      const t0 = SHOTS[i][0];
      const end = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : dur;
      SHOTS[i][1](ctx, t, t - t0, Math.max(0.001, end - t0));
    }

    ctx.drawImage(paperCanvas, 0, 0);
    const vig = ctx.createRadialGradient(W / 2, H / 2, W * 0.35, W / 2, H / 2, W * 0.70);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(26, 28, 42, 0.20)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    const climax = window.CLIMAX_EVENTS || [];
    for (const ev of climax) {
      if (ev.type === 'impact') window.StorybookClimax.drawClimaxImpact(ctx, W, H, t, ev);
      else if (ev.type === 'poetry') window.StorybookClimax.drawClimaxPoetry(ctx, W, H, t, ev);
      else if (ev.type === 'world' && window.StorybookFX && t >= (ev.start ?? 0) && t <= (ev.end ?? 0)) {
        window.StorybookFX.drawWorldText(ctx, ev.zh || ev.text || '', ev.x ?? W / 2, ev.y ?? H * 0.3, ev.size ?? 44, ev.col || '#fff6e4', { ...ev, t });
      }
    }
    const lyrics = window.LYRICS || [];
    if (lyrics.length > 0) {
      window.StorybookClimax.drawBilingualSubtitles(ctx, W, H, t, lyrics, climax);
    }

    const dbg = debugOpts || window.__RENDER_DEBUG__ || null;
    if (dbg && dbg.silhouette) {
      const thresh = dbg.silThresh ?? 0.42;
      const im = ctx.getImageData(0, 0, W, H), d = im.data;
      for (let i = 0; i < d.length; i += 4) {
        const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        const v = l > thresh ? 255 : 0;
        d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
      }
      ctx.putImageData(im, 0, 0);
    }
    if (dbg && dbg.subBoxes && window.SubtitleBus) {
      ctx.save();
      for (const b of window.SubtitleBus.getBoxes()) {
        const col = b.kind === 'bottom' ? '#38BDF8' : (b.kind === 'world' ? '#34D399' : '#FB7185');
        ctx.strokeStyle = col; ctx.lineWidth = 3;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = col; ctx.font = 'bold 14px sans-serif';
        ctx.fillText(b.kind || 'text', b.x + 4, Math.max(16, b.y - 4));
      }
      ctx.restore();
    }
  }

  window.__metricsState = { prevLuma: null };
  window.resetMetrics = () => { window.__metricsState.prevLuma = null; };
  window.frameStats = (t) => {
    renderFrame(t);
    const canvas = document.getElementById('stage');
    const sc = document.createElement('canvas'); sc.width = 640; sc.height = 360;
    const c = sc.getContext('2d', { willReadFrequently: true });
    c.drawImage(canvas, 0, 0, 640, 360);
    const d = c.getImageData(0, 0, 640, 360).data;
    let sum = 0, sum2 = 0, sat = 0, hi = 0, n = 0, roi = 0;
    const hist = new Uint32Array(256);
    const luma160 = new Float32Array(160 * 90);
    for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
      const i = (y * 640 + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      const l255 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const l = l255 / 255;
      sum += l; sum2 += l * l; n++;
      hist[Math.min(255, Math.max(0, Math.round(l255)))]++;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      sat += mx === 0 ? 0 : (mx - mn) / mx;
      if (x >= 96 && x < 544 && y >= 72 && y < 216) { roi++; if (l255 >= 180) hi++; }
      luma160[(y >> 2) * 160 + (x >> 2)] += l / 16;
    }
    const pct = (p) => { let acc = 0, target = n * p; for (let k = 0; k < 256; k++) { acc += hist[k]; if (acc >= target) return k / 255; } return 1; };
    const p05 = pct(0.05), p95 = pct(0.95);
    const mean = sum / n, std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
    let diff = null;
    if (window.__metricsState.prevLuma) {
      let s = 0; for (let k = 0; k < luma160.length; k++) s += Math.abs(luma160[k] - window.__metricsState.prevLuma[k]);
      diff = s / luma160.length;
    }
    window.__metricsState.prevLuma = luma160;
    const sig16x9 = [];
    for (let gy = 0; gy < 9; gy++) for (let gx = 0; gx < 16; gx++) {
      let acc = 0;
      for (let dy = 0; dy < 10; dy++) for (let dx = 0; dx < 10; dx++) acc += luma160[(gy * 10 + dy) * 160 + (gx * 10 + dx)];
      sig16x9.push(Number((acc / 100).toFixed(3)));
    }
    const boxes = window.SubtitleBus ? window.SubtitleBus.getBoxes() : [];
    return { t: Number(t.toFixed(3)), lumaMean: Number(mean.toFixed(4)), lumaStd: Number(std.toFixed(4)), lumaP05: Number(p05.toFixed(4)), lumaP95: Number(p95.toFixed(4)), lumaContrast: Number((p95 - p05).toFixed(4)), satMean: Number((sat / n).toFixed(4)), hiArea: Number((hi / Math.max(1, roi)).toFixed(4)), frameDiff: diff == null ? null : Number(diff.toFixed(5)), subBoxCount: boxes.length, sig16x9 };
  };

  window.StorybookTimeline = { shots, renderFrame, SHOTS, W, H };
  window.renderFrame = renderFrame;
})();
