/**
 * kinetic_type.js — Typography AS hero visual for desktop-os-mv + SubtitleBus dedup (v4).
 *
 * v4 art direction: magazine-grade editorial typesetting, NOT cartoon sticker outlines.
 *   - drawLyricRuns supports 6 restrained material presets via run.style / run.preset (or cfg.style):
 *       'editorial_serif'  — thin high-contrast serif, cream / warm gold, soft shadow, no outline
 *       'cutout_paper'     — cream paper cut-out tile, sharp 3–4px radius, hairline paper shadow,
 *                            deep charcoal type (manual collage headline, not a candy block)
 *       'accent_highlight' — amber / caramel / rust display type with soft inner-light gradient
 *       'ink_stamp'        — vermilion / warm-orange double hairline stamp frame, slight tilt
 *       'pixel_block'      — retro 8-bit hard-edge extruded block tiles (supports enter:'flip')
 *       'mono_code'        — geek monospace terminal highlight chip (dark plate + thin border)
 *   - Legacy runs ({paper}, {stamp}, {stroke}) keep working, upgraded to the new calmer look.
 *   - drawPosterLine, drawClimaxImpact and drawClimaxPoetry no longer draw a thick black outline
 *     by default (only when `stroke` is explicitly passed).
 *   - Same-line contrast: mix 2 materials + 2–3 colours max (cream + amber + rust). Never rainbow.
 */
