/**
 * desktop_fx.js — Universal primitives + cinematic pixel-art wallpaper breaks + screen-to-room zoom
 * for desktop-os-mv (zero-dependency Canvas 2D, 1280×720). v4: dithered skies, soft cross-ray
 * pixel suns with stepped halos, three-tone pixel clouds, rim-lit hills, richer firework and
 * fine film grain. Every v3 export and option stays backward compatible.
 *
 * Universal primitives: envelope, sampleTrajectory, handoff, parallaxX, drawForegroundPass,
 * drawLightPool, applyLightResponse, drawSoftBlob, emitBurst, drawMirror, drawWorldText.
 * Pixel wallpaper primitives: drawPixelSky, drawPixelStars, drawPixelSun, drawPixelMoon,
 * drawPixelCloud, drawPixelHills, drawPixelWater, drawPixelFirework.
 * Texture helpers: drawGrain, drawVignette.
 * Camera helper: drawLaptopRoomZoom (seamless zoom between live desktop & physical room).
 * All decorative effects respect `window.NO_DECOR` (set by timeline.js from ?nodecor=1).
 */
window.DesktopFX = (() => {
  const W = 1280, H = 720;
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function hexToRgb(col) {
    const s = String(col || '#ffffff').trim();
    const m = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (m) return [clamp(Math.round(Number(m[1])), 0, 255), clamp(Math.round(Number(m[2])), 0, 255), clamp(Math.round(Number(m[3])), 0, 255)];
    const h = s.replace('#', '');
    const full = h.length === 3 ? h.split('').map(ch => ch + ch).join('') : h.padEnd(6, '0').slice(0, 6);
    const v = parseInt(full, 16);
    if (!Number.isFinite(v)) return [255, 255, 255];
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function rgba(hex, a) { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},${a})`; }
  function mixCol(a, b, k) {
    const A = hexToRgb(a), B = hexToRgb(b); k = clamp(k);
    const toHex = i => clamp(Math.round(lerp(A[i], B[i], k)), 0, 255).toString(16).padStart(2, '0');
    return `#${toHex(0)}${toHex(1)}${toHex(2)}`;
  }

  // ---------- Universal v2 time / motion helpers ----------
  function shakeXY(t, amt = 6) {
    if (window.NO_DECOR) return [0, 0];
    const f = Math.floor(t * 24);
    return [(hash(f * 1.7) - 0.5) * 2 * amt, (hash(f * 2.9 + 7) - 0.5) * 2 * amt];
  }

  function envelope(t, t0, opts = {}) {
    const { attack = 0.2, hold = 0, decay = 0.8, power = 2 } = opts;
    const age = t - t0;
    if (age < 0) return 0;
    if (attack > 0 && age < attack) return Math.pow(clamp(age / attack), 1 / Math.max(0.25, power));
    if (age < attack + hold) return 1;
    const d = age - attack - hold;
    return decay > 0 ? Math.pow(clamp(1 - d / decay), power) : 0;
  }

  function sampleTrajectory(P, opts = {}) {
    const pts = P.slice();
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1;
    const dur = opts.dur || 1;
    const at = (k) => {
      const target = clamp(k) * total;
      let i = 1;
      while (i < lens.length - 1 && lens[i] < target) i++;
      const f = clamp((target - lens[i - 1]) / Math.max(1e-5, lens[i] - lens[i - 1]));
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), tx: dx / d, ty: dy / d, angle: Math.atan2(dy, dx), speed: total / Math.max(1e-3, dur) };
    };
    return { pts, totalLen: total, at, tangent: (k) => { const s = at(k); return [s.tx, s.ty]; }, speed: (k) => at(k).speed };
  }

  function handoff(state, dt, opts = {}) {
    const { gravity = 0, drag = 0 } = opts;
    const t = Math.max(0, dt);
    const decay = drag > 0 ? Math.exp(-drag * t) : 1;
    const vx = (state.vx || 0) * decay;
    const vy = (state.vy || 0) * decay + gravity * t;
    const x = (state.x || 0) + (state.vx || 0) * (drag > 0 ? (1 - decay) / drag : t);
    const y = (state.y || 0) + (state.vy || 0) * (drag > 0 ? (1 - decay) / drag : t) + 0.5 * gravity * t * t;
    return { x, y, vx, vy, rot: (state.rot || 0) + (state.av || 0) * t, av: state.av || 0 };
  }

  // ---------- Depth / camera helpers ----------
  function parallaxX(x, factor = 0.5, camX = 640, W2 = W) {
    return W2 * 0.5 + (x - W2 * 0.5) - (camX - W2 * 0.5) * factor;
  }

  function drawForegroundPass(c, fn, dx = 0, opts = {}) {
    if (!fn) return;
    c.save();
    if (opts.alpha != null) c.globalAlpha *= opts.alpha;
    c.translate(dx, 0);
    fn(c, dx);
    c.restore();
  }

  // ---------- Light & color response ----------
  /** Localized additive light pool (stage light, lamp, screen glow, firework burst). */
  function drawLightPool(c, x, y, r, col = '#ffe8a8', intensity = 0.65, opts = {}) {
    if (window.NO_DECOR || intensity <= 0.01 || r < 2) return;
    const { falloff = 2 } = opts;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(clamp(1 / (falloff + 1), 0.15, 0.7), rgba(col, 0.16));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha *= clamp(intensity);
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  /** Additive light spill composited ON TOP of already-drawn characters/surfaces. */
  function applyLightResponse(c, x, y, r, col = '#ffe6a0', intensity = 0.42) {
    return drawLightPool(c, x, y, r, col, intensity, { falloff: 1.8 });
  }

  /** Soft atmospheric blob (mist, glow mass, cloud tint — prop-agnostic). */
  function drawSoftBlob(c, x, y, r, col = '#ffe8b8', opts = {}) {
    const { opacity = 0.42, lobes = 3, seed = 7 } = opts;
    if (window.NO_DECOR || opacity <= 0.01 || r < 2) return;
    c.save();
    c.globalAlpha *= clamp(opacity);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + hash(seed * 13 + i * 7) * 1.1;
      const dist = r * (0.14 + hash(seed * 19 + i) * 0.22);
      const bx = x + Math.cos(a) * dist, by = y + Math.sin(a) * dist;
      const br = r * (0.65 + hash(seed * 29 + i * 3) * 0.35);
      const g = c.createRadialGradient(bx, by, br * 0.08, bx, by, br);
      g.addColorStop(0, rgba(col, 0.9));
      g.addColorStop(1, rgba(col, 0));
      c.fillStyle = g;
      c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  /**
   * Generic physics-driven burst emitter (pixel sparks, confetti, petals, splashes, hearts).
   * Disabled automatically under `--no-decor` so motion audits measure true acting.
   */
  function emitBurst(c, spec, t) {
    if (window.NO_DECOR || !spec) return;
    const {
      at = 0, x = 640, y = 360, count = 24, shape = 'pixel',
      spread = Math.PI * 2, baseAngle = -Math.PI / 2, speed = 180, gravity = 240,
      delay = 0.35, life = 1.6, size = 8, rotSpeed = 3.2,
      colors = ['#E8B25C', '#D97757', '#C48F86', '#8FA98F', '#F6EEDC'],
      fade = 1.3, flip = false, shadow = false, glowAmt = 0, seed = 17, drawParticle = null, square = null,
    } = spec;
    if (t < at || t > at + delay + life + 0.5) return;
    const n = Math.min(60, Math.max(1, count));
    if (glowAmt > 0.02) {
      const env = envelope(t, at, { attack: 0.12, hold: 0.20, decay: life * 0.85 });
      if (env > 0.02) drawLightPool(c, x, y, speed * 0.9, colors[0] || '#ffe8a8', env * glowAmt);
    }
    c.save();
    for (let i = 0; i < n; i++) {
      const d0 = hash(seed * 31 + i * 7.1) * delay;
      const age = t - (at + d0);
      if (age < 0 || age > life) continue;
      const p = age / life;
      const a = baseAngle + (hash(seed * 13 + i * 19.3) - 0.5) * spread;
      const sp = speed * (0.45 + hash(seed * 23 + i * 11.7) * 0.85);
      const px = x + Math.cos(a) * sp * age;
      const py = y + Math.sin(a) * sp * age + 0.5 * gravity * age * age;
      const sz = size * (0.65 + hash(seed * 7 + i * 29.1) * 0.7) * (1 - p * 0.3);
      const alpha = Math.pow(clamp(1 - p), fade);
      const col = colors[i % colors.length];
      c.save();
      c.globalAlpha *= alpha;
      c.translate(px, py);
      if (shape !== 'pixel') c.rotate(age * rotSpeed * (i % 2 ? 1 : -1) + i);
      if (flip) c.scale(Math.cos(age * 6.2 + i * 1.7), 1);
      if (shadow) { c.shadowColor = 'rgba(10, 12, 24, 0.35)'; c.shadowBlur = 4; c.shadowOffsetY = 3; }
      const isSquare = square == null ? (shape === 'pixel' || shape === 'confetti') : square;
      if (drawParticle) {
        drawParticle(c, { i, age, p, sz, col, alpha });
      } else if (isSquare) {
        const s = Math.max(2, Math.round(sz));
        c.fillStyle = col;
        c.fillRect(-s / 2, -s / 2, s, s);
      } else if (shape === 'petal') {
        c.fillStyle = col;
        c.beginPath(); c.ellipse(0, 0, sz, sz * 0.52, 0, 0, Math.PI * 2); c.fill();
      } else if (shape === 'spark') {
        c.strokeStyle = col; c.lineWidth = Math.max(2, sz * 0.26); c.lineCap = 'round';
        c.beginPath(); c.moveTo(-sz, 0); c.lineTo(sz, 0); c.stroke();
      } else {
        c.fillStyle = col;
        c.beginPath(); c.arc(0, 0, sz * 0.5, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
    c.restore();
  }

  /** Generic planar mirror reflection (water, glass, polished desk/screen). */
  function drawMirror(c, W2, H2, surfaceY, drawFn, opts = {}) {
    const { squash = 0.78, fade = 0.55, tint = 'rgba(10, 16, 40, 0.42)', ripple = 0.4, t = 0, rippleCol = 'rgba(255, 248, 232, 0.24)' } = opts;
    c.save();
    c.beginPath(); c.rect(-40, surfaceY, W2 + 80, H2 - surfaceY + 60); c.clip();
    c.save();
    c.globalAlpha *= clamp(fade);
    c.translate(0, surfaceY * (1 + squash));
    c.scale(1, -squash);
    if (drawFn) drawFn(c);
    c.restore();
    if (tint) { c.fillStyle = tint; c.fillRect(-40, surfaceY, W2 + 80, H2 - surfaceY + 60); }
    if (ripple > 0.05 && !window.NO_DECOR) {
      c.fillStyle = rippleCol;
      for (let i = 0; i < 6; i++) {
        const ry = surfaceY + 12 + i * 24;
        const rw = 140 + (i % 3) * 90;
        const rx = W2 * 0.5 - rw * 0.5 + Math.sin(t * 2.4 + i * 1.3) * 24 * ripple;
        c.fillRect(rx, ry, rw, 3);
      }
    }
    c.restore();
  }

  // ---------- Universal world-space text ----------
  /**
   * Universal world-space diegetic text API (signs, terminal labels, neon, sky typography,
   * sticker words, mail stamps). Draws in current canvas transform/Z-order, uses real
   * proportional `measureText()` advances, auto-shrinks when `maxWidth` is exceeded, and
   * registers its screen-space bbox with `SubtitleBus`.
   * Returns `{ x, y, w, h, kind: 'world', text }` — size badges/ribbons from this bbox.
   */
  function drawWorldText(c, txt, x, y, size = 34, col = '#ffffff', opts = {}) {
    if (window.NO_LYRICS || !txt) return { x, y, w: 0, h: 0 };
    const {
      font = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif',
      weight = '700', stroke = null, strokeW = size * 0.12, shadow = true,
      glowCol = null, glowR = size * 1.4, glowA = 0.35,
      rot = 0, vertical = false, spacing = vertical ? 1.08 : 1.04, maxWidth = null,
      align = 'center', wobble = 0.0, perChar = null, alpha = 1, t = 0,
    } = opts;
    if (!txt || alpha <= 0.01) return { x, y, w: 0, h: 0 };
    const chars = [...String(txt)];
    if (glowCol && !window.NO_DECOR) drawLightPool(c, x, y, glowR, glowCol, glowA * alpha);
    c.save();
    c.globalAlpha *= alpha;
    c.translate(x, y);
    if (rot) c.rotate(rot);
    let fitSize = size;
    c.font = `${weight} ${fitSize}px ${font}`;
    let advances = chars.map((ch) => Math.max(fitSize * 0.34, c.measureText(ch).width) * spacing);
    let totalSpan = vertical ? (fitSize * spacing * chars.length) : advances.reduce((a, b) => a + b, 0);
    if (!vertical && maxWidth && totalSpan > maxWidth) {
      const ratio = Math.max(0.08, maxWidth / totalSpan);
      fitSize = Math.max(6, size * ratio);
      c.font = `${weight} ${fitSize}px ${font}`;
      advances = chars.map((ch) => Math.max(fitSize * 0.34, c.measureText(ch).width) * spacing);
      totalSpan = advances.reduce((a, b) => a + b, 0);
    }
    const fitStrokeW = strokeW * (fitSize / Math.max(1, size));
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const stepV = fitSize * spacing;
    let cursorX = align === 'left' ? 0 : (align === 'right' ? -totalSpan : -totalSpan * 0.5);
    const startY = -totalSpan * 0.5 + stepV * 0.5;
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
    for (let i = 0; i < chars.length; i++) {
      const adv = advances[i];
      const mod = perChar ? (perChar(i, t) || {}) : {};
      const aC = mod.alpha ?? 1;
      const baseCx = vertical ? 0 : (cursorX + adv * 0.5);
      cursorX += adv;
      if (aC <= 0.01 || chars[i] === ' ') continue;
      const cx = baseCx + (mod.dx || 0);
      const cy = (vertical ? startY + i * stepV : 0) + (mod.dy || 0);
      const wRot = (hash(i * 19 + 5) - 0.5) * 2 * wobble + (mod.rot || 0);
      const sc = mod.scale ?? 1;
      c.save();
      c.globalAlpha *= aC;
      c.translate(cx, cy);
      if (wRot) c.rotate(wRot);
      if (sc !== 1) c.scale(sc, sc);
      if (shadow) { c.shadowColor = 'rgba(8, 10, 22, 0.46)'; c.shadowBlur = 9; c.shadowOffsetY = 3; }
      if (stroke && fitStrokeW > 0) { c.lineWidth = fitStrokeW; c.strokeStyle = stroke; c.strokeText(chars[i], 0, 0); }
      c.shadowColor = 'transparent';
      c.fillStyle = mod.col || col;
      c.fillText(chars[i], 0, 0);
      accumCorners(Math.max(adv * 0.5, fitSize * 0.35), fitSize * 0.62);
      c.restore();
      drawnText += chars[i];
    }
    c.restore();

    if (!drawnText) return { x, y, w: 0, h: 0 };
    let box;
    if (hasTransform && Number.isFinite(minX)) {
      box = { x: minX, y: minY, w: Math.max(0, maxX - minX), h: Math.max(0, maxY - minY), kind: 'world', text: drawnText };
    } else {
      const measuredW = vertical ? fitSize * 1.2 : totalSpan;
      const measuredH = vertical ? totalSpan : fitSize * 1.25;
      const ox = align === 'left' ? 0 : (align === 'right' ? -measuredW : -measuredW / 2);
      box = { x: x + ox, y: y - measuredH / 2, w: measuredW, h: measuredH, kind: 'world', text: drawnText };
    }
    if (opts.carrier) box.carrier = opts.carrier;
    if (window.SubtitleBus) window.SubtitleBus.push(box);
    return box;
  }

  // ---------- Pixel-art wallpaper breaks (v4: dithered bands, soft light) ----------
  function drawPixelSky(c, W2, H2, opts = {}) {
    const { colors = ['#0a0f24', '#141a3e', '#2b1f5a', '#5b2d6f', '#a24a7e'], bands = 18, y0 = 0, y1 = H2, dither = false } = opts;
    const n = Math.max(2, bands);
    const bandH = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const pos = k * (colors.length - 1);
      const i0 = Math.min(colors.length - 1, Math.floor(pos)), i1 = Math.min(colors.length - 1, i0 + 1);
      const col = mixCol(colors[i0], colors[i1], pos - i0);
      const ya = Math.round(y0 + bandH * i), yb = Math.round(y0 + bandH * (i + 1));
      c.fillStyle = col; c.fillRect(0, ya, W2, yb - ya + 1);
      // ordered checker dither across the seam for a softer pixel gradient
      if (dither && i > 0 && bandH >= 4) {
        const nextK = (i + 1) / (n - 1);
        const npos = nextK * (colors.length - 1);
        const j0 = Math.min(colors.length - 1, Math.floor(npos)), j1 = Math.min(colors.length - 1, j0 + 1);
        const nextCol = mixCol(colors[j0], colors[j1], npos - j0);
        if (nextCol !== col) {
          const rows = Math.min(2, Math.floor(bandH / 4));
          c.fillStyle = nextCol;
          for (let r = 0; r < rows; r++) {
            const yrow = ya - rows + r;
            for (let x = (r % 2); x < W2; x += 2) c.fillRect(x, yrow, 1, 1);
          }
        }
      }
    }
  }

  function drawPixelStars(c, t, opts = {}) {
    const { count = 46, w = W, maxY = 380, seed = 7, col = '#ffffff', alpha = 1, yMin = 30 } = opts;
    for (let i = 0; i < count; i++) {
      const sx = Math.round(hash(seed * 11 + i * 7.3) * w);
      const sy = Math.round(yMin + hash(seed * 17 + i * 3.1) * (maxY - yMin));
      const ph = hash(seed * 5 + i) * 6.28;
      const tw = window.NO_DECOR ? 0.78 : (0.55 + 0.45 * Math.sin(t * (2.0 + hash(i) * 2.5) + ph));
      const s = i % 5 === 0 ? 3 : 2;
      c.fillStyle = rgba(col, alpha * tw);
      c.fillRect(sx, sy, s, s);
      if (i % 11 === 0 && tw > 0.82) { c.fillStyle = rgba(col, alpha * tw * 0.5); c.fillRect(sx - 2, sy + 0.5, 2, 1); c.fillRect(sx + s, sy + 0.5, 2, 1); c.fillRect(sx + 0.5, sy - 2, 1, 2); c.fillRect(sx + 0.5, sy + s, 1, 2); }
    }
  }

  function drawPixelDisc(c, cx, cy, r, col, opts = {}) {
    const { cell = Math.max(4, Math.round(r / 6)), hole = null, holeOff = [0, 0], glowCol = null, glowA = 0.5, alpha = 1 } = opts;
    if (glowCol && !window.NO_DECOR) drawLightPool(c, cx, cy, r * 3.2, glowCol, glowA);
    c.save(); c.globalAlpha *= alpha;
    c.fillStyle = col;
    const steps = Math.ceil(r / cell);
    for (let gy = -steps; gy <= steps; gy++) for (let gx = -steps; gx <= steps; gx++) {
      const dx = gx * cell + cell / 2, dy = gy * cell + cell / 2;
      if (dx * dx + dy * dy > r * r) continue;
      if (hole) {
        const hx = dx - holeOff[0] * r, hy = dy - holeOff[1] * r;
        if (hx * hx + hy * hy < hole * hole) continue;
      }
      c.fillRect(Math.round(cx + gx * cell), Math.round(cy + gy * cell), cell, cell);
    }
    c.restore();
  }

  /** Soft pixel sun: stepped halo rings + thin cross-ray ticks (no chunky cartoon spikes). */
  function drawPixelSun(c, x, y, r = 46, opts = {}) {
    const { col = '#F2C572', core = '#FFF3C9', rayCol = null, t = 0, rays = true, glow = true, soft = true } = opts;
    if (!soft) {
      if (rays) {
        c.fillStyle = rayCol || col;
        const cell = Math.max(4, Math.round(r / 6)), rl = r * 0.55;
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 + 0.2 + Math.sin(t * 1.4 + k) * 0.03;
          const rr = r + 6 + (k % 2 ? 4 : 0) + Math.sin(t * 3 + k) * 2;
          const px = Math.round((x + Math.cos(a) * (rr + rl * 0.5)) / cell) * cell;
          const py = Math.round((y + Math.sin(a) * (rr + rl * 0.5)) / cell) * cell;
          c.fillRect(Math.round(px - cell), Math.round(py - cell), cell * 2, cell * 2);
        }
      }
      drawPixelDisc(c, x, y, r, col, opts);
      drawPixelDisc(c, x, y, r * 0.62, core, { cell: Math.max(4, Math.round(r / 7)), glowCol: glow ? col : null, glowA: 0.35 });
      return;
    }
    // stepped atmospheric halo
    if (glow && !window.NO_DECOR) drawLightPool(c, x, y, r * 4.2, col, 0.34);
    const cell0 = Math.max(3, Math.round(r / 10));
    if (glow) {
      drawPixelDisc(c, x, y, r * 2.15, col, { cell: cell0, alpha: 0.10 });
      drawPixelDisc(c, x, y, r * 1.55, col, { cell: cell0, alpha: 0.16 });
      drawPixelDisc(c, x, y, r * 1.18, col, { cell: cell0, alpha: 0.28 });
    }
    // thin cross rays (4 directions, 2 ticks each) — restrained, breathable
    if (rays) {
      c.fillStyle = rayCol || mixCol(col, '#FFF6D8', 0.35);
      const len = r * 1.85 + Math.sin(t * 2.1) * r * 0.05;
      const th = Math.max(2, Math.round(r * 0.075));
      const gap0 = r * 1.28;
      c.fillRect(Math.round(x - th / 2), Math.round(y - len), th, Math.round(len - gap0));
      c.fillRect(Math.round(x - th / 2), Math.round(y + gap0), th, Math.round(len - gap0));
      c.fillRect(Math.round(x - len), Math.round(y - th / 2), Math.round(len - gap0), th);
      c.fillRect(Math.round(x + gap0), Math.round(y - th / 2), Math.round(len - gap0), th);
      const dg = r * 1.0, dl = r * 0.42, td = Math.max(2, Math.round(th * 0.8));
      for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        c.fillRect(Math.round(x + sx * dg - (sx < 0 ? dl : 0)), Math.round(y + sy * dg - (sy < 0 ? td : 0)), Math.round(dl), td);
      }
    }
    // disc with warm gradient steps
    drawPixelDisc(c, x, y, r, col, { cell: Math.max(3, Math.round(r / 8)) });
    drawPixelDisc(c, x, y, r * 0.78, mixCol(col, core, 0.45), { cell: Math.max(3, Math.round(r / 8)) });
    drawPixelDisc(c, x, y, r * 0.52, core, { cell: Math.max(2, Math.round(r / 9)), alpha: 0.95 });
  }

  function drawPixelMoon(c, x, y, r = 34, opts = {}) {
    const { col = '#F3E6C0', holeCol = '#141a3e', t = 0 } = opts;
    drawPixelDisc(c, x, y, r, col, { cell: Math.max(3, Math.round(r / 7)), glowCol: '#F3E6C0', glowA: 0.28 });
    drawPixelDisc(c, x + r * 0.42, y - r * 0.18, r * 0.82, holeCol, { cell: Math.max(3, Math.round(r / 6)) });
  }

  /** Three-tone pixel cloud: highlight top, body, shaded underside. */
  function drawPixelCloud(c, x, y, s = 1, col = '#F4F1EA', alpha = 1) {
    c.save();
    c.globalAlpha *= alpha;
    const u = Math.max(3, Math.round(7 * s));
    const hi = mixCol(col, '#FFFFFF', 0.45);
    const sh = mixCol(col, '#3A4262', 0.26);
    // blocks [bx, by, bw, bh, tone] tone: 0 body, 1 highlight, 2 shade
    const blocks = [
      [1, -3, 4, 1.4, 1], [0, -2, 6, 1.6, 1],
      [-3, -0.6, 12, 1.8, 0], [2, -2.4, 4, 1.8, 0], [-1, -1.6, 5, 1.6, 0],
      [-4.5, 0.8, 15, 1.6, 0],
      [-3.6, 2.2, 13.2, 1.3, 2],
    ];
    for (const [bx, by, bw, bh, tone] of blocks) {
      c.fillStyle = tone === 1 ? hi : tone === 2 ? sh : col;
      c.fillRect(Math.round(x + bx * u), Math.round(y + by * u), Math.max(1, Math.round(bw * u)), Math.max(1, Math.round(bh * u)));
    }
    c.restore();
  }

  /**
   * Stepped pixel hills with optional rim light per layer.
   * opts.layers = [{ baseY, amp, step, col, seed, drift, freq, scroll, rim }]
   */
  function drawPixelHills(c, W2, H2, opts = {}) {
    const { layers = [], t = 0, camX = 0, offsetY = 0 } = opts;
    for (let li = 0; li < layers.length; li++) {
      const L = layers[li];
      const step = L.step || 22;
      const amp = L.amp ?? 60;
      const baseY = (L.baseY ?? 520) + offsetY;
      const freq = L.freq ?? 0.012;
      const drift = L.drift ?? 0.35 + li * 0.25;
      c.fillStyle = L.col || '#1b2148';
      for (let x = -step; x < W2 + step; x += step) {
        const wx = x + camX * drift + t * (L.scroll || 0);
        const h = Math.floor((Math.sin(wx * freq + (L.seed || 0) * 1.7) * 0.6 + Math.sin(wx * freq * 2.3 + (L.seed || 0)) * 0.4 + 1) * 0.5 * amp / 4) * 4;
        c.fillRect(x, baseY - h, step + 1, H2 - baseY + h + 40);
        if (L.rim) {
          c.fillStyle = L.rim;
          c.fillRect(x, baseY - h, step + 1, Math.max(2, Math.round(step * 0.12)));
          c.fillStyle = L.col || '#1b2148';
        }
      }
    }
  }

  /**
   * Pixel water: mirrors `drawAbove(c)` below `yShore` plus stepped shimmer bars.
   */
  function drawPixelWater(c, W2, H2, yShore, drawAbove, opts = {}) {
    const { t = 0, squash = 0.62, fade = 0.62, tint = 'rgba(8, 14, 38, 0.5)', bars = 9, col = '#F3E0B4' } = opts;
    drawMirror(c, W2, H2, yShore, drawAbove, { squash, fade, tint, ripple: window.NO_DECOR ? 0 : 0.5, t, rippleCol: 'rgba(255,255,255,0.0)' });
    if (window.NO_DECOR) return;
    c.save();
    for (let i = 0; i < bars; i++) {
      const y = yShore + 10 + i * (Math.max(14, (H2 - yShore) / (bars + 1)));
      const w = 60 + (i % 3) * 50 + Math.sin(t * 2.2 + i * 1.4) * 22;
      const x = W2 * 0.5 - w / 2 + Math.sin(t * 1.7 + i * 2.1) * 60 + (i - bars / 2) * 26;
      c.globalAlpha = 0.28 * (1 - i / (bars + 1)) + 0.08;
      c.fillStyle = col;
      c.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, Math.round(w / 4) * 4, 4);
      // broken companion bar for a shimmering reflection
      c.globalAlpha *= 0.55;
      c.fillRect(Math.round((x + w * 0.35 + 40) / 4) * 4, Math.round((y + 8) / 4) * 4, Math.round(w * 0.4 / 4) * 4, 3);
    }
    c.restore();
  }

  /** Convenience pixel firework: staggered square sparks + additive pool from emitBurst. */
  function drawPixelFirework(c, x, y, at, t, opts = {}) {
    const { colors = ['#F2C572', '#E07A5F', '#F6EEDC', '#8FA98F', '#C48F86'], count = 28, speed = 210, gravity = 150, life = 1.7, size = 8, seed = 17, glowAmt = 0.65 } = opts;
    emitBurst(c, { at, x, y, count, shape: 'pixel', speed, gravity, life, size, colors, delay: 0.12, seed, glowAmt }, t);
  }

  /** Arrow pointer cursor (also available as OSChrome.drawCursor). */
  function drawCursor(c, x, y, s = 1, opts = {}) {
    c.save();
    c.translate(x, y); c.scale(s, s);
    if (opts.alpha != null) c.globalAlpha *= opts.alpha;
    c.fillStyle = opts.fill || '#ffffff'; c.strokeStyle = opts.stroke || '#0b0d16'; c.lineWidth = 1.5; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 20); c.lineTo(5.4, 15.4); c.lineTo(9, 23); c.lineTo(12.2, 21.4); c.lineTo(8.6, 14.2); c.lineTo(15.4, 13.6); c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }

  // ---------- Texture layers: fine film grain + cinematic vignette ----------
  /** Subtle deterministic film grain (2px blocks). Disabled under NO_DECOR. */
  let grainBuffer;
  function drawGrain(c, W2 = W, H2 = H, t = 0, amount = 0.05) {
    if (window.NO_DECOR || amount <= 0) return;
    const w=Math.ceil(W2/3), h=Math.ceil(H2/3), f=Math.floor(t*24);
    if(!grainBuffer || grainBuffer.width!==w || grainBuffer.height!==h){
      grainBuffer=document.createElement('canvas'); grainBuffer.width=w; grainBuffer.height=h;
    }
    const ctx=grainBuffer.getContext('2d'),img=ctx.createImageData(w,h);
    const data=img.data; let i=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const r=hash(x*3*.37+y*3*.91+f*13.7);
      if(r>.86){data[i]=255;data[i+1]=244;data[i+2]=224;data[i+3]=amount*.9*255}
      else if(r>.5)data[i+3]=amount*255;
    }
    ctx.putImageData(img,0,0); c.save(); c.imageSmoothingEnabled=false;
    c.drawImage(grainBuffer,0,0,w*3,h*3); c.restore();
  }

  function drawVignette(c, W2 = W, H2 = H, strength = 0.46) {
    const g = c.createRadialGradient(W2 / 2, H2 * 0.48, W2 * 0.34, W2 / 2, H2 * 0.5, W2 * 0.74);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.72, `rgba(4,4,10,${strength * 0.35})`);
    g.addColorStop(1, `rgba(3,3,8,${strength})`);
    c.fillStyle = g; c.fillRect(0, 0, W2, H2);
  }

  // ---------- Screen-to-physical-room zoom ----------
  let _zoomBuf = null, _zoomBufCtx = null;
  // e=1 is the live desktop. e=0 is the physical room.
  function handoffPoint(screenPt, roomPt, e, screenRect) {
    return {
      x: lerp(roomPt.x, screenRect.x + screenPt.x * screenRect.w / W, clamp(e)),
      y: lerp(roomPt.y, screenRect.y + screenPt.y * screenRect.h / H, clamp(e)),
    };
  }

  // Cinematic pixel wallpaper themes: [sky top..horizon], hills [far, near], sun.
  const THEMES = {
    sunset_warm:  { sky: ['#241D3E', '#3B2A5A', '#6C3F6E', '#B15B64', '#E29A6C', '#F4C88A'], hills: ['#3A2250', '#1E132E'], rim: 'rgba(244,200,138,0.22)', sun: { x: 0.76, y: 0.46, r: 0.105, col: '#F2C572', core: '#FFF1C4' }, clouds: ['#F6DCC0', 0.55] },
    dawn_peach:   { sky: ['#38325F', '#5F4F8A', '#9D688E', '#D48A88', '#F2AF8C', '#F8CE9E'], hills: ['#5A3450', '#33203A'], rim: 'rgba(248,206,158,0.24)', sun: { x: 0.24, y: 0.44, r: 0.095, col: '#F4C889', core: '#FFF3D0' }, clouds: ['#FBE6D2', 0.5] },
    studio_paper: { sky: ['#E2C79B', '#EDD6AF', '#F3E2C2', '#EFD5A8', '#D9B486', '#BE8F6D'], hills: ['#B36A56', '#84474A'], rim: 'rgba(255,240,214,0.3)', sun: { x: 0.8, y: 0.3, r: 0.085, col: '#F0BE74', core: '#FFF4D6' }, clouds: ['#FFF7E8', 0.6] },
    twilight_dusk: { sky: ['#121834', '#222A58', '#433E7A', '#7A528E', '#B4758E', '#D79A98'], hills: ['#2A2450', '#14122B'], rim: 'rgba(215,154,152,0.2)', sun: { x: 0.7, y: 0.52, r: 0.1, col: '#E9A88E', core: '#F9D9BC' }, clouds: ['#D9B8D6', 0.4] },
    midnight_glow: { sky: ['#080D1E', '#101736', '#1A254E', '#243264', '#2E3D74'], hills: ['#0E1530', '#070B1A'], rim: 'rgba(160,190,240,0.12)', sun: null, moon: { x: 0.78, y: 0.24, r: 0.065, col: '#F3E6C0' }, stars: 90 },
    clear_sky:    { sky: ['#2B69B8', '#4A90D9', '#6FB2E8', '#93CCF4', '#C2E6FF'], hills: ['#4E7FA8', '#2E5A80'], rim: 'rgba(255,255,255,0.18)', sun: { x: 0.76, y: 0.28, r: 0.095, col: '#F4CE7A', core: '#FFF6DA' }, clouds: ['#FFFDF6', 0.86] },
    lamplit_night: { sky: ['#130F1E', '#1E1628', '#2C1D30', '#3D2634', '#553139'], hills: ['#241A2E', '#130D1B'], rim: 'rgba(232,178,92,0.14)', sun: null, moon: { x: 0.82, y: 0.2, r: 0.05, col: '#EBDDB8' }, stars: 46 },
  };

  function drawDesktopWallpaper(c, W2, H2, t, { theme = 'sunset_warm', camX = 0, minimal = false, dither = true } = {}) {
    const T = THEMES[theme] || THEMES.sunset_warm;
    c.save(); c.beginPath(); c.rect(0, 0, W2, H2); c.clip();
    // dithered pixel-band sky (crisp steps, no bland smooth gradient)
    drawPixelSky(c, W2, H2, { colors: T.sky, bands: Math.max(14, Math.round(H2 / 16)), y0: 0, y1: H2 * 0.86, dither });
    if (T.sky.length > 2) {
      const hg = c.createLinearGradient(0, H2 * 0.72, 0, H2);
      hg.addColorStop(0, rgba(T.sky[T.sky.length - 1], 0)); hg.addColorStop(1, rgba(T.sky[T.sky.length - 1], 0.55));
      c.fillStyle = hg; c.fillRect(0, H2 * 0.72, W2, H2 * 0.28);
    }
    if (T.stars) drawPixelStars(c, t, { w: W2, maxY: H2 * 0.66, count: Math.round(T.stars * (minimal ? 0.5 : 1)), yMin: 4 });
    if (T.moon) {
      const mx = T.moon.x * W2, my = T.moon.y * H2, mr = Math.max(8, H2 * T.moon.r);
      drawPixelMoon(c, mx, my, mr, { holeCol: T.sky[0], t });
    }
    if (T.sun) {
      const sx = T.sun.x * W2, sy = T.sun.y * H2, sr = Math.max(12, H2 * T.sun.r);
      if (!minimal) {
        drawLightPool(c, sx, sy, sr * 6, T.sun.col, 0.28);
        drawPixelSun(c, sx, sy, sr, { col: T.sun.col, core: T.sun.core, t, rays: true, glow: false });
      } else {
        drawPixelDisc(c, sx, sy, sr * 1.3, T.sun.col, { cell: Math.max(3, Math.round(sr / 5)) });
      }
    }
    if (T.clouds && !minimal) {
      const [cc, ca] = T.clouds;
      for (let i = 0; i < 5; i++) {
        const cx = ((i * 0.27 + 0.08 + t * 0.012) % 1.32 - 0.14) * W2;
        const cy = H2 * (0.2 + hash(i + 3) * 0.32);
        drawPixelCloud(c, cx, cy, H2 / 560, cc, (0.55 + hash(i + 9) * 0.3) * (ca / 0.8));
      }
    }
    // layered stepped hills with rim light
    drawPixelHills(c, W2, H2, {
      t, camX,
      layers: [
        { baseY: H2 * 0.71, amp: H2 * 0.10, step: Math.max(8, Math.round(W2 / 120)), col: T.hills[0], seed: 6, drift: 0.4, freq: 0.009, rim: T.rim },
        { baseY: H2 * 0.85, amp: H2 * 0.085, step: Math.max(8, Math.round(W2 / 100)), col: T.hills[1], seed: 9, drift: 0.75, freq: 0.011, rim: T.rim },
      ],
    });
    // soft atmospheric haze between hills and sky
    if (!window.NO_DECOR) {
      const haze = c.createLinearGradient(0, H2 * 0.62, 0, H2 * 0.82);
      haze.addColorStop(0, 'rgba(0,0,0,0)'); haze.addColorStop(0.5, rgba(T.sky[T.sky.length - 1], 0.12)); haze.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = haze; c.fillRect(0, H2 * 0.62, W2, H2 * 0.2);
    }
    c.restore();
  }

  function drawLaptopRoomZoom(c, W2, H2, p, roomDraw, screenDraw, opts = {}) {
    p = clamp(p);
    const e = opts.linear ? p : easeInOut(p);
    const rect = opts.screenRect || { x: 200, y: 252, w: 400, h: 225 };
    const rx = lerp(rect.x, 0, e), ry = lerp(rect.y, 0, e);
    const rw = lerp(rect.w, W2, e), rh = lerp(rect.h, H2, e);

    if (!_zoomBuf) { _zoomBuf = document.createElement('canvas'); _zoomBuf.width = W2; _zoomBuf.height = H2; _zoomBufCtx = _zoomBuf.getContext('2d'); }
    const sc = _zoomBufCtx;
    const boxesBefore = window.SubtitleBus ? window.SubtitleBus.boxes.length : 0;
    sc.save(); sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, W2, H2);
    if (screenDraw) screenDraw(sc, W2, H2);
    sc.restore();
    if (window.SubtitleBus && e < 1) {
      const sx = rw / W2, sy = rh / H2;
      for (let i = boxesBefore; i < window.SubtitleBus.boxes.length; i++) {
        const b = window.SubtitleBus.boxes[i];
        b.x = rx + b.x * sx; b.y = ry + b.y * sy; b.w *= sx; b.h *= sy;
      }
    }

    function finish(r) {
      opts.onScreenRect?.(r);
      if (opts.foregroundDraw) { c.save(); opts.foregroundDraw(c, e, r); c.restore(); }
    }
    if (e >= 1) { c.drawImage(_zoomBuf, 0, 0, W2, H2); finish({ x: 0, y: 0, w: W2, h: H2 }); return; }

    c.save();
    const push = 1 + 0.06 * e;
    c.translate(W2 / 2, H2 / 2); c.scale(push, push); c.translate(-W2 / 2, -H2 / 2);
    if (roomDraw) roomDraw(c, e);
    c.restore();

    c.save();
    const radius = lerp(9, 0, e);
    c.beginPath(); c.roundRect(rx, ry, rw, rh, radius); c.clip();
    c.drawImage(_zoomBuf, 0, 0, W2, H2, rx, ry, rw, rh);
    if (e < 0.98) {
      // glass reflection sweep across the laptop screen
      const g = c.createLinearGradient(rx, ry, rx + rw, ry + rh * 0.7);
      g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.38, 'rgba(255,255,255,0.0)'); g.addColorStop(0.62, 'rgba(255,255,255,0.04)'); g.addColorStop(1, 'rgba(255,255,255,0.0)');
      c.fillStyle = g; c.fillRect(rx, ry, rw, rh);
    }
    c.restore();
    finish({ x: rx, y: ry, w: rw, h: rh });
  }

  return {
    W, H, clamp, lerp, hexToRgb, rgba, mixCol,
    drawDesktopWallpaper, handoffPoint, shakeXY, envelope, sampleTrajectory, handoff, parallaxX, drawForegroundPass,
    drawLightPool, applyLightResponse, drawSoftBlob, emitBurst, drawMirror, drawWorldText,
    drawPixelSky, drawPixelStars, drawPixelDisc, drawPixelSun, drawPixelMoon, drawPixelCloud,
    drawPixelHills, drawPixelWater, drawPixelFirework, drawLaptopRoomZoom, drawCursor,
    drawGrain, drawVignette, THEMES,
  };
})();
