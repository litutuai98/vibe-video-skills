/**
 * shared_world.js — Showrunner / Art Director Shared Asset Bible for the 12s generic template.
 * Warm charcoal × cream × amber × rust retro palette; clay hard-edged pixel mascot; cinematic
 * dark-to-light plates. NOTE: this is a generic fixture demo — replace hero, palette, props and
 * cue times per song. Never hard-code a finished song's lyric or brand names here.
 */
(() => {
  const W = 1280, H = 720;
  window.PROJECT = window.PROJECT || { duration: 12.0, bpm: 120, offset: 0 };

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const easeIn = t => { t = clamp(t); return t * t * t; };
  const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const backOut = t => { t = clamp(t); const s = 1.65; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const rgba = (hex, a) => window.DesktopFX.rgba(hex, a);
  const mixCol = (a, b, k) => window.DesktopFX.mixCol(a, b, k);

  // Restraint palette: cream + amber + rust + clay on charcoal. No candy rainbow.
  const PALETTE = {
    accent: '#E8B25C', amber: '#E8B25C', gold: '#C9964A',
    cream: '#F3E9D2', text: '#F3ECE0', dim: '#9C9486',
    ink: '#1B191F', charcoal: '#17171B', wine: '#3B1F1E',
    clay: '#D97757', clayDark: '#B3583B', rust: '#C2593F',
    slate: '#6F7F91', sage: '#8FA98F', wall: '#241A2B', desk: '#3A2A26',
    // legacy keys so older scene snippets keep resolving
    peach: '#D97757', jade: '#8FA98F', bgDeep: '#1B191F', bgMid: '#2A2430',
    accentWarm: '#D97757', accentCool: '#6F7F91', good: '#8FA98F', wallHi: '#4A2E36',
  };

  const storyClock = t => window.OSChrome.clockState(22 * 60 + 48, t, 1);

  function drawWallpaper(c, t, opts = {}) {
    const theme = opts.theme ?? (opts.warm == null ? 'sunset_warm' : opts.warm > .5 ? 'dawn_peach' : 'midnight_glow');
    window.DesktopFX.drawDesktopWallpaper(c, W, H, t, { ...opts, theme });
  }

  function rect(c, x, y, w, h, r, col) {
    c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
  }
  function label(c, text, x, y, size, col, align = 'center') {
    c.save(); c.fillStyle = col; c.textBaseline = 'middle'; c.textAlign = align;
    c.font = '600 ' + size + 'px ' + window.OSChrome.FONT_MONO;
    c.fillText(text, x, y); c.restore();
  }
  function star(c, x, y, r, col, rotation = 0) {
    c.save(); c.translate(x, y); c.rotate(rotation); c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * .46 : r;
      c.lineTo(Math.cos(a) * k, Math.sin(a) * k);
    }
    c.closePath(); c.fillStyle = col; c.fill(); c.restore();
  }
  /** Pixel star token (hard-edged, amber + cream). */
  function gift(c, x, y, k, t) {
    if (k <= 0.001) return;
    const fx = window.DesktopFX;
    fx.drawLightPool(c, x, y, 130 * k, '#F2B85A', .42 * k);
    const s = (r, col) => { c.fillStyle = col; c.fillRect(Math.round(x - r), Math.round(y - r * .34), Math.round(r * 2), Math.round(r * .68)); c.fillRect(Math.round(x - r * .34), Math.round(y - r), Math.round(r * .68), Math.round(r * 2)); };
    s(15 * k, '#8E5A32'); s(12 * k, '#E8B25C'); s(7 * k, '#FFF3CE');
    c.fillStyle = 'rgba(255,246,214,0.85)';
    const sp = 1 + 0.12 * Math.sin(t * 6);
    c.fillRect(Math.round(x - 1), Math.round(y - 30 * k * sp), 2, 8 * k); c.fillRect(Math.round(x - 1), Math.round(y + 22 * k * sp), 2, 8 * k);
    c.fillRect(Math.round(x - 30 * k * sp), Math.round(y - 1), 8 * k, 2); c.fillRect(Math.round(x + 22 * k * sp), Math.round(y - 1), 8 * k, 2);
  }
  /** Pixel night-orbit motif (used by the room screen and multi-window tiles). */
  function orbit(c, w, h, t) {
    const fx = window.DesktopFX;
    fx.drawPixelSky(c, w, h, { bands: 26, colors: ['#15182E', '#232A54', '#463E7A', '#7D5286', '#B4707C'], dither: true });
    fx.drawPixelStars(c, t, { w, maxY: h, count: Math.round(w / 14), yMin: 5 });
    c.save(); c.translate(w * .5, h * .5); c.scale(w / 400, h / 200);
    for (let i = 0; i < 3; i++) {
      const a = t * (0.9 + i * .26) + i * 1.6, rx = 85 + 34 * i, ry = 30 + 12 * i;
      c.save(); c.rotate(-.24 + i * .2);
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.strokeStyle = 'rgba(244,214,160,0.32)'; c.lineWidth = 1; c.stroke();
      star(c, rx * Math.cos(a), ry * Math.sin(a), 7, ['#E8B25C', '#B7CDB5', '#E07A5F'][i], a);
      c.restore();
    }
    fx.drawLightPool(c, 0, 0, 95, '#F2B85A', .55);
    star(c, 0, 0, 34 + 2 * Math.sin(4 * t), '#F6D998', .1 * Math.sin(2 * t));
    star(c, 0, 0, 16, '#FFF6DC');
    c.restore();
  }
  const drawScreenContent = (c, t) => orbit(c, W, H, t);

  /** Hard-edged clay pixel hero (deadpan by default; no blush, no outline). */
  function hero(c, x, y, t, opts = {}) {
    return window.PixelMascot.draw(c, x, y, { t, px: 7, bob: false, color: 'clay', emotion: 'deadpan', shadow: true, ...opts });
  }
  function partner(c, x, y, t, opts = {}) {
    return window.PixelMascot.draw(c, x, y, { t, px: 7, bob: false, color: 'slate', emotion: 'deadpan', shadow: true, ...opts });
  }

  // ---------- Model sheet for `--character-sheet` ----------
  window.renderCharacterSheet = function () {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    window.PixelMascot.drawMascotSheet(ctx, W, H, { y: 0, h: 470 });
    rect(ctx, 0, 452, W, 268, 0, '#141418');
    label(ctx, 'MOTION STUDY   /   07    ·    clay hard-edged sprite', 45, 490, 16, '#E8B25C', 'left');
    ['idle', 'march', 'reach', 'hold', 'peek', 'lean', 'lie'].forEach((pose, i) => {
      const x = 100 + i * 180;
      rect(ctx, x - 118, 621, 236, 2, 1, 'rgba(243,233,210,0.18)');
      hero(ctx, x, 621, .9, { pose, emotion: pose === 'lie' ? 'sleepy' : 'deadpan', bob: false });
      label(ctx, pose, x, 661, 16, '#C9C0AE');
    });
    if (window.OSChrome && window.OSChrome.drawWidgetSheet) {
      ctx.save(); ctx.translate(0, 470); window.OSChrome.drawWidgetSheet(ctx, W, H, { y: 0, h: 250 }); ctx.restore();
    }
  };

  window.DESKTOP_WORLD = {
    W, H, PALETTE, accent: PALETTE.accent,
    clamp, lerp, seg, ease, easeOut, easeIn, easeInOut, backOut, hash, rgba, mixCol,
    storyClock, drawWallpaper, drawScreenContent, rect, label, star, gift, orbit, hero, partner,
  };
})();