window.DesktopType = (() => {
  const W = 1280, H = 720;
  const FONT_UI = '"SF Pro Display", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Consolas", "DejaVu Sans Mono", monospace';
  const FONT_DISPLAY = '"Avenir Next", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", Arial, sans-serif';
  const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const backOut = t => { t = clamp(t); const c1 = 1.65, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const mixCol = (a, b, k) => (window.DesktopFX && window.DesktopFX.mixCol) ? window.DesktopFX.mixCol(a, b, k) : a;
  const rgba = (hex, a) => (window.DesktopFX && window.DesktopFX.rgba) ? window.DesktopFX.rgba(hex, a) : hex;

  const NO_SUB = new URLSearchParams(location.search).has('nosub');

  // ---------- SubtitleBus ----------
  window.LYRICS_CONFIG = { mode: 'integrated', autoDedupe: true, ...window.LYRICS_CONFIG };
  window.SubtitleBus = {
    boxes: [],
    avoidRects: [],
    SUB_Y: 720 - 114,
    SUB_BOTTOM: 720 - 12,
    reset() { this.boxes = []; this.avoidRects = []; },
    push(box) { if (box) this.boxes.push(box); },
    avoid(rect) { if (rect) this.avoidRects.push(rect); },
    getBoxes() { return this.boxes.slice(); },
    norm(s) { return String(s || '').replace(/[\s·—\-.,!?，。！？、'"“”‘’]/g, ''); },
    overlap(a, b) {
      const A = this.norm(a), B = this.norm(b);
      if (!A || !B) return 0;
      const [s, l] = A.length <= B.length ? [A, B] : [B, A];
      if (l.includes(s)) return 1;
      const dp = new Array(s.length + 1).fill(0);
      for (let i = 1; i <= l.length; i++) {
        let prev = 0;
        for (let j = 1; j <= s.length; j++) {
          const tmp = dp[j];
          dp[j] = l[i - 1] === s[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]);
          prev = tmp;
        }
      }
      return dp[s.length] / s.length;
    },
    bottomMode(t, activeLine, climaxEvents) {
      const { autoDedupe = true, mode = 'integrated' } = window.LYRICS_CONFIG || {};
      if (!activeLine || window.NO_LYRICS) return 'hidden';
      if (activeLine.carrier === true || activeLine.carrier === 'world') return 'hidden';
      const events = (climaxEvents || []).filter(e => t >= (e.start ?? e.items?.[0]?.at ?? 0) && t <= (e.end ?? 0));
      if (events.some(e => e.suppressBottom)) return 'hidden';
      const primary = this.boxes.filter(b => ['world', 'climax', 'highlight'].includes(b.kind));
      const linked = activeLine.carrier && primary.filter(b => b.carrier === activeLine.carrier);
      const assigned = mode === 'integrated' && linked?.length && !activeLine.style
        ? linked.map(b => b.phrase || b.text).join('') : '';
      const owns = line => !!line && this.norm(assigned).includes(this.norm(line));
      if (owns(activeLine.zh) && (!activeLine.en || owns(activeLine.en))) return 'hidden';
      if (autoDedupe) {
        const strings = primary.map(b => b.text).filter(Boolean);
        for (const e of events) {
          strings.push(e.zh || e.text || (e.items || []).filter(i => t >= i.at).map(i => i.ch).join(''));
          if (e.en && e.type !== 'world') strings.push(e.en);
        }
        const match = line => !!line && [...strings, strings.join('')].some(s => {
          const a = this.norm(s).toLowerCase(), b = this.norm(line).toLowerCase();
          return b.length && a.length >= .6 * b.length && this.overlap(a, b) >= .6;
        });
        const zh = owns(activeLine.zh) || match(activeLine.zh), en = owns(activeLine.en) || match(activeLine.en);
        if (zh) return activeLine.en && !en ? 'en_only' : 'hidden';
        if (en) return activeLine.zh ? 'zh_only' : 'hidden';
      }
      return 'full';
    },
  };

  // ---------- Bottom subtitles (sized for 360px mobile feed legibility) ----------
  function drawEnglishSubline(c, W2, H2, text, alpha) {
    if (window.NO_LYRICS || !text) return;
    const ey = H2 - 34;
    c.save();
    c.globalAlpha = alpha;
    c.translate(W2 / 2, ey);
    c.font = `700 28px ${FONT_UI}`;
    const ew = Math.min(W2 - 64, c.measureText(text).width + 44);
    c.fillStyle = 'rgba(18,17,22,0.88)';
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.4;
    c.beginPath(); c.roundRect(-ew / 2, -21, ew, 42, 11); c.fill(); c.stroke();
    c.fillStyle = '#F3EDE2'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, 0, 1, ew - 24);
    c.restore();
    window.SubtitleBus.push({ x: W2 / 2 - ew / 2, y: ey - 21, w: ew, h: 42, kind: 'bottom', text });
  }

  function drawOsBar(c, W2, H2, active, t, alpha, accent) {
    const zh = active.zh, en = active.en;
    c.save();
    c.globalAlpha = alpha;
    c.font = `700 40px ${FONT_UI}`;
    const zw = Math.min(W2 - 96, c.measureText(zh).width);
    c.font = `500 22px ${FONT_UI}`;
    const ew = en ? Math.min(W2 - 96, c.measureText(en).width) : 0;
    const pw = Math.min(W2 - 36, Math.max(zw, ew) + 74);
    const ph = en ? 90 : 60;
    const px = (W2 - pw) / 2, py = H2 - ph - 12;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 20; c.shadowOffsetY = 6;
    c.fillStyle = 'rgba(20,19,24,0.90)';
    c.beginPath(); c.roundRect(px, py, pw, ph, 14); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 1.2;
    c.beginPath(); c.roundRect(px + 0.6, py + 0.6, pw - 1.2, ph - 1.2, 14); c.stroke();
    c.fillStyle = accent || '#E8B25C';
    c.beginPath(); c.roundRect(px + 16, py + 12, 3.5, ph - 24, 1.75); c.fill();
    const zy = py + (en ? 31 : 32);
    c.font = `700 40px ${FONT_UI}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(236,230,216,0.40)';
    c.fillText(zh, W2 / 2, zy, pw - 56);
    const f = clamp((t - active.start) / Math.max(0.2, (active.end - active.start) * 0.9));
    c.save();
    c.beginPath(); c.rect(W2 / 2 - zw / 2 - 8, zy - 30, (zw + 16) * f, 60); c.clip();
    c.fillStyle = '#F7F2E8';
    c.fillText(zh, W2 / 2, zy, pw - 56);
    c.restore();
    if (en) {
      c.font = `500 22px ${FONT_UI}`; c.fillStyle = 'rgba(214,208,196,0.9)';
      c.fillText(en, W2 / 2, py + 69, pw - 44);
    }
    c.restore();
    window.SubtitleBus.push({ x: px, y: py, w: pw, h: ph, kind: 'bottom', text: zh });
  }

  function drawMonoCaption(c, W2, H2, active, t, alpha, accent) {
    const zh = active.zh, en = active.en;
    c.save();
    c.globalAlpha = alpha;
    c.font = `700 34px ${FONT_MONO}`;
    const zw = Math.min(W2 - 120, c.measureText(zh).width);
    c.font = `600 20px ${FONT_MONO}`;
    const ew = en ? Math.min(W2 - 120, c.measureText(en).width) : 0;
    const pw = Math.min(W2 - 36, Math.max(zw, ew) + 82);
    const ph = en ? 84 : 56;
    const px = (W2 - pw) / 2, py = H2 - ph - 12;
    c.fillStyle = 'rgba(20,19,24,0.90)';
    c.beginPath(); c.roundRect(px, py, pw, ph, 10); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1.2;
    c.beginPath(); c.roundRect(px + 0.6, py + 0.6, pw - 1.2, ph - 1.2, 10); c.stroke();
    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillStyle = accent || '#E8B25C'; c.font = `700 34px ${FONT_MONO}`;
    c.fillText('>', px + 18, py + (en ? 29 : 30));
    c.fillStyle = '#F1ECE2'; c.fillText(zh, px + 48, py + (en ? 29 : 30), pw - 62);
    if (en) { c.font = `600 20px ${FONT_MONO}`; c.fillStyle = 'rgba(206,200,188,0.9)'; c.fillText(en, px + 48, py + 65, pw - 62); }
    c.restore();
    window.SubtitleBus.push({ x: px, y: py, w: pw, h: ph, kind: 'bottom', text: zh });
  }

  function drawSubtitles(c, W2, H2, t, lyrics, climaxEvents = null, opts = {}) {
    if (window.NO_LYRICS || NO_SUB || window.NO_SUBTITLES) return;
    const active = lyrics.find((l) => t >= l.start && t < l.end)
      || lyrics.find((l) => !(l.carrier && window.LYRICS_CONFIG.mode === 'integrated') && t >= l.start - 0.14 && t <= l.end + 0.22);
    if (!active) return;
    const mode = window.SubtitleBus.bottomMode(t, active, climaxEvents || window.CLIMAX_EVENTS || []);
    if (mode === 'hidden') return;
    const alpha = clamp(Math.min(
      easeOut((t - (active.start - 0.14)) / 0.24),
      1 - easeOut((t - active.end) / 0.22),
    ));
    if (alpha <= 0.01) return;
    if (mode === 'en_only' || (!active.zh && active.en)) { drawEnglishSubline(c, W2, H2, active.en, alpha); return; }
    const line = mode === 'zh_only' ? { ...active, en: '' } : active;
    const style = active.style || 'os_bar';
    if (style === 'mono_caption') drawMonoCaption(c, W2, H2, line, t, alpha, opts.accent);
    else drawOsBar(c, W2, H2, line, t, alpha, opts.accent);
  }

  // ---------- Editorial material presets for drawLyricRuns ----------
  // Restraint palette — cream + amber + rust on charcoal. Never candy rainbow.
  const MATERIALS = {
    editorial_serif: { font: 'serif', weight: 600, fill: '#F6EEDC', padX: 4, padY: 2, plate: null, shadow: { col: 'rgba(8,6,10,0.55)', blur: 10, dy: 4 }, enter: 'slideUp', rot: 0 },
    cutout_paper: { font: 'sans', weight: 700, fill: '#2A2420', padX: 14, padY: 8, plate: 'paper', plateBg: '#F1E7D0', radius: 4, border: null, borderW: 0, shadow: { col: 'rgba(14,9,8,0.40)', blur: 7, dy: 3 }, enter: 'pop', rot: 0 },
    accent_highlight: { font: 'display', weight: 800, fill: '#E8B25C', padX: 4, padY: 2, plate: null, gradient: true, shadow: { col: 'rgba(14,7,6,0.52)', blur: 9, dy: 3 }, enter: 'slideUp', rot: 0 },
    ink_stamp: { font: 'serif', weight: 700, fill: '#C2593F', padX: 18, padY: 9, plate: 'stamp', plateBg: null, radius: 4, border: '#C2593F', borderW: 2.2, double: true, shadow: null, enter: 'stamp', rot: -0.03 },
    pixel_block: { font: 'display', weight: 800, fill: '#F6ECD8', padX: 14, padY: 8, plate: 'pixel', plateBg: '#2B2730', radius: 0, shadow: null, enter: 'pop', rot: 0 },
    mono_code: { font: 'mono', weight: 600, fill: '#E8B25C', padX: 13, padY: 6, plate: 'code', plateBg: '#16161A', radius: 4, border: '#3A3A42', borderW: 1, shadow: { col: 'rgba(0,0,0,0.42)', blur: 7, dy: 3 }, enter: 'pop', rot: 0 },
  };
  const PIXEL_TONES = {
    charcoal: { bg: '#2B2730', fg: '#F6ECD8' },
    amber: { bg: '#C9964A', fg: '#241D18' },
    rust: { bg: '#B5533C', fg: '#F8EFDD' },
    slate: { bg: '#48586B', fg: '#F1ECE2' },
  };

  function buildMaterial(r, cfg) {
    const hasPaper = !!r.paper, paper = r.paper || {}, isStamp = !!r.stamp;
    let key = r.style || r.preset || cfg.style || cfg.preset;
    if (!key) key = isStamp ? 'ink_stamp' : hasPaper ? 'cutout_paper' : r.stroke ? 'plain' : 'accent_highlight';
    const P = MATERIALS[key] || MATERIALS.accent_highlight;
    const m = {
      key,
      font: r.font ?? P.font,
      weight: r.weight ?? P.weight,
      fill: r.fill ?? P.fill,
      padX: hasPaper ? (paper.padX ?? 12) : (P.padX || 0),
      padY: hasPaper ? (paper.padY ?? 7) : (P.padY || 0),
      plate: P.plate || null,
      plateBg: P.plateBg || null,
      radius: paper.radius ?? P.radius ?? 4,
      border: null, borderW: 0, double: false,
      shadow: P.shadow ? { ...P.shadow } : null,
      gradient: !!P.gradient && !r.fill,
      enter: P.enter,
      rot: r.rot ?? paper.rot ?? P.rot ?? 0,
      tone: r.tone || null,
      rotateOverride: r.rot !== undefined || paper.rot !== undefined,
    };
    if (key === 'cutout_paper') {
      m.plate = 'paper';
      m.plateBg = paper.bg ?? P.plateBg;
      m.fill = r.fill ?? P.fill;
      if (paper.border) { m.border = paper.border; m.borderW = 1.2; }
      if (paper.shadow === false) m.shadow = null;
    } else if (key === 'ink_stamp') {
      if (paper.bg) {
        // legacy filled band-stamp: keep the fill, upgrade the frame to a fine double hairline
        m.plate = 'paper';
        m.plateBg = paper.bg;
        m.border = paper.border ?? (r.fill || P.border);
        m.borderW = 1.4; m.double = true;
        m.fill = r.fill ?? '#2A2420';
        m.radius = paper.radius ?? 4;
        if (paper.shadow === false) m.shadow = null;
      } else {
        m.plate = 'stamp';
        m.plateBg = null;
        m.border = r.fill || P.border;
        m.borderW = P.borderW; m.double = true;
        m.fill = r.fill ?? P.fill;
      }
    } else if (key === 'pixel_block') {
      m.plate = 'pixel';
      m.plateBg = paper.bg ?? P.plateBg;
      if (m.tone && PIXEL_TONES[m.tone]) { m.plateBg = PIXEL_TONES[m.tone].bg; if (!r.fill) m.fill = PIXEL_TONES[m.tone].fg; }
      m.fill = r.fill ?? m.fill;
    } else if (key === 'mono_code') {
      m.plate = 'code';
      m.plateBg = paper.bg ?? P.plateBg;
      m.border = P.border; m.borderW = P.borderW;
      m.fill = r.fill ?? P.fill;
    } else if (key === 'plain') {
      m.plate = null; m.shadow = null;
    }
    return m;
  }

  function pixelRectPath(c, x, y, w, h, step) {
    const s = Math.min(step, w / 4, h / 4);
    c.beginPath();
    c.moveTo(x + s, y); c.lineTo(x + w - s, y); c.lineTo(x + w - s, y + s); c.lineTo(x + w, y + s);
    c.lineTo(x + w, y + h - s); c.lineTo(x + w - s, y + h - s); c.lineTo(x + w - s, y + h); c.lineTo(x + s, y + h);
    c.lineTo(x + s, y + h - s); c.lineTo(x, y + h - s); c.lineTo(x, y + s); c.lineTo(x + s, y + s);
    c.closePath();
  }

  // Resolve layout before reveal so hidden words never pull neighbours sideways.
  function drawLyricRuns(c, cfg) {
    const { runs = [], x = W / 2, y = H / 2, t = 0, size = 88, at = 0, end = Infinity, gap = 12, lineGap = 18,
      slope = 0, curve = 0, maxWidth = W - 80, beat, carrier, alpha = 1 } = cfg;
    const fonts = { display: FONT_DISPLAY, sans: FONT_UI, mono: FONT_MONO, serif: FONT_SERIF };
    const rows = [], walkEdges = [], runBoxes = [];
    c.save();
    let line = 0;
    runs.forEach((source, i) => {
      const r = typeof source === 'string' ? { text: source } : source;
      line = r.line ?? (line + (r.breakBefore ? 1 : 0));
      const row = rows[line] ??= { w: 0, h: 0, items: [] };
      const sz = r.size ?? size, mat = buildMaterial(r, cfg);
      const padX = mat.padX, padY = mat.padY;
      const font = (mat.weight) + ' ' + sz + 'px ' + (fonts[mat.font] ?? mat.font ?? FONT_DISPLAY);
      c.font = font;
      const m = c.measureText(r.text);
      const inkW = Math.max(m.width, (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || 0));
      const stroke = r.stroke ? (r.strokeW ?? 3) : 0;
      const w = inkW + 2 * padX + stroke, h = sz * 1.13 + padY * 2 + stroke;
      row.items.push({ i, r, font, sz, w, h, mat, u: row.w + w / 2 });
      row.w += w + gap; row.h = Math.max(row.h, h);
    });
    const lines = rows.filter(Boolean);
    const phrase = lines.flatMap(row => row.items.map(item => item.r.text)).join('');
    let v = -lines.reduce((sum, row) => sum + row.h + lineGap, 0) / 2 + lineGap / 2;
    let reach = 0;
    for (const row of lines) {
      for (const item of row.items) {
        const { r, w, h, mat } = item;
        item.dx = item.u - (row.w - gap) / 2;
        const k = item.dx / Math.max(1, row.w - gap);
        item.dy = v + row.h / 2 + (r.dy || 0) + item.dx * slope + (typeof curve === 'function' ? curve(k) : curve * 4 * k * k);
        const plateRot = mat.plate ? (mat.rotateOverride ? mat.rot : 0) : 0;
        const rad = Math.abs(mat.rot || 0) + Math.abs(plateRot);
        const kIn = clamp((t - (r.at ?? at)) / .22);
        const scale = r.enter === 'stamp' ? 1 + .55 * (1 - easeOut(kIn)) : (!r.enter || r.enter === 'pop' || r.enter === 'flip') ? Math.max(1, backOut(kIn)) : 1;
        reach = Math.max(reach, Math.abs(item.dx) + scale * (w / 2 + h * rad / 2 + (mat.plate === 'pixel' ? 8 : 2)));
      }
      v += row.h + lineGap;
    }
    const fit = Math.min(1, maxWidth / Math.max(1, 2 * reach));
    c.translate(x, y); c.scale(fit, fit);
    for (const item of lines.flatMap(row => row.items)) {
      const { i, r, font, sz, w, h, mat, dx, dy } = item;
      const age = t - (r.at ?? at);
      if (age < 0 || t >= end || alpha <= .01) continue;
      const enter = r.enter ?? mat.enter ?? 'pop';
      const k = clamp(age / .22);
      const pulse = beat ? Math.exp(-(((t - (beat.offset || 0)) * (beat.bpm || 120) / 60 % 1 + 1) % 1) * 6) * (beat.amp ?? .045) : 0;
      const zoom = enter === 'pop' ? backOut(k) : enter === 'stamp' ? 1 + .55 * (1 - easeOut(k)) : 1;
      const rise = enter === 'slideUp' ? sz * (1 - easeOut(k)) * .65 : enter === 'step' ? -Math.sin(k * Math.PI) * sz * .23 : 0;
      const flipY = enter === 'flip' ? Math.max(0.06, Math.abs(Math.cos(clamp(age / 0.30) * Math.PI))) : 1;
      c.save(); c.translate(dx, dy + rise - pulse * sz); c.rotate(mat.rot || 0); c.scale(zoom, zoom * flipY);
      c.globalAlpha *= alpha;
      const points = [];
      const corners = (border = 0) => {
        const m = c.getTransform();
        const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => m.transformPoint({ x: a * (w / 2 + border), y: b * (h / 2 + border) }));
        points.push(...pts); return pts;
      };
      let edge = corners();
      const visible = !window.NO_LYRICS && zoom > .001 && c.globalAlpha > .01;

      // ----- plate / material backing (charcoal, cream paper, stamp frame, 8-bit block, code chip) -----
      if (mat.plate) {
        c.save();
        if (mat.plate !== 'code') c.rotate(mat.rotateOverride ? 0 : (mat.rot && mat.plate !== 'pixel' ? 0 : 0));
        edge = corners(mat.plate === 'stamp' ? 2.5 : (mat.plate === 'pixel' ? 6 : 0));
        if (visible) {
          if (mat.plate === 'paper') {
            if (mat.shadow) { c.save(); c.shadowColor = mat.shadow.col; c.shadowBlur = mat.shadow.blur; c.shadowOffsetY = mat.shadow.dy; }
            c.fillStyle = mat.plateBg; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, mat.radius); c.fill();
            if (mat.shadow) c.restore();
            // subtle paper edge light + fiber
            c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-w / 2 + mat.radius + 2, -h / 2 + 1, w - (mat.radius + 2) * 2, 1);
            if (!window.NO_DECOR) {
              c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, mat.radius); c.clip();
              c.globalAlpha *= 0.05; c.fillStyle = '#3A2A1A';
              for (let q = 0; q < 14; q++) c.fillRect(-w / 2 + hash(q * 3.1 + i) * w, -h / 2 + hash(q * 7.3 + i) * h, 1, 2);
              c.restore();
            }
            if (mat.border && mat.borderW) {
              c.lineWidth = mat.borderW; c.strokeStyle = mat.border;
              c.beginPath(); c.roundRect(-w / 2 + 0.6, -h / 2 + 0.6, w - 1.2, h - 1.2, mat.radius); c.stroke();
              if (mat.double) { c.globalAlpha *= 0.5; c.beginPath(); c.roundRect(-w / 2 + 4.6, -h / 2 + 4.6, w - 9.2, h - 9.2, Math.max(1, mat.radius - 2)); c.stroke(); c.globalAlpha /= 0.5; }
            }
          } else if (mat.plate === 'stamp') {
            c.lineWidth = mat.borderW; c.strokeStyle = mat.border;
            c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, mat.radius); c.stroke();
            c.lineWidth = Math.max(1, mat.borderW * 0.45); c.globalAlpha *= 0.75;
            c.beginPath(); c.roundRect(-w / 2 + 4.5, -h / 2 + 4.5, w - 9, h - 9, Math.max(1, mat.radius - 1.5)); c.stroke();
            c.globalAlpha /= 0.75;
            c.fillStyle = rgba(mat.border, 0.07);
            c.beginPath(); c.roundRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, mat.radius); c.fill();
          } else if (mat.plate === 'pixel') {
            const bg = mat.plateBg || '#2B2730';
            const ex = 0, ey = Math.max(4, Math.round(h * 0.075));
            c.fillStyle = mixCol(bg, '#000000', 0.5); pixelRectPath(c, -w / 2 + ex, -h / 2 + ey, w, h, 6); c.fill();
            const pg = c.createLinearGradient(0, -h / 2, 0, h / 2);
            pg.addColorStop(0, mixCol(bg, '#ffffff', 0.14)); pg.addColorStop(0.5, bg); pg.addColorStop(1, mixCol(bg, '#000000', 0.12));
            c.fillStyle = pg; pixelRectPath(c, -w / 2, -h / 2, w, h, 6); c.fill();
            c.fillStyle = mixCol(bg, '#ffffff', 0.22); c.fillRect(-w / 2 + 8, -h / 2 + 2, w - 16, 2);
            c.fillStyle = mixCol(bg, '#000000', 0.28); c.fillRect(-w / 2 + 8, h / 2 - 4, w - 16, 2);
          } else if (mat.plate === 'code') {
            if (mat.shadow) { c.save(); c.shadowColor = mat.shadow.col; c.shadowBlur = mat.shadow.blur; c.shadowOffsetY = mat.shadow.dy; }
            c.fillStyle = mat.plateBg; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, mat.radius); c.fill();
            if (mat.shadow) c.restore();
            c.strokeStyle = mat.border; c.lineWidth = mat.borderW;
            c.beginPath(); c.roundRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1, mat.radius); c.stroke();
            c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(-w / 2 + 4, -h / 2 + 1, w - 8, 1);
            // tiny terminal caret tick on the left edge
            c.fillStyle = rgba(mat.fill, 0.85); c.fillRect(-w / 2 + 4, -h / 2 + 5, 2.4, h - 10);
          }
        }
        c.restore();
      }

      const [a, b] = edge;
      walkEdges.push({ index: i, x0: a.x, x1: b.x, cx: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

      if (visible) {
        c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        if (mat.shadow && !mat.plate) { c.shadowColor = mat.shadow.col; c.shadowBlur = mat.shadow.blur; c.shadowOffsetY = mat.shadow.dy; }
        if (r.stroke && (r.strokeW ?? 3) > 0) { c.strokeStyle = r.stroke; c.lineWidth = r.strokeW ?? 3; c.strokeText(r.text, 0, 0); }
        if (mat.gradient && !r.fill) {
          const fg = mat.fill;
          const tg = c.createLinearGradient(0, -sz * 0.5, 0, sz * 0.5);
          tg.addColorStop(0, mixCol(fg, '#FFF6E0', 0.42)); tg.addColorStop(0.55, fg); tg.addColorStop(1, mixCol(fg, '#3A1E12', 0.22));
          c.fillStyle = tg;
        } else {
          c.fillStyle = mat.fill;
        }
        c.fillText(r.text, 0, 0);
        c.shadowColor = 'transparent';
        // editorial accent rule (opt-in via r.rule) — a thin hairline under the word
        if (r.rule && !mat.plate) {
          c.fillStyle = r.ruleCol || (mat.key === 'editorial_serif' ? '#C2593F' : '#F6EEDC');
          c.fillRect(-w * 0.30, h * 0.5 + 4, w * 0.60, Math.max(1.5, sz * 0.022));
        }
        const xs = points.map(p => p.x), ys = points.map(p => p.y);
        const box = {
          index: i, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs),
          h: Math.max(...ys) - Math.min(...ys), text: r.text, kind: 'world', carrier, phrase,
        };
        runBoxes.push(box); window.SubtitleBus.push(box);
      }
      c.restore();
    }
    c.restore();
    if (!runBoxes.length) return { box: null, runBoxes, walkEdges };
    const left = Math.min(...runBoxes.map(b => b.x)), top = Math.min(...runBoxes.map(b => b.y));
    const box = { x: left, y: top, w: Math.max(...runBoxes.map(b => b.x + b.w)) - left, h: Math.max(...runBoxes.map(b => b.y + b.h)) - top };
    return { box, runBoxes, walkEdges };
  }

  // ---------- Poster-scale kinetic typography (legacy API, now without default black outline) ----------
  function drawPosterLine(c, cfg) {
    if (window.NO_LYRICS) return null;
    if (cfg.runs) return drawLyricRuns(c, cfg).box;
    const {
      t = 0, text = '', x = W / 2, y = H / 2, size = 96, maxWidth = 1160, at = 0, end = Infinity,
      align = 'center', gradient = null, fill = '#F6EEDC', stroke = null, strokeW = null,
      shadow = true, glow = null, tile = false, tileCol = '#24222A', tileStroke = 'rgba(255,255,255,0.14)',
      rot = 0, charTilt = 0.05, stagger = 0.045, spacing = 1.02, beat = null, enter = 'slideUp',
      font = FONT_DISPLAY, weight = '800', kind = 'climax', alpha = 1, exit = 0.24, vertical = false,
    } = cfg;
    if (t < at || t > end + 0.01 || alpha <= 0.01) return null;
    const fadeOut = (exit > 0 && Number.isFinite(end)) ? 1 - easeOut(seg(t, end - exit, end)) : 1;
    if (fadeOut <= 0.01) return null;
    const src = cfg.items || text;
    const items = typeof src === 'string'
      ? [...src].map(ch => ({ ch }))
      : src.map(it => (typeof it === 'string' ? { ch: it } : it));
    if (!items.length) return null;
    const n = items.length;
    const measureItem = (it, baseSz) => {
      const sz = it.size ? it.size * (baseSz / size) : baseSz * (it.scale || 1);
      c.font = `${weight} ${sz}px ${font}`;
      return (vertical ? sz : c.measureText(it.ch).width) * spacing;
    };
    let fitSize = size;
    c.save();
    let advances = items.map((it) => measureItem(it, fitSize));
    let total = advances.reduce((a, b) => a + b, 0);
    if (!vertical && maxWidth && total > maxWidth) {
      const k = maxWidth / total;
      fitSize = Math.max(10, fitSize * k);
      advances = items.map((it) => measureItem(it, fitSize));
      total = advances.reduce((a, b) => a + b, 0);
    }
    if (glow && !window.NO_DECOR) window.DesktopFX.drawLightPool(c, x, y, glow[1] ?? fitSize * 3, glow[0] || '#E8B25C', (glow[2] ?? 0.35) * alpha * fadeOut);
    let gradFill = fill;
    if (gradient) {
      const gx0 = vertical ? -fitSize / 2 : (align === 'left' ? 0 : (align === 'right' ? -total : -total / 2));
      const gy0 = vertical ? -total / 2 : -fitSize / 2;
      const g = c.createLinearGradient(gx0, gy0, vertical ? fitSize / 2 : gx0 + total, vertical ? total / 2 : fitSize / 2);
      g.addColorStop(0, gradient[0]); g.addColorStop(1, gradient[1] || gradient[0]);
      gradFill = g;
    }
    let cursor = align === 'left' ? 0 : (align === 'right' ? -total : -total / 2);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let drawnText = '';
    const hasTransform = typeof c.getTransform === 'function';
    const accumCorners = (hw, hh) => {
      if (hasTransform) {
        const m = c.getTransform();
        for (const [lx, ly] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) {
          const sx = m.a * lx + m.c * ly + m.e;
          const sy = m.b * lx + m.d * ly + m.f;
          if (sx < minX) minX = sx; if (sy < minY) minY = sy;
          if (sx > maxX) maxX = sx; if (sy > maxY) maxY = sy;
        }
      }
    };
    c.translate(x, y);
    if (rot) c.rotate(rot);
    c.globalAlpha *= alpha * fadeOut;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const it = items[i];
      const adv = advances[i];
      const pos = cursor + adv / 2;
      cursor += adv;
      if (it.ch === ' ') continue;
      const sz = it.size ? it.size * (fitSize / size) : fitSize * (it.scale || 1);
      const startAt = at + i * stagger + (it.at || 0);
      const age = t - startAt;
      if (age < 0) continue;
      const pop = enter === 'pop' ? (age < 0.26 ? backOut(age / 0.26) : 1) : (enter === 'slideUp' ? backOut(clamp(age / 0.24)) : 1);
      const slide = enter === 'slideUp' ? (1 - easeOut(clamp(age / 0.24))) * sz * 0.5 : 0;
      let bScale = 1, bDy = 0;
      if (beat) {
        const bp = (t - (beat.offset || 0)) * ((beat.bpm || 120) / 60);
        const hit = Math.exp(-((bp % 1 + 1) % 1) * 6);
        bScale += hit * (beat.amp ?? 0.06) * (i % 2 ? 0.7 : 1);
        bDy -= hit * sz * 0.05;
      }
      const tilt = (it.rot ?? ((i % 2 === 0 ? -1 : 1) * charTilt)) + Math.sin(t * 2.2 + i * 1.3) * 0.006;
      const dx = vertical ? 0 : pos;
      const dy = (vertical ? pos : 0) + (it.dy ?? 0) + bDy + slide;
      c.save();
      c.translate(dx, dy);
      c.rotate(tilt);
      c.scale(pop * bScale, pop * bScale);
      c.font = `${weight} ${Math.round(sz)}px ${font}`;
      const glyphW = c.measureText(it.ch).width;
      const tw = glyphW + sz * 0.36, th = sz * 1.2;
      if (tile) {
        c.save();
        c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 12; c.shadowOffsetY = 6;
        c.fillStyle = it.tileCol || tileCol;
        c.beginPath(); c.roundRect(-tw / 2, -th / 2, tw, th, sz * 0.045); c.fill();
        c.restore();
        c.strokeStyle = tileStroke; c.lineWidth = 1.2;
        c.beginPath(); c.roundRect(-tw / 2 + 0.6, -th / 2 + 0.6, tw - 1.2, th - 1.2, sz * 0.045); c.stroke();
      }
      if (shadow) { c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 14; c.shadowOffsetY = 6; }
      const sw = strokeW == null ? sz * 0.10 : strokeW * (sz / size);
      if (stroke && sw > 0) { c.lineWidth = sw; c.strokeStyle = it.stroke || stroke; c.strokeText(it.ch, 0, 0); }
      c.shadowColor = 'transparent';
      c.fillStyle = it.col || (gradient ? gradFill : fill);
      c.fillText(it.ch, 0, 0);
      accumCorners((tile ? tw : glyphW) * 0.5, (tile ? th : sz * 1.15) * 0.5);
      c.restore();
      drawnText += it.ch;
    }
    c.restore();
    if (!drawnText) return null;
    const box = (hasTransform && Number.isFinite(minX))
      ? { x: minX, y: minY, w: Math.max(0, maxX - minX), h: Math.max(0, maxY - minY), kind, carrier: cfg.carrier, phrase: items.map(i => i.ch).join(''), text: drawnText }
      : { x: x - total / 2, y: y - fitSize * 0.6, w: total, h: fitSize * 1.2, kind, carrier: cfg.carrier, phrase: items.map(i => i.ch).join(''), text: drawnText };
    if (window.SubtitleBus) window.SubtitleBus.push(box);
    return box;
  }

  // ---------- CLIMAX_EVENTS: editorial beat-slammed keywords (no thick cartoon outline) ----------
  function drawClimaxImpact(c, W2, H2, t, cfg) {
    if (window.NO_LYRICS || NO_SUB || window.NO_SUBTITLES) return;
    if (!cfg || !cfg.items || !cfg.items.length) return;
    const firstAt = cfg.items[0].at, endAt = cfg.end;
    if (t < firstAt || t > endAt) return;
    const fadeOut = 1 - easeOut(seg(t, endAt - 0.24, endAt));
    if (fadeOut <= 0.01) return;
    const cx = cfg.x ?? W2 / 2;
    const cy = cfg.y ?? H2 * 0.34;
    const size = cfg.size ?? 92;
    const gap = cfg.gap ?? size * 1.08;
    const n = cfg.items.length;
    const startX = cx - ((n - 1) * gap) / 2;
    const palette = cfg.palette || ['#F6EEDC', '#E8B25C', '#C2593F'];
    c.save();
    c.globalAlpha = fadeOut;
    const drawnChars = [];
    for (let i = 0; i < n; i++) {
      const it = cfg.items[i];
      if (t < it.at) continue;
      drawnChars.push(it.ch);
      const age = t - it.at;
      const pop = age < 0.26 ? backOut(age / 0.26) : 1 + Math.sin(age * 16) * 0.02 * Math.exp(-age * 3);
      const tilt = (it.rot ?? ((i % 2 === 0 ? -1 : 1) * 0.045));
      const x = startX + i * gap, y = cy + (i % 2 === 0 ? -6 : 6);
      if (age < 0.28 && !window.NO_DECOR) {
        const bp = age / 0.28;
        c.save(); c.translate(x, y); c.globalAlpha = (1 - bp) * 0.7 * fadeOut;
        c.fillStyle = '#F3E9D2';
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2 + i * 0.5;
          const rr = 46 + bp * 40;
          c.fillRect(Math.cos(ang) * rr - 2, Math.sin(ang) * rr - 2, 4, 4);
        }
        c.restore();
      }
      c.save();
      c.translate(x, y); c.rotate(tilt); c.scale(pop, pop);
      c.font = `800 ${size}px ${FONT_DISPLAY}`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const fg = it.col || palette[i % palette.length];
      c.save();
      c.shadowColor = 'rgba(8,6,10,0.6)'; c.shadowBlur = 16; c.shadowOffsetY = 7;
      c.fillStyle = fg; c.fillText(it.ch, 0, 0);
      c.restore();
      // thin accent underline in the secondary colour
      c.fillStyle = palette[(i + 1) % palette.length];
      c.fillRect(-size * 0.22, size * 0.5, size * 0.44, Math.max(2, size * 0.028));
      c.restore();
    }
    const lastAt = cfg.items[n - 1].at;
    if (cfg.en && t >= lastAt + 0.08) {
      const ePop = backOut(clamp((t - (lastAt + 0.08)) / 0.25));
      c.save();
      c.translate(cx, cy + size * 0.78); c.scale(ePop, ePop);
      c.font = `600 22px ${FONT_MONO}`;
      const tw = c.measureText(cfg.en).width + 40;
      c.fillStyle = 'rgba(22,21,26,0.86)'; c.beginPath(); c.roundRect(-tw / 2, -18, tw, 36, 5); c.fill();
      c.strokeStyle = 'rgba(232,178,92,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(-tw / 2 + 0.6, -17.4, tw - 1.2, 34.8, 5); c.stroke();
      c.fillStyle = '#E8B25C'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cfg.en, 0, 1);
      c.restore();
    }
    c.restore();
    if (!drawnChars.length) return;
    const boxW = Math.max(gap, drawnChars.length * gap);
    window.SubtitleBus.push({ x: cx - boxW / 2, y: cy - size * 0.65, w: boxW, h: (cfg.en && t >= lastAt + 0.08) ? size * 1.7 : size * 1.3, kind: 'climax', text: drawnChars.join('') });
  }

  function drawClimaxPoetry(c, W2, H2, t, cfg) {
    if (window.NO_LYRICS || NO_SUB || window.NO_SUBTITLES) return;
    if (!cfg || t < cfg.start || t > cfg.end) return;
    const a = clamp(Math.min(easeOut(seg(t, cfg.start, cfg.start + 0.55)), 1 - easeOut(seg(t, cfg.end - 0.55, cfg.end))));
    if (a <= 0.01) return;
    const cy = cfg.y ?? H2 * 0.26;
    const drift = (1 - easeOut(seg(t, cfg.start, cfg.end))) * 14;
    const size = cfg.size ?? 64;
    c.save();
    c.globalAlpha = a;
    c.translate(W2 / 2, cy + drift);
    if (!window.NO_DECOR) {
      const aura = c.createRadialGradient(0, 0, 10, 0, 0, 360);
      aura.addColorStop(0, 'rgba(243, 233, 210, 0.14)'); aura.addColorStop(1, 'rgba(243, 233, 210, 0)');
      c.fillStyle = aura; c.beginPath(); c.ellipse(0, 0, 360, 90, 0, 0, Math.PI * 2); c.fill();
    }
    c.font = `600 ${size}px ${FONT_SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(8,6,10,0.62)'; c.shadowBlur = 16; c.shadowOffsetY = 5;
    c.fillStyle = cfg.col || '#F6EEDC';
    c.fillText(cfg.zh, 0, -10, W2 - 120);
    if (cfg.en) {
      c.font = `600 ${Math.round(size * 0.34)}px ${FONT_MONO}`;
      c.shadowBlur = 10; c.shadowOffsetY = 3;
      c.fillStyle = '#E8B25C';
      c.fillText(cfg.en, 0, size * 0.82, W2 - 120);
    }
    c.restore();
    window.SubtitleBus.push({ x: W2 / 2 - (W2 - 120) / 2, y: cy + drift - size * 0.7, w: W2 - 120, h: cfg.en ? size * 2.0 : size * 1.4, kind: 'climax', text: cfg.zh });
  }

  return { drawLyricRuns, drawSubtitles, drawPosterLine, drawClimaxImpact, drawClimaxPoetry, drawEnglishSubline, MATERIALS };
})();
