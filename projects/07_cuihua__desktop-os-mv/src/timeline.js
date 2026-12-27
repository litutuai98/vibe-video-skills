/**
 * timeline.js — Modular shot registry, frame compositor & QA telemetry hooks for desktop-os-mv.
 * Supports `--no-decor`, `--silhouette`, `--sub-boxes`, and `--metrics` (`window.frameStats(t)`).
 * Shots register via `DesktopOSTimeline.shots([[t0, fn], ...])`; fn(ctx, t, lt, dur) is a pure
 * function of t (frames render in parallel & out of order).
 */
(() => {
  const W = 1280, H = 720;
  const SHOTS = [];
  const _PARAMS = new URLSearchParams(location.search);
  window.NO_LYRICS = _PARAMS.has('nolyrics');
  window.NO_DECOR = _PARAMS.has('nodecor');
  window.FREEZE_BOIL = window.NO_DECOR || _PARAMS.has('noboil');

  function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }

  // Cinematic vignette + fine film grain (purely atmospheric — drawn after the shot, skipped under NO_DECOR).
  function drawVignette(ctx, t = 0) {
    if (window.DesktopFX && window.DesktopFX.drawVignette) {
      window.DesktopFX.drawVignette(ctx, W, H, 0.46);
      window.DesktopFX.drawGrain(ctx, W, H, t, 0.045);
      return;
    }
    const g = ctx.createRadialGradient(W / 2, H / 2, W * 0.42, W / 2, H / 2, W * 0.74);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(4,6,14,0.34)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function shots(list) {
    SHOTS.push(...list);
    SHOTS.sort((a, b) => a[0] - b[0]);
  }

  function renderFrame(t, debugOpts = null) {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const dur = (window.PROJECT && window.PROJECT.duration) || 12.0;
    t = clamp(t, 0, dur);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    if (window.SubtitleBus) window.SubtitleBus.reset();

    if (SHOTS.length > 0) {
      let i = 0;
      while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++;
      const t0 = SHOTS[i][0];
      const end = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : dur;
      ctx.save();
      SHOTS[i][1](ctx, t, t - t0, Math.max(0.001, end - t0));
      ctx.restore();
    }

    if (!window.NO_DECOR) drawVignette(ctx, t);

    const climax = window.NO_LYRICS ? [] : window.CLIMAX_EVENTS || [];
    for (const ev of climax) {
      if (ev.type === 'impact') window.DesktopType.drawClimaxImpact(ctx, W, H, t, ev);
      else if (ev.type === 'poetry') window.DesktopType.drawClimaxPoetry(ctx, W, H, t, ev);
      else if (ev.type === 'world' && window.DesktopFX && t >= (ev.start ?? 0) && t <= (ev.end ?? 0)) {
        window.DesktopFX.drawWorldText(ctx, ev.zh || ev.text || '', ev.x ?? W / 2, ev.y ?? H * 0.3, ev.size ?? 40, ev.col || '#fff6e4', { ...ev, t });
      }
    }
    const lyrics = window.LYRICS || [];
    if (lyrics.length > 0) {
      window.DesktopType.drawSubtitles(ctx, W, H, t, lyrics, climax, { accent: (window.DESKTOP_WORLD && window.DESKTOP_WORLD.accent) || '#ffd166' });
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
    let dark=0,flat=0;
    const sums=new Float64Array(64*36),squares=new Float64Array(64*36);
    const hist = new Uint32Array(256);
    const luma160 = new Float32Array(160 * 90);
    for (let y = 0; y < 360; y++) for (let x = 0; x < 640; x++) {
      const i = (y * 640 + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      const l255 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const l = l255 / 255;
      const cell=Math.floor(y/10)*64+Math.floor(x/10);
      if(l255<25)dark++;
      sums[cell]+=l255;squares[cell]+=l255*l255;
      sum += l; sum2 += l * l; n++;
      hist[Math.min(255, Math.max(0, Math.round(l255)))]++;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      sat += mx === 0 ? 0 : (mx - mn) / mx;
      if (x >= 96 && x < 544 && y >= 72 && y < 216) { roi++; if (l255 >= 180) hi++; }
      luma160[(y >> 2) * 160 + (x >> 2)] += l / 16;
    }
    for(let j=0;j<sums.length;j++)if(squares[j]/100-(sums[j]/100)**2<36)flat++;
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
    const meta=SHOTS.findLast(s=>s[0]<=t)?.[2]||{};
    return { plate:meta.plate,focus:meta.focus,shotSize:meta.shotSize,
      darkArea:dark/n,flatArea:flat/sums.length,t: Number(t.toFixed(3)), lumaMean: Number(mean.toFixed(4)), lumaStd: Number(std.toFixed(4)), lumaP05: Number(p05.toFixed(4)), lumaP95: Number(p95.toFixed(4)), lumaContrast: Number((p95 - p05).toFixed(4)), satMean: Number((sat / n).toFixed(4)), hiArea: Number((hi / Math.max(1, roi)).toFixed(4)), frameDiff: diff == null ? null : Number(diff.toFixed(5)), subBoxCount: boxes.length, sig16x9 };
  };

  window.DesktopOSTimeline = { shots, renderFrame, SHOTS, W, H };
  window.renderFrame = renderFrame;
})();
