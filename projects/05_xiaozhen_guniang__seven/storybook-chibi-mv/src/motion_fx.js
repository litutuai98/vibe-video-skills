/**
 * motion_fx.js v3: Paper-craft cut-layer primitives, beat-synced camera & bounce, parallax particles,
 * world-integrated lantern typography, and story-driven transitions (torn-sky peel, Polaroid pull-out,
 * crumpled-paper camera wipe, split-screen seam, iris & flash) for storybook-chibi-mv.
 */
window.StorybookFX = (() => {
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /** Decays smoothly from 1 on every beat down toward 0. */
  function beatPulse(t, bpm = 120, k = 5.5, offset = 0) {
    const bp = (t - offset) * (bpm / 60);
    const f = bp - Math.floor(bp);
    return Math.exp(-f * k);
  }

  /** Beat-locked bounce & squash-stretch offsets for drawChibiSticker. */
  function beatBounce(t, bpm = 120, amp = 1.0, offset = 0) {
    const bp = (t - offset) * (bpm / 60);
    const f = bp - Math.floor(bp);
    const hit = Math.exp(-f * 6.5);
    const s = Math.sin(bp * Math.PI);
    return {
      dy: -Math.abs(s) * 14 * amp,
      sq: hit * 0.14 * amp,
      rot: Math.sin(bp * Math.PI) * 0.042 * amp,
    };
  }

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

  function parallaxX(x, factor = 0.5, camX = 640, W = 1280) {
    return W * 0.5 + (x - W * 0.5) - (camX - W * 0.5) * factor;
  }

  function drawForegroundPass(c, fn, dx = 0, opts = {}) {
    if (!fn) return;
    c.save();
    if (opts.alpha != null) c.globalAlpha *= opts.alpha;
    c.translate(dx, 0);
    fn(c, dx);
    c.restore();
  }

  function camBegin(c, W, H, cx = W / 2, cy = H / 2, zoom = 1, rot = 0) {
    c.save();
    c.translate(W / 2, H / 2);
    if (rot) c.rotate(rot);
    c.scale(zoom, zoom);
    c.translate(-cx, -cy);
  }
  function camEnd(c) { c.restore(); }

  // ---------- Tactile Cut-Paper Background Primitives ----------

  /**
   * Draws a cut-paper landscape / wave / hill layer with a deckled cream-white torn edge & soft paper shadow.
   * yFn(x) returns the top contour y for each x along [0..W].
   */
  function drawTornLayer(c, W, H, yFn, fillStyle, opts = {}) {
    const depth = opts.depth || 'mg';
    const dCfg = depth === 'fg'
      ? { deckle: 3.0, edgeW: 5.4, shadowBlur: 14, shadowAlpha: 0.26 }
      : (depth === 'bg' ? { deckle: 1.2, edgeW: 2.0, shadowBlur: 5, shadowAlpha: 0.10 }
      : { deckle: 2.4, edgeW: 4.2, shadowBlur: 11, shadowAlpha: 0.20 });
    const {
      step = 18, deckle = dCfg.deckle, seed = 11, edgeCol = '#f8f4ea',
      edgeW = dCfg.edgeW, shadow = true,
    } = opts;
    const pts = [];
    for (let x = -20; x <= W + 20; x += step) {
      const n = (hash(x * 0.17 + seed * 31) - 0.5) * 2 * deckle;
      pts.push([x, yFn(x) + n]);
    }
    c.save();
    if (shadow) {
      c.shadowColor = `rgba(30, 34, 48, ${dCfg.shadowAlpha})`;
      c.shadowBlur = dCfg.shadowBlur;
      c.shadowOffsetY = -3;
    }
    c.fillStyle = fillStyle;
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineTo(W + 30, H + 40);
    c.lineTo(-30, H + 40);
    c.closePath();
    c.fill();

    // Deckled white cut-paper rim along top contour
    c.shadowColor = 'transparent';
    c.strokeStyle = edgeCol;
    c.lineWidth = edgeW;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.stroke();
    c.restore();
  }

  /** Tactile paper-cut cloud with warm cream rim and soft drop shadow. */
  function drawPaperCloud(c, x, y, s = 1, fillCol = '#f9f5eb') {
    c.save();
    c.translate(x, y); c.scale(s, s);
    c.shadowColor = 'rgba(42, 54, 72, 0.18)'; c.shadowBlur = 10; c.shadowOffsetY = 5;
    c.fillStyle = fillCol; c.strokeStyle = '#fffdf8'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-64, 18);
    c.quadraticCurveTo(-76, 16, -72, 2);
    c.quadraticCurveTo(-68, -12, -46, -12);
    c.quadraticCurveTo(-36, -34, -8, -30);
    c.quadraticCurveTo(14, -36, 30, -18);
    c.quadraticCurveTo(54, -20, 62, -4);
    c.quadraticCurveTo(76, 0, 70, 14);
    c.quadraticCurveTo(64, 20, 48, 19);
    c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }

  /**
   * Torn-Paper Sky Peel (like peeling back grey storm clouds to reveal sunlight!).
   * p in [0, 1]: 0 = grey sky covers top 62%, 1 = torn paper completely peeled away off top edge.
   */
  function drawPaperSkyPeel(c, W, H, p, col = '#8c949c') {
    p = clamp(p);
    if (p >= 0.995) return;
    const baseY = lerp(H * 0.60, -120, easeInOut(p));
    const tilt = lerp(0, -0.22, easeOut(p));
    c.save();
    c.translate(0, baseY);
    c.rotate(tilt);
    c.shadowColor = 'rgba(20, 24, 34, 0.34)'; c.shadowBlur = 18; c.shadowOffsetY = 10;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-80, -H * 1.4);
    c.lineTo(W + 180, -H * 1.4);
    c.lineTo(W + 180, 0);
    for (let x = W + 180; x >= -80; x -= 22) {
      const jag = (hash(x * 0.31) - 0.5) * 18;
      c.lineTo(x, jag);
    }
    c.closePath();
    c.fill();
    // Crisp torn white paper fiber edge
    c.shadowColor = 'transparent';
    c.strokeStyle = '#f6f1e6'; c.lineWidth = 6;
    c.beginPath();
    for (let x = -80; x <= W + 180; x += 22) {
      const jag = (hash(x * 0.31) - 0.5) * 18;
      if (x === -80) c.moveTo(x, jag); else c.lineTo(x, jag);
    }
    c.stroke();
    c.restore();
  }

  /**
   * Shrinks & frames a drawn scene into a tilted tactile Polaroid photograph (iconic memory-pullout transition!).
   * drawInner(c, innerW, innerH) renders the photo inside the frame.
   */
  function drawPolaroidFrame(c, W, H, drawInner, opts = {}) {
    const { scale = 0.62, rot = -0.055, cx = W / 2, cy = H / 2, caption = '' } = opts;
    const pw = W * 0.86, ph = H * 0.84;
    const padX = 28, padTop = 28, padBot = 92;
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    c.scale(scale, scale);

    c.shadowColor = 'rgba(14, 18, 30, 0.45)'; c.shadowBlur = 32; c.shadowOffsetY = 14;
    c.fillStyle = '#faf6ee';
    c.beginPath(); c.roundRect(-(pw / 2 + padX), -(ph / 2 + padTop), pw + padX * 2, ph + padTop + padBot, 8); c.fill();
    c.shadowColor = 'transparent';

    c.save();
    c.beginPath(); c.rect(-pw / 2, -ph / 2, pw, ph); c.clip();
    c.translate(-pw / 2, -ph / 2);
    c.scale(pw / W, ph / H);
    drawInner(c, W, H);
    c.restore();

    c.strokeStyle = 'rgba(60, 52, 46, 0.16)'; c.lineWidth = 2;
    c.strokeRect(-pw / 2, -ph / 2, pw, ph);

    if (caption) {
      c.fillStyle = '#4a3e37';
      c.font = '600 32px "Kaiti SC", "Songti SC", Georgia, serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(caption, 0, ph / 2 + padBot * 0.5);
    }
    c.restore();
  }

  /** Crumpled paper ball hurtling straight into the camera lens as a dramatic wipe (p in [0..1]). */
  function drawPaperBallWipe(c, W, H, p, col = '#7c818a') {
    p = clamp(p);
    if (p <= 0.01 || p >= 0.99) return;
    const r = Math.sin(p * Math.PI) * Math.hypot(W, H) * 0.72;
    c.save();
    c.translate(W / 2, H / 2);
    c.rotate(p * 1.4);
    c.fillStyle = col; c.strokeStyle = '#3b332f'; c.lineWidth = 6;
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const rr = r * (0.86 + hash(i * 13) * 0.24);
      if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath(); c.fill(); c.stroke();
    // Crumple crease lines
    c.strokeStyle = 'rgba(42, 40, 48, 0.45)'; c.lineWidth = 4;
    for (let k = 0; k < 5; k++) {
      const a = k * 1.25;
      c.beginPath(); c.moveTo(-r * 0.15, r * 0.1); c.quadraticCurveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, Math.cos(a + 0.3) * r * 0.85, Math.sin(a + 0.3) * r * 0.85); c.stroke();
    }
    c.restore();
  }

  /** World-integrated glowing sky lanterns arcing across the night sky with 1 lyric char per lantern! */
  function drawLanternLyrics(c, W, H, t, chars, opts = {}) {
    if (!chars || !chars.length) return;
    const { y = H * 0.26, spread = 0.64, arch = 70, alpha = 1 } = opts;
    const n = chars.length;
    c.save();
    c.globalAlpha *= alpha;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0.5 : i / (n - 1);
      const lx = W * (0.5 - spread / 2 + u * spread);
      const ly = y + Math.pow((u - 0.5) * 2, 2) * arch + Math.sin(t * 2.4 + i * 0.9) * 8;
      // Warm lantern halo
      const g = c.createRadialGradient(lx, ly, 4, lx, ly, 46);
      g.addColorStop(0, 'rgba(255, 224, 152, 0.82)');
      g.addColorStop(1, 'rgba(255, 190, 120, 0)');
      c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 46, 0, Math.PI * 2); c.fill();
      // Paper lantern body
      c.fillStyle = '#fff5e4'; c.strokeStyle = '#df685c'; c.lineWidth = 3;
      c.beginPath(); c.roundRect(lx - 21, ly - 26, 42, 52, 14); c.fill(); c.stroke();
      c.fillStyle = '#d4524a'; c.fillRect(lx - 10, ly - 29, 20, 5); c.fillRect(lx - 10, ly + 24, 20, 5);
      // Poetic character inside lantern
      c.fillStyle = '#4c2620'; c.font = '700 22px "Songti SC", "STSong", serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(chars[i], lx, ly + 1);
    }
    c.restore();
  }

  /** Split-screen vertical seam (clean deckled cut-paper or interlocking jigsaw tab). */
  function drawSplitSeam(c, W, H, x = W / 2, style = 'jigsaw') {
    c.save();
    c.strokeStyle = '#f8f4ea'; c.lineWidth = 7; c.lineCap = 'round';
    c.shadowColor = 'rgba(20, 24, 38, 0.35)'; c.shadowBlur = 10;
    c.beginPath();
    if (style === 'jigsaw') {
      const cy = H * 0.5;
      c.moveTo(x, 0); c.lineTo(x, cy - 30);
      c.bezierCurveTo(x - 36, cy - 34, x - 36, cy + 34, x, cy + 30);
      c.lineTo(x, H);
    } else {
      for (let y = 0; y <= H; y += 18) {
        const j = (hash(y * 0.23) - 0.5) * 8;
        if (y === 0) c.moveTo(x + j, y); else c.lineTo(x + j, y);
      }
    }
    c.stroke();
    c.restore();
  }

  /** Atmospheric parallax particles matched to lyric mood (disabled under `--no-decor`). */
  function drawParticles(c, W, H, t, kind = 'sparkles', opts = {}) {
    if (window.NO_DECOR) return;
    const count = opts.count ?? 28;
    const alpha = opts.alpha ?? 1;
    c.save();
    c.globalAlpha *= alpha;

    if (kind === 'sunbeams') {
      const sx = opts.x ?? W * 0.82, sy = opts.y ?? -40;
      for (let i = 0; i < 6; i++) {
        const ang = 1.9 + i * 0.20 + Math.sin(t * 0.6 + i) * 0.04;
        const g = c.createLinearGradient(sx, sy, sx + Math.cos(ang) * 900, sy + Math.sin(ang) * 900);
        g.addColorStop(0, 'rgba(255, 246, 206, 0.24)');
        g.addColorStop(1, 'rgba(255, 246, 206, 0)');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + Math.cos(ang - 0.06) * 980, sy + Math.sin(ang - 0.06) * 980);
        c.lineTo(sx + Math.cos(ang + 0.06) * 980, sy + Math.sin(ang + 0.06) * 980);
        c.closePath(); c.fill();
      }
    } else if (kind === 'rain') {
      c.strokeStyle = opts.col || 'rgba(232, 242, 252, 0.55)';
      c.lineWidth = 2; c.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const rx = ((hash(i * 17) * (W + 160) - t * 90) % (W + 160) + (W + 160)) % (W + 160) - 80;
        const ry = ((hash(i * 31) * (H + 80) + t * (420 + hash(i * 7) * 220)) % (H + 80)) - 40;
        const len = 18 + hash(i * 11) * 16;
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + len); c.stroke();
      }
    } else if (kind === 'petals' || kind === 'leaves') {
      const cols = kind === 'petals' ? ['#f8b8c9', '#fdd5df', '#f499b2'] : ['#e49c54', '#d87a4e', '#f0c46c'];
      for (let i = 0; i < count; i++) {
        const px = ((hash(i * 23) * (W + 120) + t * (48 + hash(i) * 35) + Math.sin(t * 2.2 + i) * 26) % (W + 120)) - 60;
        const py = ((hash(i * 41) * (H + 100) + t * (52 + hash(i * 5) * 36)) % (H + 100)) - 50;
        c.save(); c.translate(px, py); c.rotate(t * 1.8 + i);
        c.fillStyle = cols[i % cols.length];
        c.beginPath(); c.ellipse(0, 0, kind === 'petals' ? 8 : 11, kind === 'petals' ? 4.5 : 5.5, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    } else if (kind === 'fireworks') {
      const bursts = opts.bursts || 4;
      const cols = ['#ffd875', '#ff9ab8', '#8ad8ff', '#a8f0c6', '#e0b0ff'];
      for (let b = 0; b < bursts; b++) {
        const cyc = (t * 0.62 + b * 0.37) % 1;
        const seedIdx = b * 19 + Math.floor(t * 0.62 + b * 0.37);
        const bx = W * (0.18 + hash(seedIdx) * 0.64);
        const by = H * (0.14 + hash(seedIdx + 29) * 0.28);
        const r = easeOut(cyc) * 124;
        const a = (1 - cyc) * 0.94;
        c.strokeStyle = cols[b % cols.length]; c.fillStyle = cols[b % cols.length];
        c.globalAlpha = a * alpha; c.lineWidth = 2.6;
        for (let k = 0; k < 18; k++) {
          const ang = (k / 18) * Math.PI * 2 + b;
          const rIn = r * (k % 2 ? 0.35 : 0.55);
          const rOut = r * (k % 2 ? 0.85 : 1.0);
          const grav = cyc * cyc * 24;
          c.beginPath();
          c.moveTo(bx + Math.cos(ang) * rIn, by + Math.sin(ang) * rIn + grav * 0.4);
          c.lineTo(bx + Math.cos(ang) * rOut, by + Math.sin(ang) * rOut + grav);
          c.stroke();
          c.beginPath(); c.arc(bx + Math.cos(ang) * rOut, by + Math.sin(ang) * rOut + grav, 3.0, 0, Math.PI * 2); c.fill();
        }
      }
    } else if (kind === 'notes' || kind === 'hearts') {
      for (let i = 0; i < Math.min(count, 16); i++) {
        const px = hash(i * 37) * W + Math.sin(t * 2 + i) * 20;
        const py = ((hash(i * 53) * (H + 100) - t * (45 + hash(i * 3) * 35)) % (H + 100) + (H + 100)) % (H + 100) - 50;
        c.save(); c.translate(px, py);
        if (kind === 'hearts') {
          c.fillStyle = i % 2 === 0 ? 'rgba(242, 122, 146, 0.72)' : 'rgba(255, 178, 192, 0.68)';
          c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-10, 0, -8, -9, 0, -2); c.bezierCurveTo(8, -9, 10, 0, 0, 7); c.fill();
        } else {
          c.fillStyle = '#f8d26e'; c.strokeStyle = '#3b332f'; c.lineWidth = 1.8;
          c.beginPath(); c.ellipse(0, 0, 5.5, 4, -0.3, 0, Math.PI * 2); c.fill(); c.stroke();
          c.beginPath(); c.moveTo(4.5, 0); c.lineTo(4.5, -16); c.lineTo(14, -12); c.stroke();
        }
        c.restore();
      }
    } else {
      for (let i = 0; i < count; i++) {
        const px = hash(i * 43) * W + Math.sin(t * 1.8 + i) * 14;
        const dir = kind === 'snow' ? 1 : -1;
        const py = ((hash(i * 61) * (H + 80) + dir * t * (32 + hash(i * 9) * 36)) % (H + 80) + (H + 80)) % (H + 80) - 40;
        const tw = 0.35 + 0.65 * Math.sin(t * (2.6 + hash(i) * 3) + i);
        const r = (kind === 'bubbles' ? 4 : 2.5) + hash(i * 13) * 4.5;
        c.fillStyle = kind === 'sparkles' ? `rgba(255, 246, 205, ${tw})` : `rgba(245, 250, 255, ${tw * 0.78})`;
        c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  }

  function drawTransition(c, W, H, kind, p, opts = {}) {
    p = clamp(p);
    if (p <= 0.001) return;
    c.save();
    if (kind === 'iris') {
      const cx = opts.cx ?? W / 2, cy = opts.cy ?? H / 2;
      const maxR = Math.hypot(W, H) * 0.62;
      const r = lerp(maxR, 0, easeInOut(p));
      c.fillStyle = opts.col || '#242230';
      c.beginPath();
      c.rect(0, 0, W, H);
      c.arc(cx, cy, Math.max(0.1, r), 0, Math.PI * 2, true);
      c.fill('evenodd');
    } else if (kind === 'wipe_left' || kind === 'wipe_right') {
      const x = kind === 'wipe_left' ? lerp(W + 80, -80, easeInOut(p)) : lerp(-W - 80, 80, easeInOut(p));
      c.fillStyle = opts.col || '#f6efe2';
      c.fillRect(x, 0, W, H);
    } else if (kind === 'paper_ball') {
      drawPaperBallWipe(c, W, H, p, opts.col || '#7c818a');
    } else if (kind === 'flash') {
      c.fillStyle = `rgba(255, 250, 238, ${Math.sin(p * Math.PI) * 0.55})`;
      c.fillRect(0, 0, W, H);
    } else {
      c.fillStyle = opts.col || '#1c2032';
      c.globalAlpha = easeOut(p);
      c.fillRect(0, 0, W, H);
    }
    c.restore();
  }

  /** Parent-Child Spatial Anchor (Pillar 7): binds props/riders/bubbles to a moving/rotating parent. */
  function anchorTo(parent, ox = 0, oy = 0, rotOffset = 0) {
    const px = parent.x || 0, py = parent.y || 0;
    const sc = parent.scale ?? 1, flip = parent.flip ? -1 : 1, r = parent.rot || 0;
    const lx = ox * sc * flip, ly = oy * sc;
    const cr = Math.cos(r), sr = Math.sin(r);
    return { x: px + lx * cr - ly * sr, y: py + lx * sr + ly * cr, rot: r + rotOffset * flip };
  }

  /** Curved arc trajectory between p0=[x0,y0] and p1=[x1,y1] peaking h px upward (Pillar 6). */
  function arcPt(p0, p1, h, k, easeFn = easeInOut) {
    const e = easeFn(clamp(k));
    return [lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e) - h * 4 * e * (1 - e)];
  }

  /** Damped Follow-Through / Secondary Action spring helper (Pillar 6). */
  function spring(t, t0, k = 6, w = 18) {
    return t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
  }
  function followSpring(t, t0, amp = 1, k = 6, w = 16) {
    return amp * spring(t, t0, k, w);
  }

  /** Expanding water ripples for environmental feedback (Pillar 3). */
  function drawRipple(c, x, y, age, maxR = 140, col = '#fff5dc') {
    if (age <= 0 || age >= 2.2) return;
    c.save();
    c.strokeStyle = col; c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const p = clamp((age - k * 0.22) / 1.35);
      if (p <= 0 || p >= 1) continue;
      c.globalAlpha = (1 - p) * 0.78;
      c.lineWidth = lerp(4.2, 1.4, p);
      c.beginPath();
      c.ellipse(x, y, lerp(12, maxR, easeOut(p)), lerp(5, maxR * 0.26, easeOut(p)), 0, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }

  /** Cut-paper comic speech / thought bubble ('heart' | 'question' | 'rejected' | 'memory'). */
  function drawSpeechBubble(c, x, y, kind = 'question', opts = {}) {
    const { scale = 1, alpha = 1, drawInner = null } = opts;
    if (alpha <= 0.02 || scale <= 0.02) return;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(x, y); c.scale(scale, scale);
    c.strokeStyle = '#3b332f';
    if (kind === 'question') {
      c.font = '900 58px "Marker Felt", "Comic Sans MS", cursive';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = 8; c.strokeText('?', 0, 0);
      c.fillStyle = '#7ec4f0'; c.fillText('?', 0, 0);
    } else if (kind === 'memory') {
      c.fillStyle = '#faf5ea'; c.lineWidth = 3.2;
      c.beginPath(); c.arc(-14, 58, 8, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(-6, 40, 11, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -12, 60, 0, Math.PI * 2); c.fill(); c.stroke();
      if (drawInner) {
        c.save(); c.beginPath(); c.arc(0, -12, 54, 0, Math.PI * 2); c.clip(); drawInner(c); c.restore();
      }
    } else {
      c.fillStyle = '#faf5ea'; c.lineWidth = 3.2;
      c.beginPath(); c.roundRect(-38, -28, 76, 50, 16); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-8, 21); c.lineTo(-20, 38); c.lineTo(8, 21); c.closePath(); c.fill(); c.stroke();
      if (kind === 'heart') {
        c.fillStyle = '#eb6e86';
        c.beginPath();
        c.moveTo(0, 9); c.bezierCurveTo(-16, -2, -13, -17, 0, -7);
        c.bezierCurveTo(13, -17, 16, -2, 0, 9); c.fill();
      } else if (kind === 'rejected') {
        c.strokeStyle = '#9b93a0'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-16, -3); c.lineTo(16, -3); c.stroke();
      }
    }
    c.restore();
  }

  /** Clipped rounded window/doorway opening so characters sit genuinely inside spaces (Art Direction Rule 5). */
  function clipOpening(c, x, y, w, h, r, drawInside, opts = {}) {
    const { interiorCol = '#7a6856', frameCol = '#3b332f', frameW = 5, glassGlare = true } = opts;
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
    c.fillStyle = interiorCol; c.fillRect(x, y, w, h);
    if (drawInside) drawInside(c);
    if (glassGlare) {
      c.fillStyle = 'rgba(255, 250, 236, 0.18)';
      c.beginPath();
      c.moveTo(x + w * 0.12, y); c.lineTo(x + w * 0.32, y);
      c.lineTo(x + w * 0.06, y + h); c.lineTo(x - w * 0.08, y + h);
      c.closePath(); c.fill();
    }
    c.restore();
    c.save();
    c.strokeStyle = frameCol; c.lineWidth = frameW;
    c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
    c.restore();
  }

  /** Perspective floor slab joints / wooden deck planks for rich tactile surfaces (Art Direction Rule 3). */
  function drawGroundPlanks(c, W, yTop, yBot, count = 9, col = 'rgba(59, 51, 47, 0.30)') {
    c.save();
    c.strokeStyle = col; c.lineWidth = 1.6;
    const vpX = W * 0.5;
    for (let i = 0; i <= count; i++) {
      const xTop = lerp(-80, W + 80, i / count);
      const xBot = vpX + (xTop - vpX) * 1.45;
      c.beginPath(); c.moveTo(xTop, yTop); c.lineTo(xBot, yBot); c.stroke();
    }
    c.restore();
  }

  /**
   * Hand-cut organic polygon with subtle edge subdivision & deterministic wobble, weakening
   * ruler-straight vector boxes in buildings, roofs, and props (Art Direction Rule 1).
   */
  function drawOrganicShape(c, pts, opts = {}) {
    if (!pts || pts.length < 3) return;
    const {
      fillStyle = '#f4ead8', strokeStyle = null, lineWidth = 2.2,
      wobble = 2.2, seed = 7, subdiv = 2, shadow = false,
    } = opts;
    c.save();
    if (shadow) {
      c.shadowColor = 'rgba(26, 28, 42, 0.18)';
      c.shadowBlur = 9; c.shadowOffsetY = 4;
    }
    c.beginPath();
    let started = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let k = 0; k < subdiv; k++) {
        const f = k / subdiv;
        const j = (hash(seed * 19.3 + i * 11.7 + k * 5.9) - 0.5) * 2 * wobble * (k === 0 ? 0.5 : 1);
        const px = lerp(a[0], b[0], f) + nx * j;
        const py = lerp(a[1], b[1], f) + ny * j;
        if (!started) { c.moveTo(px, py); started = true; } else c.lineTo(px, py);
      }
    }
    c.closePath();
    if (fillStyle) { c.fillStyle = fillStyle; c.fill(); }
    if (strokeStyle) {
      c.shadowColor = 'transparent';
      c.strokeStyle = strokeStyle; c.lineWidth = lineWidth; c.lineJoin = 'round';
      c.stroke();
    }
    c.restore();
  }

  /**
   * Hand-inked subtly bowed stroke replacing ruler-straight `lineTo` segments (Art Direction Rules 1 & 4).
   */
  function drawHandLine(c, x0, y0, x1, y1, opts = {}) {
    const { strokeStyle = '#3b332f', lineWidth = 2.0, bow = 2.4, seed = 3, alpha = 1 } = opts;
    const mx = (x0 + x1) * 0.5, my = (y0 + y1) * 0.5;
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const off = (hash(seed * 13.7 + x0 * 0.03 + y0 * 0.05) - 0.5) * 2 * bow;
    c.save();
    c.globalAlpha *= alpha;
    c.strokeStyle = strokeStyle; c.lineWidth = lineWidth; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(mx - (dy / len) * off, my + (dx / len) * off, x1, y1);
    c.stroke();
    c.restore();
  }

  /**
   * Directional height-aware grounded contact shadow for props, furniture, and characters aligned
   * with the scene's light direction (Art Direction Rule 5 & Pillar 7).
   */
  function drawContactShadow(c, x, y, rx, ry, opts = {}) {
    const { liftH = 0, shiftX = 0, col = 'rgba(30, 28, 44, 0.24)' } = opts;
    const f = clamp(1 - Math.max(0, liftH) / 160, 0.32, 1);
    c.save();
    c.fillStyle = col;
    c.globalAlpha *= f;
    c.beginPath();
    c.ellipse(x + shiftX * (0.4 + (1 - f) * 0.6), y, rx * f, ry * f, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  /**
   * Unifies cut-paper characters and scenery under shared spatial light & atmosphere so characters
   * visibly respond to night shade, sunset warmth, or indoor lamp pools (Art Direction Rule 5).
   */
  function drawSceneLighting(c, W, H, opts = {}) {
    const {
      ambientCol = 'rgba(26, 32, 66, 0.16)',
      lightX = null, lightY = null, lightR = 320,
      lightCol = 'rgba(255, 228, 152, 0.22)',
      rimAlpha = 1.0,
    } = opts;
    c.save();
    if (lightX != null && lightY != null) {
      const g = c.createRadialGradient(lightX, lightY, lightR * 0.1, lightX, lightY, lightR * 1.75);
      g.addColorStop(0, lightCol);
      g.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      g.addColorStop(1, ambientCol);
      c.globalAlpha *= rimAlpha;
      c.fillStyle = g;
      c.fillRect(-200, -120, W + 400, H + 240);
    } else {
      c.globalAlpha *= rimAlpha;
      c.fillStyle = ambientCol;
      c.fillRect(-200, -120, W + 400, H + 240);
    }
    c.restore();
  }

  /** Localized additive light pool in world space (stage light, lamp, sunbeam, burst). */
  function drawLightPool(c, x, y, r, col = '#ffe8a8', intensity = 0.65, opts = {}) {
    if (window.NO_DECOR || intensity <= 0.01 || r < 2) return;
    const { falloff = 2 } = opts;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(clamp(1 / (falloff + 1), 0.15, 0.7), 'rgba(255, 248, 224, 0.16)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    c.globalAlpha *= clamp(intensity);
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  /** Additive light spill composited ON TOP of characters/surfaces so light visibly touches them. */
  function applyLightResponse(c, x, y, r, col = '#ffe6a0', intensity = 0.42) {
    return drawLightPool(c, x, y, r, col, intensity, { falloff: 1.8 });
  }

  /** Soft atmospheric blob (mist, warm glow mass, cloud tint — prop-agnostic). */
  function drawSoftBlob(c, x, y, r, col = '#ffe8b8', opts = {}) {
    const { opacity = 0.42, lobes = 3, seed = 7 } = opts;
    if (opacity <= 0.01 || r < 2) return;
    c.save();
    c.globalAlpha *= clamp(opacity);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * Math.PI * 2 + hash(seed * 13 + i * 7) * 1.1;
      const dist = r * (0.14 + hash(seed * 19 + i) * 0.22);
      const bx = x + Math.cos(a) * dist, by = y + Math.sin(a) * dist;
      const br = r * (0.65 + hash(seed * 29 + i * 3) * 0.35);
      const g = c.createRadialGradient(bx, by, br * 0.08, bx, by, br);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }

  /**
   * Generic cut-paper physics burst emitter (confetti, petals, splashes, sparks, ribbons, etc.).
   * Supports flipping paper faces, drop shadows, staggered delays, gravity & optional custom drawParticle.
   */
  function emitBurst(c, spec, t) {
    if (window.NO_DECOR || !spec) return;
    const {
      at = 0, x = 640, y = 360, count = 24, shape = 'petal',
      spread = Math.PI * 2, baseAngle = -Math.PI / 2, speed = 180, gravity = 240,
      delay = 0.35, life = 1.6, size = 10, rotSpeed = 3.2,
      colors = ['#ffd875', '#ff9ab8', '#8ad8ff', '#a8f0c6', '#fff4dc'],
      fade = 1.3, flip = true, shadow = true, glowAmt = 0, seed = 17, drawParticle = null,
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
      c.rotate(age * rotSpeed * (i % 2 ? 1 : -1) + i);
      const flipCos = flip ? Math.cos(age * 6.2 + i * 1.7) : 1;
      if (flip) c.scale(flipCos, 1);
      if (shadow) { c.shadowColor = 'rgba(24, 24, 38, 0.22)'; c.shadowBlur = 4; c.shadowOffsetY = 3; }
      if (drawParticle) {
        drawParticle(c, { i, age, p, sz, col, alpha, flipCos });
      } else if (shape === 'petal') {
        c.fillStyle = flipCos < 0 ? '#e6dfd4' : col;
        c.strokeStyle = '#faf5ea'; c.lineWidth = 1.4;
        c.beginPath(); c.ellipse(0, 0, sz, sz * 0.52, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      } else if (shape === 'confetti') {
        c.fillStyle = col;
        c.fillRect(-sz * 0.65, -sz * 0.36, sz * 1.3, sz * 0.72);
      } else if (shape === 'ribbon') {
        c.strokeStyle = col; c.lineWidth = Math.max(2, sz * 0.32); c.lineCap = 'round';
        c.beginPath(); c.moveTo(-sz, 0); c.quadraticCurveTo(0, sz * 0.6, sz, 0); c.stroke();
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

  /** Generic planar mirror reflection (water, wet street, glass, polished floor). */
  function drawMirror(c, W, H, surfaceY, drawFn, opts = {}) {
    const { squash = 0.78, fade = 0.55, tint = 'rgba(220, 215, 224, 0.38)', ripple = 0.4, t = 0 } = opts;
    c.save();
    c.beginPath(); c.rect(-200, surfaceY, W + 400, H - surfaceY + 200); c.clip();
    c.save();
    c.globalAlpha *= clamp(fade);
    c.translate(0, surfaceY * (1 + squash));
    c.scale(1, -squash);
    if (drawFn) drawFn(c);
    c.restore();
    if (tint) { c.fillStyle = tint; c.fillRect(-200, surfaceY, W + 400, H - surfaceY + 200); }
    if (ripple > 0.05) {
      c.fillStyle = 'rgba(255, 248, 232, 0.24)';
      for (let i = 0; i < 6; i++) {
        const ry = surfaceY + 12 + i * 24;
        const rw = 140 + (i % 3) * 90;
        const rx = W * 0.5 - rw * 0.5 + Math.sin(t * 2.4 + i * 1.3) * 24 * ripple;
        c.fillRect(rx, ry, rw, 3);
      }
    }
    c.restore();
  }

  /**
   * Universal world-space diegetic text API (signs, notes, sky typography, paper strips, comic words).
   * Uses real proportional `measureText()` advances + optional `maxWidth` auto-shrink so Latin,
   * CJK, and mixed text never overflow their container, and registers its screen bbox with SubtitleBus.
   */
  function drawWorldText(c, txt, x, y, size = 34, col = '#3b332f', opts = {}) {
    if (!txt) return { x, y, w: 0, h: 0 };
    const {
      font = '"Songti SC", "Hannotate SC", "STSong", Georgia, serif',
      weight = '700', stroke = '#faf5ea', strokeW = size * 0.16, shadow = true,
      glowCol = null, glowR = size * 1.4, glowA = 0.45,
      rot = 0, vertical = false, spacing = vertical ? 1.08 : 1.04, maxWidth = null,
      align = 'center', wobble = 0.025, perChar = null, alpha = 1, t = 0,
    } = opts;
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
      const ratio = Math.max(0.35, maxWidth / totalSpan);
      fitSize = size * ratio;
      c.font = `${weight} ${fitSize}px ${font}`;
      advances = chars.map((ch) => Math.max(fitSize * 0.34, c.measureText(ch).width) * spacing);
      totalSpan = advances.reduce((a, b) => a + b, 0);
    }
    const measuredW = vertical ? fitSize * 1.2 : totalSpan;
    const measuredH = vertical ? totalSpan : fitSize * 1.25;
    const fitStrokeW = strokeW * (fitSize / Math.max(1, size));
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const stepV = fitSize * spacing;
    let cursorX = align === 'left' ? 0 : (align === 'right' ? -totalSpan : -totalSpan * 0.5);
    const startY = -totalSpan * 0.5 + stepV * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const adv = advances[i];
      const mod = perChar ? (perChar(i, t) || {}) : {};
      const aC = mod.alpha ?? 1;
      const baseCx = vertical ? 0 : (cursorX + adv * 0.5);
      cursorX += adv;
      if (aC <= 0.01) continue;
      const cx = baseCx + (mod.dx || 0);
      const cy = (vertical ? startY + i * stepV : 0) + (mod.dy || 0);
      const wRot = (hash(i * 19 + 5) - 0.5) * 2 * wobble + (mod.rot || 0);
      const sc = mod.scale ?? 1;
      c.save();
      c.globalAlpha *= aC;
      c.translate(cx, cy);
      if (wRot) c.rotate(wRot);
      if (sc !== 1) c.scale(sc, sc);
      if (shadow) { c.shadowColor = 'rgba(24, 22, 36, 0.28)'; c.shadowBlur = 8; c.shadowOffsetY = 3; }
      if (stroke && fitStrokeW > 0) { c.lineWidth = fitStrokeW; c.strokeStyle = stroke; c.strokeText(chars[i], 0, 0); }
      c.shadowColor = 'transparent';
      c.fillStyle = mod.col || col;
      c.fillText(chars[i], 0, 0);
      c.restore();
    }
    c.restore();

    let bx = x, by = y, bScale = 1;
    if (typeof c.getTransform === 'function') {
      const m = c.getTransform();
      bx = m.a * x + m.c * y + m.e;
      by = m.b * x + m.d * y + m.f;
      bScale = Math.hypot(m.a, m.b) || 1;
    }
    const ox = align === 'left' ? 0 : (align === 'right' ? -measuredW * bScale : -(measuredW * bScale) / 2);
    const box = { x: bx + ox, y: by - (measuredH * bScale) / 2, w: measuredW * bScale, h: measuredH * bScale, kind: 'world', text: String(txt) };
    if (window.SubtitleBus) window.SubtitleBus.push(box);
    return box;
  }

  return {
    beatPulse, beatBounce, shakeXY, camBegin, camEnd,
    envelope, sampleTrajectory, handoff, parallaxX, drawForegroundPass,
    drawLightPool, applyLightResponse, drawSoftBlob, emitBurst, drawMirror, drawWorldText,
    anchorTo, arcPt, spring, followSpring, drawRipple, drawSpeechBubble,
    clipOpening, drawGroundPlanks,
    drawOrganicShape, drawHandLine, drawContactShadow, drawSceneLighting,
    drawTornLayer, drawPaperCloud, drawPaperSkyPeel, drawPolaroidFrame,
    drawPaperBallWipe, drawLanternLyrics, drawSplitSeam, drawParticles, drawTransition,
  };
})();
