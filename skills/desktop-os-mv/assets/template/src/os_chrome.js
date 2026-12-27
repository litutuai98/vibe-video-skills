/**
 * os_chrome.js — Living macOS desktop stage for desktop-os-mv (Canvas 2D, 1280×720).
 *
 * v4 art direction: real macOS Sonoma/Sequoia dark frosted glass, not cartoon blocks.
 *   - Menu bar: translucent dark glass (rgba(24,20,30,0.58)) + 1px bottom hairline, bold app name,
 *     Chinese menu items (文件 编辑 视图 窗口 帮助), Wi-Fi fan, battery gauge, control-center toggles,
 *     real date + time (e.g. 10月15日 周三 23:42).
 *   - Dock: frosted glass tray with inner specular, 14 recognisable macOS-style icons + divider +
 *     active indicator dot.
 *   - Terminal: charcoal frosted window (#17171B), real traffic lights, centred dim title
 *     (workspace — zsh — 120×40), CLI welcome banner, tool-run lines (● Bash / ● Task / └─), bottom
 *     status hint bar, warm amber segmented pixel spectrum and a free stage for typography.
 *   - Widgets: music (deep wine album gradient + pixel cover + waveform), weather (Apple-sky
 *     gradient + soft pixel sun, supports drawCardMorph to a full-screen clear-sky scene), analog
 *     clock (60 ticks + 12 numerals + orange second hand), photo (pixel landscape + date caption).
 *   - Envelope + paper letter: warm cream/kraft textures, creases and soft shadows, no black outlines.
 *   - Window grid: real mini macOS windows that light up from cold night to warm day per cell.
 *
 * All time-dependent visuals are pure functions of `t` (stateless). Decorative glow respects NO_DECOR.
 * Every export name and return shape from v3 is preserved.
 */
window.OSChrome = (() => {
  const W = 1280, H = 720;
  const FONT_UI = '"SF Pro Display", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif';
  const FONT_MONO = '"SF Mono", "Menlo", "Consolas", "DejaVu Sans Mono", monospace';
  const FONT_DISPLAY = '"Avenir Next", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", Arial, sans-serif';
  const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const easeOut = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = x => { x = clamp(x); const s = 1.65; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const { mixCol, rgba } = window.DesktopFX;

  // Local layout values are retained. Project support edges before restoring the context.
  function surface(c, x, y, w, h) {
    const m = c.getTransform();
    const a = m.transformPoint({ x, y }), b = m.transformPoint({ x: x + w, y });
    const pts = [a, b, m.transformPoint({ x, y: y + h }), m.transformPoint({ x: x + w, y: y + h })];
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const screenRect = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
    return { x, y, w, h, screenRect, topEdge: { x0: a.x, x1: b.x, y: (a.y + b.y) / 2, cx: (a.x + b.x) / 2 } };
  }

  // 14 macOS-style icons + 1 divider (index 12 is the divider so legacy icon indices 0..11 stay stable).
  const DOCK_ICON_KINDS = ['finder', 'launchpad', 'terminal', 'calendar', 'notes', 'messages', 'mail', 'music', 'photos', 'weather', 'clock', 'settings', 'sep', 'folder', 'trash'];
  function layoutDesktop(W, H, preset = 'dense_desk') {
    const rect = (x, y, w, h) => ({ x: x * W / 1280, y: y * H / 720, w: w * W / 1280, h: h * H / 720 });
    const main = preset === 'widget_takeover' ? rect(0, 0, 1280, 720)
      : preset === 'paper_stage' ? rect(114, 62, 1052, 596) : rect(28, 48, 826, 568);
    const cards = preset === 'dense_desk' ? [rect(874, 48, 378, 172), rect(874, 236, 182, 166),
      rect(1070, 236, 182, 166), rect(874, 418, 378, 198)] : [];
    const icons = DOCK_ICON_KINDS.map(kind => ({ kind }));
    return { main, cards, dock: { icons, scale: Math.min(W / 1280, H / 720), y: H * 634 / 720 } };
  }

  // ---------- Warm amber segmented pixel spectrum ----------
  function drawSpectrum(c, x, y, w, h, opts = {}) {
    const { t = 0, bpm = 112, offset = 0, count = 32, levels, colors = null, gap = 3, step = 8, alpha = 1 } = opts;
    const opacity = c.globalAlpha * (opts.alpha ?? 1) * alpha;
    const bars = [], n = Math.max(1, levels?.length || Math.floor(count)), pitch = w / n;
    const beat = Math.exp(-(((t - offset) * bpm / 60 % 1 + 1) % 1) * 4);
    const segH = Math.max(3, Math.min(5, Math.round(step * 0.52)));
    const segGap = Math.max(1, Math.round(segH * 0.32));
    c.save();
    for (let i = 0; i < n; i++) {
      const k = i / n;
      const v = levels?.[i] ?? (0.40 + 0.19 * Math.sin(t * 4 + i * 0.39) + 0.11 * Math.cos(i * 0.7 - t * 6) + beat * 0.22);
      const bh = Math.max(segH, h * clamp(v, 0, 1.15));
      const bx = x + i * pitch, by = y + h - bh, bw = Math.max(1, pitch - gap);
      const barCol = colors ? colors[Math.floor(k * colors.length) % colors.length] : null;
      // fine LED-like segments from the bottom up, warm amber ramp when no explicit colors are given
      for (let d = 0; d < bh; d += segH + segGap) {
        const yb = y + h - d;
        const segY = Math.max(by, yb - segH);
        const sh = Math.min(segH, yb - segY);
        if (sh <= 0.4) continue;
        const hk = clamp(1 - (yb - y) / Math.max(1, bh));
        const warm = mixCol('#8E5A32', mixCol('#D49A52', '#F8D996', clamp(hk * 1.15)), clamp(0.22 + hk * 0.86));
        c.globalAlpha = opacity * (0.42 + 0.58 * hk);
        c.fillStyle = barCol || warm;
        c.fillRect(Math.round(bx), Math.round(segY), Math.round(bw), Math.max(1, Math.round(sh)));
      }
      // luminous cap
      c.globalAlpha = opacity;
      c.fillStyle = barCol ? mixCol(barCol, '#FFF4D6', 0.55) : '#FBE6B4';
      c.fillRect(Math.round(bx), Math.round(by), Math.round(bw), 2);
      if (!window.NO_DECOR) {
        const g = c.createLinearGradient(0, by - 12, 0, by + 16);
        g.addColorStop(0, 'rgba(251,230,180,0)'); g.addColorStop(0.55, 'rgba(251,230,180,0.26)'); g.addColorStop(1, 'rgba(251,230,180,0)');
        c.globalAlpha = opacity * 0.9; c.fillStyle = g;
        c.fillRect(Math.round(bx - 1), Math.round(by - 12), Math.round(bw + 2), 28);
        c.globalAlpha = opacity;
      }
      bars.push({ ...surface(c, bx, by, bw, bh), topY: by, cx: bx + bw / 2 });
    }
    c.restore();
    return { bars, barTops: bars.map(b => b.topEdge) };
  }

  function drawCardMorph(c, fromRect, toRect, p, drawContent, opts = {}) {
    const e = opts.linear ? clamp(p) : ease(p);
    const [x, y, w, h] = ['x', 'y', 'w', 'h'].map(k => lerp(fromRect[k], toRect[k], e));
    const rect = surface(c, x, y, w, h);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, lerp(opts.radius ?? 18, opts.endRadius ?? 0, e)); c.clip();
    drawContent(c, rect, e);
    c.restore();
    return rect;
  }

  // ---------- Letter sheet (warm paper, ruled lines, editorial type) ----------
  function drawLetter(c, x, y, w, h, opts = {}) {
    const { heading = '', from = null, lines = [], progress = 1, t = 0, accent = '#B5533C', signature = null, rotate = 0, env = false } = opts;
    c.save();
    c.translate(x + w / 2, y + h / 2); c.rotate(rotate); c.translate(-(x + w / 2), -(y + h / 2));
    // paper sheet
    c.save();
    c.shadowColor = 'rgba(36,20,10,0.34)'; c.shadowBlur = env ? 10 : 28; c.shadowOffsetY = env ? 3 : 12;
    const pg = c.createLinearGradient(x, y, x, y + h);
    pg.addColorStop(0, '#F8F1E2'); pg.addColorStop(0.7, '#F2E9D6'); pg.addColorStop(1, '#E9DDC6');
    c.fillStyle = pg;
    c.beginPath(); c.roundRect(x, y, w, h, env ? 2 : 8); c.fill();
    c.restore();
    // paper fiber
    if (!window.NO_DECOR) {
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 4); c.clip();
      c.globalAlpha *= 0.05; c.fillStyle = '#6E5234';
      const dots = Math.min(260, Math.round(w * h / 260));
      for (let i = 0; i < dots; i++) c.fillRect(Math.round(x + hash(i * 2.7 + 3) * w), Math.round(y + hash(i * 5.3 + 9) * h), 1, 2);
      c.restore();
    }
    // ruled lines
    c.strokeStyle = 'rgba(120,96,64,0.13)'; c.lineWidth = 1;
    const top = from ? y + 78 : y + 60;
    for (let ly = top + 14; ly < y + h - 24; ly += 24) { c.beginPath(); c.moveTo(x + 22, ly); c.lineTo(x + w - 22, ly); c.stroke(); }
    // heading
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `600 ${Math.max(17, Math.min(24, w * 0.045))}px ${FONT_SERIF}`; c.fillStyle = '#2F2620';
    c.fillText(heading, x + w / 2, y + 34, w - 40);
    c.strokeStyle = 'rgba(47,38,32,0.22)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + 26, y + 54); c.lineTo(x + w - 26, y + 54); c.stroke();
    c.textAlign = 'left'; c.font = `500 ${Math.max(10, Math.min(12.5, w * 0.026))}px ${FONT_MONO}`; c.fillStyle = 'rgba(92,74,58,0.88)';
    if (from) c.fillText(from, x + 27, y + 68);
    // body lines (fade in with progress; supports string or {text, hl})
    let yy = from ? y + 102 : y + 88;
    const stepY = 24;
    const total = lines.length;
    for (let i = 0; i < total; i++) {
      const k = clamp(progress * (total + 1) - i);
      if (k <= 0) break;
      const L = lines[i];
      const txt = typeof L === 'string' ? L : (L?.text || '');
      const hl = typeof L === 'object' && L && L.hl;
      const fs = Math.max(11, Math.min(14, w * 0.028));
      c.font = `${hl ? 700 : 500} ${fs}px ${hl ? FONT_SERIF : FONT_MONO}`;
      c.globalAlpha = k;
      if (hl) {
        const tw = Math.min(w - 52, c.measureText(txt).width);
        c.fillStyle = rgba(accent, 0.16);
        c.beginPath(); c.roundRect(x + 20, yy - fs * 0.72, tw + 16, fs * 1.44, 3); c.fill();
        c.fillStyle = accent;
        c.fillText(txt, x + 28, yy, w - 60);
      } else {
        c.fillStyle = '#3E342C';
        c.fillText(txt, x + 27, yy, w - 54);
      }
      yy += stepY;
      if (yy > y + h - 30) break;
    }
    c.globalAlpha = 1;
    if (signature) {
      c.textAlign = 'right'; c.font = `italic 600 15px ${FONT_SERIF}`; c.fillStyle = accent;
      c.fillText(signature, x + w - 28, y + h - 24);
    }
    const paper = surface(c, x, y, w, h);
    c.restore();
    return paper;
  }

  // ---------- Kraft envelope + paper letter ----------
  function drawEnvelopeLetter(c, x, y, w, h, opts = {}) {
    const { heading = '', lines = [], progress = 1, insertProgress = 0, sealProgress = 0, flapProgress = 0,
      accent = '#B5533C', drawOccupant, t = 0, from = null, signature = null } = opts;
    const lip = y + 0.46 * h, floor = y + h, mid = x + w / 2;
    const pocket = surface(c, x, lip, w, floor - lip);
    const tip = lip + h * 0.36 * (2 * ease(flapProgress) - 1);
    const r = Math.max(2, Math.min(8, h * 0.016));

    c.save();
    // envelope back panel — warm kraft gradient with soft drop shadow
    c.save();
    c.shadowColor = 'rgba(34,18,10,0.42)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
    const eb = c.createLinearGradient(0, y, 0, floor);
    eb.addColorStop(0, '#EBD6B0'); eb.addColorStop(0.55, '#D9BC8E'); eb.addColorStop(1, '#B79062');
    c.fillStyle = eb; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
    c.restore();
    // paper fiber
    if (!window.NO_DECOR) {
      c.save(); c.globalAlpha *= 0.07; c.fillStyle = '#5A3A20';
      const n = Math.min(420, Math.round(w * h / 820));
      for (let i = 0; i < n; i++) c.fillRect(Math.round(x + hash(i * 3.1 + 1) * w), Math.round(y + hash(i * 7.7 + 2) * h), 1, 2);
      c.restore();
    }

    const flap = () => {
      c.save();
      c.shadowColor = 'rgba(60,32,14,0.24)'; c.shadowBlur = 12; c.shadowOffsetY = 2;
      const gf = c.createLinearGradient(0, tip, 0, lip);
      gf.addColorStop(0, '#F7E6C6'); gf.addColorStop(1, '#E1C393');
      c.fillStyle = gf; c.beginPath(); c.moveTo(x + 1, lip); c.lineTo(mid, tip); c.lineTo(x + w - 1, lip); c.closePath(); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(92,58,30,0.22)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x + 1, lip); c.lineTo(mid, tip); c.lineTo(x + w - 1, lip); c.stroke();
    };
    if (tip < lip) flap();

    // page sliding out of the pocket
    c.save(); c.beginPath(); c.rect(x + 2, y - 24, w - 4, h + 24); c.clip();
    drawLetter(c, x + 0.06 * w, y + ease(insertProgress) * 0.50 * h, 0.88 * w, h * 0.82, { heading, lines, progress, accent, t, from, signature, env: true });
    c.restore();

    if (drawOccupant) {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      drawOccupant(c, pocket); c.restore();
    }

    // front pocket folds: side triangles + bottom flap, with subtle crease highlights (no black strokes)
    const tri = (fill, pts) => { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); };
    const gL = c.createLinearGradient(x, lip, x + w * 0.5, floor); gL.addColorStop(0, '#F2DDB9'); gL.addColorStop(1, '#DABB8C');
    tri(gL, [[x, lip], [mid, lip + h * 0.30], [x + w * 0.56, floor], [x, floor]]);
    const gR = c.createLinearGradient(x + w, lip, x + w * 0.5, floor); gR.addColorStop(0, '#ECD4AA'); gR.addColorStop(1, '#CDAB7A');
    tri(gR, [[x + w, lip], [mid, lip + h * 0.30], [x + w * 0.44, floor], [x + w, floor]]);
    const gB = c.createLinearGradient(0, floor - h * 0.26, 0, floor); gB.addColorStop(0, '#E8CFA3'); gB.addColorStop(1, '#C29A68');
    tri(gB, [[x, floor], [mid, lip + h * 0.20], [x + w, floor]]);
    c.strokeStyle = 'rgba(255,246,226,0.4)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + 1, lip); c.lineTo(mid, lip + h * 0.30); c.lineTo(x + w - 1, lip); c.stroke();
    c.strokeStyle = 'rgba(92,58,30,0.16)';
    c.beginPath(); c.moveTo(x + 1, floor - 1); c.lineTo(mid, lip + h * 0.215); c.lineTo(x + w - 1, floor - 1); c.stroke();

    // wax seal
    const seal = clamp(sealProgress), cy = lip + 0.32 * h;
    if (seal > 0) {
      c.save(); c.translate(mid, cy); c.scale(backOut(seal), backOut(seal));
      c.fillStyle = 'rgba(40,20,14,0.26)'; c.beginPath(); c.arc(1.6, 2.4, h * 0.086, 0, Math.PI * 2); c.fill();
      c.fillStyle = accent; c.beginPath(); c.arc(0, 0, h * 0.082, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,236,214,0.78)'; c.lineWidth = Math.max(1.4, h * 0.006);
      c.beginPath(); c.arc(0, 0, h * 0.060, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-h * 0.027, 0); c.lineTo(-h * 0.008, h * 0.019); c.lineTo(h * 0.029, -h * 0.021); c.stroke();
      c.restore();
    }
    if (tip >= lip) flap();
    c.restore();
    return { ...surface(c, x, y, w, h), pocketRect: pocket };
  }

  // ---------- Derived state helpers (single source of truth) ----------
  /** One clock state drives menu-bar time, clock widget hands AND digital label. */
  function clockState(startMinutes = 23 * 60 + 42, elapsedSec = 0, rate = 1) {
    const total = (((startMinutes * 60 + elapsedSec * rate) % 86400) + 86400) % 86400;
    const hour = Math.floor(total / 3600), minute = Math.floor((total % 3600) / 60), second = Math.floor(total % 60);
    const h12 = ((hour + 11) % 12) + 1;
    const pad = n => String(n).padStart(2, '0');
    return {
      hour, minute, second, h12, isPm: hour >= 12,
      text24: `${pad(hour)}:${pad(minute)}`, text12: `${h12}:${pad(minute)}`,
      hourFloat: hour + minute / 60 + second / 3600, minuteFloat: minute + second / 60,
    };
  }
  /** Derive playback progress label & fraction from ONE position value. */
  function playbackState(totalSec = 212, positionSec = 21) {
    const pos = Math.max(0, Math.min(totalSec, positionSec));
    const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    return { pos, total: totalSec, progress: clamp(pos / Math.max(1, totalSec)), label: `${mmss(pos)} / ${mmss(totalSec)}` };
  }

  // ---------- Menu bar (dark frosted glass) ----------
  function drawMenuMark(c, x, y, r, col, cut) {
    c.save();
    c.fillStyle = col;
    c.beginPath(); c.arc(x - r * 0.40, y + r * 0.12, r * 0.70, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + r * 0.40, y + r * 0.12, r * 0.70, 0, Math.PI * 2); c.fill();
    c.fillRect(x - r * 0.74, y - r * 0.28, r * 1.48, r * 1.04);
    c.save(); c.translate(x + r * 0.30, y - r * 0.92); c.rotate(0.52);
    c.beginPath(); c.ellipse(0, 0, r * 0.44, r * 0.20, 0, 0, Math.PI * 2); c.fill(); c.restore();
    c.fillStyle = cut; c.beginPath(); c.arc(x + r * 0.95, y + r * 0.02, r * 0.42, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawMenuBar(c, opts = {}) {
    const {
      h = 28, theme = 'dark', app = 'Finder', items = ['文件', '编辑', '视图', '窗口', '帮助'],
      time = '23:42', date = '10月15日 周三', battery = 0.86, wifi = true, search = false,
      alpha = 1, controlCenter = true,
    } = opts;
    const light = theme === 'light';
    c.save();
    c.globalAlpha *= alpha;
    // frosted dark glass base
    c.fillStyle = light ? 'rgba(250,246,240,0.64)' : 'rgba(24,20,30,0.58)';
    c.fillRect(0, 0, W, h);
    if (!window.NO_DECOR) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, light ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.075)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.015)');
      g.addColorStop(1, light ? 'rgba(0,0,0,0.04)' : 'rgba(0,0,0,0.10)');
      c.fillStyle = g; c.fillRect(0, 0, W, h);
    }
    c.fillStyle = light ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.12)';
    c.fillRect(0, h - 1, W, 1);
    c.fillStyle = light ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.05)';
    c.fillRect(0, 0, W, 1);

    const fg = light ? '#221F26' : '#F1ECE4';
    const mid = h / 2;
    drawMenuMark(c, 20, mid, Math.min(7, h * 0.25), fg, light ? '#F6F1E8' : '#1A1622');

    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.font = `700 13.5px ${FONT_UI}`; c.fillStyle = fg;
    let x = 37;
    c.fillText(app, x, mid + 0.5);
    x += c.measureText(app).width + 18;
    c.font = `500 13px ${FONT_UI}`;
    for (const it of items) {
      c.fillStyle = light ? 'rgba(34,31,38,0.82)' : 'rgba(241,236,228,0.80)';
      c.fillText(it, x, mid + 0.5);
      x += c.measureText(it).width + 17;
      if (x > W * 0.58) break;
    }

    // right cluster: [date  time] [search?] [control center] [battery] [wifi]
    c.textAlign = 'right'; c.textBaseline = 'middle';
    c.font = `600 13px ${FONT_UI}`; c.fillStyle = fg;
    const showDate = date !== false && date != null && date !== '';
    const timeStr = showDate ? `${date}  ${time}` : `${time}`;
    c.fillText(timeStr, W - 16, mid + 0.5);
    let rx = W - 16 - c.measureText(timeStr).width - 14;

    if (controlCenter) {
      const ccx = rx - 10;
      c.save();
      [[-4.6, true], [3.4, false]].forEach(([dy, on]) => {
        c.globalAlpha = alpha * (on ? 0.92 : 0.42);
        c.fillStyle = fg;
        c.beginPath(); c.roundRect(ccx - 8.5, mid + dy - 2.6, 17, 5.4, 2.7); c.fill();
        c.globalAlpha = alpha;
        c.fillStyle = on ? (light ? '#FAF6F0' : '#18141E') : fg;
        c.beginPath(); c.arc(ccx + (on ? 4.4 : -4.4), mid + dy + 0.1, 1.8, 0, Math.PI * 2); c.fill();
      });
      c.restore();
      rx -= 26;
    }
    if (search) {
      c.strokeStyle = fg; c.lineWidth = 1.4; c.beginPath(); c.arc(rx - 9, mid - 1, 4.2, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(rx - 5.8, mid + 2.4); c.lineTo(rx - 2.4, mid + 5.6); c.stroke();
      rx -= 22;
    }
    // battery gauge
    c.save(); c.globalAlpha *= 0.95;
    c.strokeStyle = fg; c.lineWidth = 1.15;
    c.beginPath(); c.roundRect(rx - 26, mid - 5, 22, 10, 2.8); c.stroke();
    c.fillStyle = fg; c.fillRect(rx - 2.8, mid - 2, 1.8, 4);
    const lvl = clamp(battery, 0, 1);
    c.beginPath(); c.roundRect(rx - 23.4, mid - 3.1, Math.max(1.2, 19 * lvl), 6.2, 1.3); c.fill();
    c.restore();
    rx -= 34;
    // Wi-Fi fan
    if (wifi) {
      c.save(); c.strokeStyle = fg; c.fillStyle = fg; c.lineCap = 'round';
      const wx = rx - 10, wy = mid + 5;
      for (let i = 0; i < 3; i++) {
        c.lineWidth = 1.7;
        c.beginPath(); c.arc(wx, wy, 4 + i * 3.4, -Math.PI * 0.77, -Math.PI * 0.23); c.stroke();
      }
      c.beginPath(); c.arc(wx, wy, 1.5, 0, Math.PI * 2); c.fill();
      c.restore();
      rx -= 24;
    }
    c.restore();
    return { h };
  }

  // ---------- App icons (macOS-style, restrained palette) ----------
  const ICON_COLORS = {
    finder: '#4A90E2', launchpad: '#2C2D33', terminal: '#1A1A1E', calendar: '#F7F4EE', notes: '#F4D477',
    messages: '#5CA35F', mail: '#3E7BD1', music: '#E4637A', photos: '#F7F4EE', weather: '#4A90D9',
    clock: '#1B1B20', settings: '#8B919A', folder: '#4E9BE0', trash: '#B9BEC6',
    // legacy aliases kept for old scene code
    palette: '#F7F4EE', camera: '#F7F4EE', gear: '#8B919A', chat: '#5CA35F', spark: '#2C2D33', photo: '#F7F4EE',
  };
  const ICON_ALIAS = { palette: 'photos', camera: 'photos', gear: 'settings', chat: 'messages', spark: 'launchpad', photo: 'photos' };

  function drawAppIcon(c, x, y, size, kind = 'terminal', col = null, opts = {}) {
    const k = ICON_ALIAS[kind] || kind;
    const color = col || ICON_COLORS[kind] || '#3E7BD1';
    const r = size * 0.235;
    const gx = x + size * 0.5, gy = y + size * 0.5, s = size;
    c.save();
    if (opts.shadow !== false) { c.shadowColor = 'rgba(0,0,0,0.42)'; c.shadowBlur = 7; c.shadowOffsetY = 3; }
    // base rounded tile
    const g = c.createLinearGradient(x, y, x, y + size);
    g.addColorStop(0, mixCol(color, '#ffffff', 0.18)); g.addColorStop(1, mixCol(color, '#000000', 0.16));
    c.fillStyle = g;
    c.beginPath(); c.roundRect(x, y, size, size, r); c.fill();
    c.shadowColor = 'transparent';
    if (opts.shadow !== false) { c.strokeStyle = 'rgba(255,255,255,0.20)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x + 0.5, y + 0.5, size - 1, size - 1, r); c.stroke(); }
    c.save();
    c.beginPath(); c.roundRect(x, y, size, size, r); c.clip();

    if (k === 'finder') {
      c.fillStyle = '#6FA8E0'; c.fillRect(x, y, s * 0.5, s);
      c.fillStyle = '#3E7FC4'; c.fillRect(x + s * 0.5, y, s * 0.5, s);
      c.fillStyle = '#1F2D40';
      c.beginPath(); c.roundRect(gx - s * 0.20, gy - s * 0.16, s * 0.055, s * 0.16, 2); c.fill();
      c.beginPath(); c.roundRect(gx + s * 0.145, gy - s * 0.16, s * 0.055, s * 0.16, 2); c.fill();
      c.strokeStyle = '#1F2D40'; c.lineWidth = Math.max(1.3, s * 0.045); c.lineCap = 'round';
      c.beginPath(); c.moveTo(gx - s * 0.18, gy + s * 0.12); c.quadraticCurveTo(gx, gy + s * 0.30, gx + s * 0.18, gy + s * 0.12); c.stroke();
    } else if (k === 'launchpad') {
      const cols = ['#E07A5F', '#E8B25C', '#8FA98F', '#5C7FA6', '#8E86A8', '#C48F86', '#D9A25A', '#6FA29A', '#A9B0BC'];
      for (let i = 0; i < 9; i++) {
        const cx = gx + ((i % 3) - 1) * s * 0.215, cy = gy + (Math.floor(i / 3) - 1) * s * 0.215;
        c.fillStyle = cols[i];
        c.beginPath(); c.roundRect(cx - s * 0.075, cy - s * 0.075, s * 0.15, s * 0.15, s * 0.035); c.fill();
      }
    } else if (k === 'terminal') {
      c.fillStyle = '#111114'; c.fillRect(x, y, s, s);
      c.fillStyle = '#ECE4D6'; c.font = `700 ${Math.round(s * 0.36)}px ${FONT_MONO}`; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText('>', x + s * 0.16, gy + s * 0.02);
      c.fillStyle = '#E8B25C'; c.fillRect(x + s * 0.46, gy + s * 0.12, s * 0.28, s * 0.07);
    } else if (k === 'calendar') {
      c.fillStyle = '#FBF8F2'; c.fillRect(x, y, s, s);
      c.fillStyle = '#D9564F'; c.fillRect(x, y, s, s * 0.30);
      c.fillStyle = '#FFF6EE'; c.font = `700 ${Math.round(s * 0.15)}px ${FONT_UI}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('10月', gx, y + s * 0.155);
      c.fillStyle = '#2A2622'; c.font = `600 ${Math.round(s * 0.42)}px ${FONT_UI}`;
      c.fillText('15', gx, y + s * 0.65);
    } else if (k === 'notes') {
      c.fillStyle = '#FBF6E8'; c.fillRect(x, y, s, s);
      c.fillStyle = '#F0C95C'; c.fillRect(x, y, s, s * 0.26);
      c.fillStyle = 'rgba(150,130,90,0.45)';
      for (let i = 0; i < 3; i++) c.fillRect(x + s * 0.16, y + s * (0.42 + i * 0.17), s * (0.68 - i * 0.1), Math.max(1, s * 0.04));
    } else if (k === 'messages') {
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.roundRect(gx - s * 0.29, gy - s * 0.24, s * 0.58, s * 0.44, s * 0.20); c.fill();
      c.beginPath(); c.moveTo(gx - s * 0.14, gy + s * 0.16); c.lineTo(gx - s * 0.22, gy + s * 0.30); c.lineTo(gx + s * 0.02, gy + s * 0.19); c.closePath(); c.fill();
    } else if (k === 'mail') {
      c.fillStyle = '#FBF8F2';
      c.beginPath(); c.roundRect(gx - s * 0.30, gy - s * 0.21, s * 0.60, s * 0.42, s * 0.045); c.fill();
      c.strokeStyle = '#3E7BD1'; c.lineWidth = Math.max(1.2, s * 0.045); c.lineJoin = 'round';
      c.beginPath(); c.moveTo(gx - s * 0.26, gy - s * 0.16); c.lineTo(gx, gy + s * 0.06); c.lineTo(gx + s * 0.26, gy - s * 0.16); c.stroke();
    } else if (k === 'music') {
      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(gx - s * 0.13, gy + s * 0.17, s * 0.095, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(gx + s * 0.13, gy + s * 0.11, s * 0.095, 0, Math.PI * 2); c.fill();
      c.fillRect(gx - s * 0.075, gy - s * 0.20, s * 0.055, s * 0.37); c.fillRect(gx + s * 0.185, gy - s * 0.26, s * 0.055, s * 0.37);
      c.beginPath(); c.moveTo(gx - s * 0.075, gy - s * 0.20); c.lineTo(gx + s * 0.24, gy - s * 0.28); c.lineTo(gx + s * 0.24, gy - s * 0.18); c.lineTo(gx - s * 0.075, gy - s * 0.10); c.closePath(); c.fill();
    } else if (k === 'photos') {
      c.fillStyle = '#FBF8F2'; c.fillRect(x, y, s, s);
      const pin = ['#E8B25C', '#D97757', '#C48F86', '#8E86A8', '#5C7FA6', '#6FA29A', '#8FA98F', '#C9964A'];
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        c.fillStyle = pin[i];
        c.save(); c.translate(gx, gy); c.rotate(a);
        c.beginPath(); c.ellipse(0, -s * 0.17, s * 0.085, s * 0.145, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    } else if (k === 'weather') {
      const wg = c.createLinearGradient(x, y, x, y + s); wg.addColorStop(0, '#3E7BD1'); wg.addColorStop(1, '#8AC4F0');
      c.fillStyle = wg; c.fillRect(x, y, s, s);
      c.fillStyle = '#F4C15E'; c.beginPath(); c.arc(gx + s * 0.10, gy - s * 0.10, s * 0.15, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FBF8F2';
      c.beginPath(); c.roundRect(gx - s * 0.30, gy + s * 0.02, s * 0.44, s * 0.16, s * 0.08); c.fill();
      c.beginPath(); c.arc(gx - s * 0.12, gy + s * 0.02, s * 0.12, 0, Math.PI * 2); c.fill();
    } else if (k === 'clock') {
      c.fillStyle = '#1D1D22'; c.fillRect(x, y, s, s);
      c.fillStyle = '#F1ECE4'; c.beginPath(); c.arc(gx, gy, s * 0.34, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1D1D22'; c.lineWidth = Math.max(1.3, s * 0.05); c.lineCap = 'round';
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, gy - s * 0.20); c.stroke();
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + s * 0.14, gy + s * 0.06); c.stroke();
      c.strokeStyle = '#E07A4F'; c.lineWidth = Math.max(1, s * 0.028);
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - s * 0.10, gy - s * 0.16); c.stroke();
    } else if (k === 'settings' || k === 'gear') {
      c.fillStyle = '#ECE6DA';
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.arc(gx + Math.cos(a) * s * 0.24, gy + Math.sin(a) * s * 0.24, s * 0.085, 0, Math.PI * 2); c.fill(); }
      c.beginPath(); c.arc(gx, gy, s * 0.24, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6E747D'; c.beginPath(); c.arc(gx, gy, s * 0.10, 0, Math.PI * 2); c.fill();
    } else if (k === 'folder') {
      c.fillStyle = '#4E9BE0';
      c.beginPath(); c.roundRect(gx - s * 0.30, gy - s * 0.24, s * 0.26, s * 0.14, s * 0.03); c.fill();
      c.beginPath(); c.roundRect(gx - s * 0.30, gy - s * 0.16, s * 0.60, s * 0.40, s * 0.05); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.roundRect(gx - s * 0.28, gy - s * 0.14, s * 0.56, s * 0.10, s * 0.03); c.fill();
    } else if (k === 'trash') {
      c.fillStyle = 'rgba(255,255,255,0.20)';
      c.beginPath(); c.roundRect(gx - s * 0.25, gy - s * 0.16, s * 0.50, s * 0.44, s * 0.06); c.fill();
      c.fillStyle = '#E6E1D6';
      c.beginPath(); c.roundRect(gx - s * 0.30, gy - s * 0.25, s * 0.60, s * 0.09, s * 0.03); c.fill();
      c.beginPath(); c.roundRect(gx - s * 0.09, gy - s * 0.32, s * 0.18, s * 0.07, s * 0.025); c.fill();
      c.strokeStyle = 'rgba(60,58,56,0.35)'; c.lineWidth = Math.max(1, s * 0.03);
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(gx + i * s * 0.11, gy - s * 0.09); c.lineTo(gx + i * s * 0.10, gy + s * 0.20); c.stroke(); }
    } else {
      c.fillStyle = '#F1ECE4'; c.beginPath(); c.arc(gx, gy, s * 0.2, 0, Math.PI * 2); c.fill();
    }
    // top gloss band
    if (!window.NO_DECOR) {
      const gl = c.createLinearGradient(0, y, 0, y + s * 0.5);
      gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gl; c.fillRect(x, y, s, s * 0.5);
    }
    c.restore();
    c.restore();
  }

  // ---------- Dock (frosted glass tray, 14 icons + divider) ----------
  function drawDock(c, opts = {}) {
    const {
      icons = layoutDesktop(W, H).dock.icons,
      active = 0, bounceIdx = -1, bounceK = 0, t = 0, bpm = 120, offset = 0, scale = 1,
      y = null, alpha = 1, dark = true,
    } = opts;
    const iconSize = 44 * scale, gap = 8 * scale, sepW = Math.max(1, 1.2 * scale), padX = 12 * scale, padY = 7 * scale, dotH = 8 * scale;
    let contentW = 0;
    for (const ic of icons) contentW += ic.kind === 'sep' ? sepW + gap * 1.4 : iconSize + gap;
    contentW -= gap;
    const dockW = contentW + padX * 2;
    const dockH = iconSize + padY * 2 + dotH;
    const x0 = (W - dockW) / 2;
    const y0 = (y == null ? H - dockH - 12 : y);
    const rad = dockH * 0.30;
    const bp = (t - offset) * (bpm / 60);
    c.save();
    c.globalAlpha *= alpha;
    // tray
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 28; c.shadowOffsetY = 10;
    const bg = c.createLinearGradient(0, y0, 0, y0 + dockH);
    if (dark) { bg.addColorStop(0, 'rgba(50,46,56,0.62)'); bg.addColorStop(0.5, 'rgba(28,25,34,0.66)'); bg.addColorStop(1, 'rgba(16,14,22,0.74)'); }
    else { bg.addColorStop(0, 'rgba(252,249,244,0.74)'); bg.addColorStop(1, 'rgba(230,224,212,0.66)'); }
    c.fillStyle = bg; c.beginPath(); c.roundRect(x0, y0, dockW, dockH, rad); c.fill();
    c.restore();
    if (!window.NO_DECOR) {
      c.save(); c.beginPath(); c.roundRect(x0, y0, dockW, dockH, rad); c.clip();
      const sg = c.createLinearGradient(0, y0, 0, y0 + dockH * 0.42);
      sg.addColorStop(0, dark ? 'rgba(255,255,255,0.17)' : 'rgba(255,255,255,0.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sg; c.fillRect(x0, y0, dockW, dockH * 0.42);
      c.restore();
    }
    c.strokeStyle = dark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.85)'; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(x0 + 0.6, y0 + 0.6, dockW - 1.2, dockH - 1.2, rad); c.stroke();
    c.strokeStyle = dark ? 'rgba(0,0,0,0.40)' : 'rgba(0,0,0,0.12)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x0 - 0.5, y0 - 0.5, dockW + 1, dockH + 1, rad + 1); c.stroke();

    const out = [];
    let cx = x0 + padX;
    for (let i = 0; i < icons.length; i++) {
      const ic = icons[i];
      if (ic.kind === 'sep') {
        const sx = cx + sepW * 0.5 + gap * 0.2;
        const lg = c.createLinearGradient(0, y0 + padY + 2 * scale, 0, y0 + dockH - dotH - 2 * scale);
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, dark ? 'rgba(255,255,255,0.30)' : 'rgba(0,0,0,0.22)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = lg; c.fillRect(Math.round(sx), Math.round(y0 + padY + 2 * scale), sepW, dockH - padY * 2 - dotH - 4 * scale);
        out.push({ x: cx, y: y0 + padY, w: sepW, h: iconSize, cx: cx + sepW / 2, cy: y0 + padY + iconSize / 2, kind: 'sep' });
        cx += sepW + gap * 1.4 + gap; continue;
      }
      let hop = 0;
      if (i === active) hop += Math.exp(-((bp % 1 + 1) % 1) * 5) * 2.6 * scale;
      if (i === bounceIdx) hop += Math.sin(clamp(bounceK) * Math.PI) * 16 * scale;
      const ix = cx, iy = y0 + padY - hop;
      drawAppIcon(c, ix, iy, iconSize, ic.kind, ic.col || null, { shadow: true });
      if (i === active) {
        c.fillStyle = dark ? 'rgba(255,246,232,0.9)' : 'rgba(32,28,36,0.72)';
        c.beginPath(); c.arc(ix + iconSize / 2, y0 + dockH - dotH * 0.55, 2.3 * scale, 0, Math.PI * 2); c.fill();
      }
      out.push({ x: ix, y: iy, w: iconSize, h: iconSize, cx: ix + iconSize / 2, cy: iy + iconSize / 2, kind: ic.kind });
      cx += iconSize + gap;
    }
    c.restore();
    return { ...surface(c, x0, y0, dockW, dockH), icons: out };
  }

  // ---------- Window chrome (real macOS charcoal glass / warm paper) ----------
  function drawWindow(c, x, y, w, h, opts = {}, drawInner = null) {
    const {
      title = '', subtitle = null, active = true, theme = 'dark', radius = 12, titleH = 30,
      dim = false, shadow = true, clipInner = true, accent = null,
    } = opts;
    const light = theme === 'light';
    const bg = light ? '#F3EEE2' : 'rgba(23,23,27,0.95)';
    const hdr = light ? '#E7E0D2' : (active ? 'rgba(38,37,43,0.97)' : 'rgba(29,28,33,0.97)');
    const txt = light ? '#2A2622' : (active ? '#B8B3AA' : '#7E796F');
    const border = light ? 'rgba(60,48,36,0.22)' : (active ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.07)');
    c.save();
    if (dim) c.globalAlpha *= 0.72;
    if (shadow) {
      c.save();
      c.shadowColor = light ? 'rgba(60,40,20,0.28)' : 'rgba(0,0,0,0.55)'; c.shadowBlur = active ? 36 : 18; c.shadowOffsetY = active ? 16 : 8;
      c.fillStyle = light ? '#F3EEE2' : '#17171B';
      c.beginPath(); c.roundRect(x, y, w, h, radius); c.fill();
      c.restore();
    }
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, radius); c.clip();
    c.fillStyle = bg; c.fillRect(x, y, w, h);
    c.fillStyle = hdr; c.fillRect(x, y, w, titleH);
    if (!window.NO_DECOR) {
      const hg = c.createLinearGradient(0, y, 0, y + titleH);
      hg.addColorStop(0, light ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.055)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hg; c.fillRect(x, y, w, titleH);
    }
    c.fillStyle = light ? 'rgba(60,48,36,0.14)' : 'rgba(255,255,255,0.08)';
    c.fillRect(x, y + titleH - 1, w, 1);
    // traffic lights
    const cols = active ? ['#FF5F57', '#FEBC2E', '#28C840'] : ['#4A4A52', '#4A4A52', '#4A4A52'];
    const r = Math.min(5.6, titleH * 0.19), cy = y + titleH / 2, lx = x + 15 + r;
    for (let i = 0; i < 3; i++) {
      const px = lx + i * (r * 2 + 4.6);
      c.fillStyle = cols[i]; c.beginPath(); c.arc(px, cy, r, 0, Math.PI * 2); c.fill();
      if (active && !window.NO_DECOR) { c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.arc(px - r * 0.28, cy - r * 0.3, r * 0.34, 0, Math.PI * 2); c.fill(); }
    }
    if (accent) { c.fillStyle = accent; c.beginPath(); c.arc(lx + 3 * (r * 2 + 4.6), cy, r * 0.75, 0, Math.PI * 2); c.fill(); }
    if (title) {
      c.font = `600 ${Math.max(11, Math.min(13.5, titleH * 0.44))}px ${FONT_UI}`;
      c.fillStyle = txt; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(title, x + w / 2, y + titleH / 2 + 0.5, Math.max(40, w - 130));
    }
    if (drawInner && clipInner) drawInner(c, x, y + titleH, w, h - titleH);
    c.restore();
    c.strokeStyle = border; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(x + 0.6, y + 0.6, w - 1.2, h - 1.2, radius); c.stroke();
    c.strokeStyle = light ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.05)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 1.6, y + 1.6, w - 3.2, h - 3.2, Math.max(1, radius - 1)); c.stroke();
    if (drawInner && !clipInner) drawInner(c, x, y + titleH, w, h - titleH);
    c.restore();
    return { ...surface(c, x, y, w, h), titleH, contentX: x, contentY: y + titleH, contentW: w, contentH: h - titleH };
  }

  // ---------- Terminal / CLI ----------
  function drawSpinner(c, x, y, r, t, col = '#E8B25C', lw = 2.4) {
    c.save();
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    const a0 = t * 6;
    c.beginPath(); c.arc(x, y, r, a0, a0 + Math.PI * 1.25); c.stroke();
    c.restore();
  }

  function drawCliBanner(c, x, y, w, h, L, t) {
    c.save();
    c.fillStyle = 'rgba(255,255,255,0.035)';
    c.beginPath(); c.roundRect(x, y, w, h, 8); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 8); c.stroke();
    // small hard-edged pixel mascot icon inside the welcome card
    if (window.PixelMascot && !window.NO_CHARACTERS) {
      const ip = Math.max(1.6, Math.min(3.2, Math.round(h * 0.06)));
      c.save();
      window.PixelMascot.draw(c, x + h * 0.55, y + h * 0.80, { px: ip, color: L.color || 'clay', pose: 'idle', bob: false, t, shadow: false, emotion: L.emotion || 'deadpan', alpha: clamp((t - (L.at ?? 0)) / 0.25) });
      c.restore();
    }
    const tx = x + h * 1.06;
    const maxW = Math.max(40, w - (tx - x) - 14);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = `700 ${Math.round(h * 0.25)}px ${FONT_MONO}`; c.fillStyle = L.fg || '#EDE5D6';
    c.fillText(L.title || 'workspace', tx, y + h * 0.30, maxW);
    c.font = `500 ${Math.round(h * 0.165)}px ${FONT_MONO}`; c.fillStyle = 'rgba(196,188,174,0.62)';
    if (L.sub) c.fillText(L.sub, tx, y + h * 0.54, maxW);
    if (L.path) c.fillText(L.path, tx, y + h * 0.77, maxW);
    if (L.tag) { c.textAlign = 'right'; c.font = `500 ${Math.round(h * 0.15)}px ${FONT_MONO}`; c.fillStyle = 'rgba(226,181,107,0.85)'; c.fillText(L.tag, x + w - 12, y + h * 0.30); }
    c.restore();
  }

  function drawTerminal(c, x, y, w, h, opts = {}) {
    const {
      title = 'workspace — zsh — 120×40', lines = [], t = 0, prompt = '❯', fontSize = 15, theme = 'dark',
      accent = '#E8B25C', speed = 42, pad = 14, lineH = 24, scroll = 0, radius = 12, active = true, dim = false,
      statusBar = null, statusLeft = '▸▸ accept edits on (shift+tab to cycle)', statusRight = 'Context left: 42%',
    } = opts;
    const box = drawWindow(c, x, y, w, h, { title, theme, radius, active, dim }, null);
    const th = box.titleH;
    const light = theme === 'light';
    const colMain = light ? '#232733' : '#DCD5C8';
    const colDim = light ? '#7A768C' : '#777268';
    const colOut = light ? '#3C4254' : '#A9A395';
    const showStatus = statusBar == null ? h > 150 : Boolean(statusBar);
    const statusH = showStatus ? 26 : 0;
    const statusTop = y + h - statusH;
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, radius); c.clip();
    c.fillStyle = light ? '#FBF8F1' : (opts.bg || '#17171B');
    c.fillRect(x, y + th, w, h - th);
    // inner top gradient + faint glass sheen
    const ig = c.createLinearGradient(0, y + th, 0, y + th + 70);
    ig.addColorStop(0, light ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.04)'); ig.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = ig; c.fillRect(x, y + th, w, 70);
    if (!window.NO_DECOR && !light) {
      const sh = c.createLinearGradient(x, y + th, x + w * 0.6, y + th + 90);
      sh.addColorStop(0, 'rgba(255,255,255,0.022)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = sh; c.fillRect(x, y + th, w, 90);
    }
    c.font = `${fontSize}px ${FONT_MONO}`;
    c.textBaseline = 'middle'; c.textAlign = 'left';
    const maxW = w - pad * 2;
    const x0 = x + pad;
    let cursorY = y + th + pad - scroll;
    let lastVisible = -1, lastBottom = cursorY;
    let cursor = null;
    const lineBaselines = [];
    for (let i = 0; i < lines.length; i++) {
      const L = lines[i] || {};
      const at = L.at ?? 0;
      if (t < at) break;
      const kind = L.kind || 'out';
      const txt = String(L.text ?? '');
      if (kind === 'blank') { cursorY += lineH * 0.6; continue; }
      if (kind === 'banner') {
        const bh = L.h ?? Math.max(54, lineH * 2.5);
        if (cursorY + bh >= y + th - bh && cursorY <= statusTop) drawCliBanner(c, x0, cursorY, maxW, bh, L, t);
        lineBaselines[i] = cursorY + bh / 2;
        cursorY += bh + (L.gap ?? 10);
        lastVisible = i; lastBottom = cursorY - (L.gap ?? 10);
        continue;
      }
      const rowY = cursorY + lineH * 0.5;
      lineBaselines[i] = rowY;
      const isLast = i === lines.length - 1 || (lines[i + 1] && t < (lines[i + 1].at ?? 0));
      if (rowY >= y + th - lineH && rowY <= statusTop + lineH) {
        if (kind === 'prompt') {
          c.fillStyle = accent; c.fillText(prompt, x0, rowY);
          c.fillStyle = colMain; c.fillText(txt, x0 + 20, rowY, maxW - 20);
        } else if (kind === 'cmd') {
          const full = txt;
          const n = Math.max(0, Math.floor((t - at) * speed));
          const shown = full.slice(0, n);
          c.fillStyle = accent; c.fillText(prompt, x0, rowY);
          c.fillStyle = colMain; c.fillText(shown, x0 + 20, rowY);
          const tw = c.measureText(shown).width;
          if (n < full.length) { c.fillStyle = colMain; c.fillRect(x0 + 24 + tw, rowY - fontSize * 0.56, fontSize * 0.5, fontSize * 1.05); }
          else if (isLast && ((t * 1.6) % 1) < 0.6) { c.fillStyle = colMain; c.fillRect(x0 + 21 + tw, rowY - fontSize * 0.56, fontSize * 0.5, fontSize * 1.05); }
          cursor = { x: x0 + 21 + tw, y: rowY };
        } else if (kind === 'out') {
          c.fillStyle = colOut; c.fillText(txt, x0 + 4, rowY, maxW - 8);
        } else if (kind === 'dim') {
          c.fillStyle = colDim; c.font = `${Math.max(10, fontSize - 2)}px ${FONT_MONO}`; c.fillText(txt, x0 + 4, rowY, maxW - 8); c.font = `${fontSize}px ${FONT_MONO}`;
        } else if (kind === 'ok') {
          c.fillStyle = '#7FC79A'; c.fillText('✓', x0 + 4, rowY);
          c.fillStyle = colMain; c.fillText(txt, x0 + 24, rowY, maxW - 24);
        } else if (kind === 'warn') {
          c.fillStyle = '#E8B25C'; c.fillText('!', x0 + 6, rowY);
          c.fillStyle = colMain; c.fillText(txt, x0 + 22, rowY, maxW - 22);
        } else if (kind === 'bullet') {
          c.fillStyle = accent; c.fillText('•', x0 + 4, rowY);
          c.fillStyle = colOut; c.fillText(txt, x0 + 22, rowY, maxW - 22);
        } else if (kind === 'tool') {
          c.fillStyle = accent; c.beginPath(); c.arc(x0 + 9, rowY, 4.2, 0, Math.PI * 2); c.fill();
          c.fillStyle = colMain; c.fillText(txt, x0 + 23, rowY, maxW - 88);
          const tw = c.measureText(txt).width;
          if (isLast && L.busy) drawSpinner(c, Math.min(x0 + 33 + tw, x + w - pad - 10), rowY, 5.5, t, accent, 2);
          else if (L.status === 'ok') { c.fillStyle = '#7FC79A'; c.fillText('✓', Math.min(x0 + 33 + tw, x + w - pad - 12), rowY); }
          if (L.right) { c.textAlign = 'right'; c.font = `${Math.max(10, fontSize - 2)}px ${FONT_MONO}`; c.fillStyle = colDim; c.fillText(L.right, x + w - pad, rowY); c.textAlign = 'left'; c.font = `${fontSize}px ${FONT_MONO}`; }
        } else if (kind === 'toolsub') {
          c.fillStyle = colDim;
          c.fillText('└─', x0 + 23, rowY);
          c.fillStyle = L.busy ? colOut : colDim;
          c.fillText(txt, x0 + 52, rowY, maxW - 56);
          if (L.busy) drawSpinner(c, x0 + 48 + c.measureText(txt).width + 12, rowY, 5, t, accent, 1.8);
        } else if (kind === 'spinner') {
          drawSpinner(c, x0 + 12, rowY, 6, t, accent, 2.2);
          c.fillStyle = colDim; c.fillText(txt, x0 + 28, rowY, maxW - 28);
        } else if (kind === 'diff-' || kind === 'diff+') {
          const neg = kind === 'diff-';
          c.fillStyle = neg ? 'rgba(224,110,100,0.16)' : 'rgba(127,199,154,0.14)';
          c.fillRect(x0 - 8, rowY - lineH * 0.46, maxW + 16, lineH * 0.92);
          c.fillStyle = neg ? '#E59A90' : '#96D6AC';
          c.fillText((neg ? '- ' : '+ ') + txt, x0 + 6, rowY, maxW - 12);
        } else if (kind === 'pill') {
          const tw = c.measureText(txt).width + 18;
          c.fillStyle = L.col || accent;
          c.beginPath(); c.roundRect(x0 + 4, rowY - lineH * 0.36, Math.min(tw, maxW - 8), lineH * 0.72, 6); c.fill();
          c.fillStyle = '#141216'; c.fillText(txt, x0 + 13, rowY, maxW - 22);
        } else {
          c.fillStyle = colOut; c.fillText(txt, x0 + 4, rowY, maxW - 8);
        }
      }
      cursorY += lineH;
      lastVisible = i; lastBottom = cursorY;
    }
    // bottom status hint bar (always-on CLI footer)
    if (showStatus) {
      const sg = c.createLinearGradient(0, statusTop, 0, y + h);
      sg.addColorStop(0, light ? 'rgba(0,0,0,0.055)' : 'rgba(255,255,255,0.035)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sg; c.fillRect(x, statusTop, w, statusH);
      c.fillStyle = light ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.08)'; c.fillRect(x, statusTop, w, 1);
      const sy = statusTop + statusH / 2 + 0.5;
      c.font = `${Math.max(10.5, fontSize - 3.5)}px ${FONT_MONO}`;
      c.textAlign = 'left'; c.fillStyle = light ? 'rgba(60,56,70,0.7)' : 'rgba(180,173,160,0.72)';
      c.fillText(statusLeft, x0, sy, w * 0.62);
      if (statusRight) { c.textAlign = 'right'; c.fillStyle = light ? 'rgba(60,56,70,0.62)' : 'rgba(226,181,107,0.8)'; c.fillText(statusRight, x + w - pad, sy, w * 0.34); }
      c.textAlign = 'left';
    }
    c.restore();
    const contentRect = { x, y: y + th, w, h: h - th - statusH };
    const stageY = Math.min(statusTop - pad, Math.max(y + th + pad, lastBottom + 2));
    const freeRect = { x: x0, y: stageY, w: maxW, h: Math.max(0, statusTop - pad - stageY) };
    if (opts.stageDraw && freeRect.h > 0) {
      c.save(); c.beginPath(); c.rect(x0, stageY, maxW, freeRect.h); c.clip();
      opts.stageDraw(c, freeRect, t); c.restore();
    }
    return { ...surface(c, x, y, w, h), titleH: th, cursor, contentY: y + th, contentRect, freeRect, lineBaselines, statusH };
  }

  // ---------- Permission / choice modal ----------
  function drawModal(c, x, y, w, h, opts = {}) {
    const {
      title = '', kicker = null, body = [], options = [], selected = 0, t = 0,
      revealAt = -1e9, confirm = null, accent = '#E8B25C', footer = null, alpha = 1, scale = 1,
    } = opts;
    const cx = x + w / 2, cy = y + h / 2;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(cx, cy); c.scale(scale, scale); c.translate(-cx, -cy);
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 38; c.shadowOffsetY = 16;
    const mg = c.createLinearGradient(0, y, 0, y + h);
    mg.addColorStop(0, 'rgba(36,34,41,0.97)'); mg.addColorStop(1, 'rgba(22,21,26,0.97)');
    c.fillStyle = mg; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(x + 0.6, y + 0.6, w - 1.2, h - 1.2, 14); c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let yy = y + 24;
    if (kicker) { c.font = `700 11px ${FONT_UI}`; c.fillStyle = accent; c.fillText(kicker.toUpperCase(), x + 20, yy); yy += 20; }
    c.font = `700 17px ${FONT_UI}`; c.fillStyle = '#F1ECE4';
    c.fillText(title, x + 20, yy, w - 40); yy += 28;
    c.font = `400 13px ${FONT_UI}`; c.fillStyle = '#A9A395';
    for (const ln of body) { c.fillText(ln, x + 20, yy, w - 40); yy += 19; }
    yy += 6;
    const optRects = [];
    const n = options.length;
    for (let i = 0; i < n; i++) {
      const o = options[i];
      const oy = yy + i * 34;
      const isSel = i === selected && t >= revealAt;
      if (isSel) {
        c.fillStyle = rgba(accent, 0.16);
        c.beginPath(); c.roundRect(x + 12, oy - 15, w - 24, 30, 7); c.fill();
        c.fillStyle = accent;
        c.beginPath(); c.roundRect(x + 12, oy - 15, 3.5, 30, 2); c.fill();
      }
      c.font = `${isSel ? 700 : 500} 14px ${FONT_UI}`;
      c.fillStyle = isSel ? '#FBF7EF' : '#8E887A';
      const label = `${i + 1}. ${o.label ?? o}`;
      c.fillText(label, x + 26, oy, w - 70);
      if (o.sub) { c.font = `400 11px ${FONT_UI}`; c.fillStyle = '#777268'; c.textAlign = 'right'; c.fillText(o.sub, x + w - 22, oy); c.textAlign = 'left'; }
      optRects.push({ x: x + 12, y: oy - 15, w: w - 24, h: 30, cx: x + w / 2, cy: oy });
    }
    let confRect = null;
    const showConfirm = Boolean(confirm && t >= confirm.at);
    if (showConfirm) {
      const p = backOut(clamp((t - confirm.at) / 0.26));
      const cw = Math.min(w - 36, 250), chh = Math.min(38, Math.max(28, h * 0.19));
      const cfx = cx - cw / 2, cfy = Math.min(y + h - chh - 10, Math.max(yy + n * 34 + 2, y + h - chh - 14));
      c.save();
      c.translate(cx, cfy + chh / 2); c.scale(p, p); c.translate(-cx, -(cfy + chh / 2));
      c.fillStyle = 'rgba(36,96,68,0.94)';
      c.beginPath(); c.roundRect(cfx, cfy, cw, chh, 9); c.fill();
      c.strokeStyle = 'rgba(150,214,172,0.65)'; c.lineWidth = 1.3;
      c.beginPath(); c.roundRect(cfx + 0.5, cfy + 0.5, cw - 1, chh - 1, 9); c.stroke();
      c.fillStyle = '#E8F5EC'; c.textAlign = 'center'; c.font = `700 14px ${FONT_UI}`;
      c.fillText('✓ ' + (confirm.text || 'Confirmed'), cx, cfy + chh / 2 + 1, cw - 20);
      c.restore();
      confRect = { x: cfx, y: cfy, w: cw, h: chh, cx, cy: cfy + chh / 2 };
    }
    if (footer && !showConfirm) { c.font = `400 11px ${FONT_UI}`; c.fillStyle = '#777268'; c.textAlign = 'center'; c.fillText(footer, cx, y + h - 12); }
    const rect = surface(c, x, y, w, h);
    c.restore();
    return { ...rect, options: optRects, confirm: confRect };
  }

  // ---------- Toast ----------
  function drawToast(c, x, y, w, h, opts = {}) {
    const { title = '', body = '', icon = 'spark', accent = '#5C7FA6', alpha = 1, t = 0 } = opts;
    if (alpha <= 0.01) return;
    c.save();
    c.globalAlpha *= alpha;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 22; c.shadowOffsetY = 9;
    const tg = c.createLinearGradient(0, y, 0, y + h);
    tg.addColorStop(0, 'rgba(40,37,45,0.95)'); tg.addColorStop(1, 'rgba(22,21,26,0.95)');
    c.fillStyle = tg;
    c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.13)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 0.5, y + 0.5, w - 1, h - 1, 14); c.stroke();
    drawAppIcon(c, x + 10, y + (h - 34) / 2, 34, icon, accent, { shadow: false });
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = `700 13px ${FONT_UI}`; c.fillStyle = '#F1ECE4'; c.fillText(title, x + 54, y + h / 2 - 9, w - 62);
    c.font = `400 11px ${FONT_UI}`; c.fillStyle = '#A9A395'; c.fillText(body, x + 54, y + h / 2 + 9, w - 62);
    c.restore();
    return surface(c, x, y, w, h);
  }

  // ---------- Glass card ----------
  function glassCard(c, x, y, w, h, r = 18, alpha = 1) {
    c.save();
    c.globalAlpha *= alpha;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.48)'; c.shadowBlur = 26; c.shadowOffsetY = 11;
    c.fillStyle = 'rgba(24,22,28,0.86)';
    c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
    c.restore();
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, 'rgba(255,255,255,0.11)'); g.addColorStop(0.35, 'rgba(255,255,255,0.025)'); g.addColorStop(1, 'rgba(0,0,0,0.08)');
    c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(x + 0.55, y + 0.55, w - 1.1, h - 1.1, r); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.06)'; c.lineWidth = 1;
    c.beginPath(); c.roundRect(x + 1.6, y + 1.6, w - 3.2, h - 3.2, Math.max(1, r - 1)); c.stroke();
    c.restore();
    return surface(c, x, y, w, h);
  }

  // ---------- Widgets ----------
  /** Music player widget: deep wine album glass, pixel cover, restrained waveform, derived progress. */
  function drawMusicWidget(c, x, y, w, h, opts = {}) {
    const {
      title = '夜行电台 — Nocturne', artist = 'desk session', t = 0, bpm = 120, offset = 0,
      playing = true, progress = 0.32, accent = '#E07A5F', bars = 44, label = null, compact = false,
      cover = null,
    } = opts;
    // album-tinted glass card
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 26; c.shadowOffsetY = 11;
    const cg0 = c.createLinearGradient(x, y, x + w, y + h);
    cg0.addColorStop(0, mixCol('#3A1E1C', accent, 0.34)); cg0.addColorStop(0.55, '#2A1A19'); cg0.addColorStop(1, '#1B1516');
    c.fillStyle = cg0; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill();
    c.restore();
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip();
    if (!window.NO_DECOR) {
      const hl = c.createLinearGradient(x, y, x, y + h * 0.5);
      hl.addColorStop(0, 'rgba(255,255,255,0.13)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hl; c.fillRect(x, y, w, h * 0.5);
    }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(x + 0.55, y + 0.55, w - 1.1, h - 1.1, 18); c.stroke();

    const pad = 14;
    const cs = compact ? 40 : Math.min(54, h * 0.32);
    // cover
    c.save();
    c.beginPath(); c.roundRect(x + pad, y + pad, cs, cs, 6); c.clip();
    const cg = c.createLinearGradient(x + pad, y + pad, x + pad + cs, y + pad + cs);
    cg.addColorStop(0, mixCol(accent, '#F4D8A8', 0.35)); cg.addColorStop(0.55, accent); cg.addColorStop(1, '#3B2230');
    c.fillStyle = cg; c.fillRect(x + pad, y + pad, cs, cs);
    if (cover && cover.draw) cover.draw(c, x + pad, y + pad, cs, cs, t);
    else {
      // minimal pixel "sun over horizon" cover motif
      c.fillStyle = 'rgba(247,230,196,0.9)';
      c.beginPath(); c.arc(x + pad + cs * 0.66, y + pad + cs * 0.36, cs * 0.16, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(28,20,24,0.55)';
      c.fillRect(x + pad, y + pad + cs * 0.62, cs, cs * 0.38);
      c.fillStyle = 'rgba(247,230,196,0.35)';
      c.fillRect(x + pad, y + pad + cs * 0.62, cs, 2);
    }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1; c.beginPath(); c.roundRect(x + pad + 0.5, y + pad + 0.5, cs - 1, cs - 1, 6); c.stroke();

    // title / artist
    const tx = x + pad + cs + 12;
    const tmax = w - (tx - x) - pad;
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = `700 ${compact ? 12 : 14}px ${FONT_UI}`; c.fillStyle = '#F3EDE2';
    c.fillText(title, tx, y + pad + 11, tmax);
    c.font = `500 11px ${FONT_UI}`; c.fillStyle = 'rgba(214,202,186,0.72)';
    c.fillText(artist, tx, y + pad + 29, tmax);

    // fine waveform (restrained coral / amber / cream)
    const eqTop = y + pad + cs + 14;
    const eqH = Math.max(22, y + h - pad - 30 - eqTop);
    const eqW = w - pad * 2;
    const n = Math.max(8, Math.min(bars, Math.round(eqW / 5)));
    const bw = eqW / n;
    const bp = (t - offset) * (bpm / 60);
    const beat = Math.exp(-((bp % 1 + 1) % 1) * 4);
    const waveCols = [accent, mixCol(accent, '#F1D9A5', 0.55), '#E8B25C', '#F1E3C4'];
    for (let i = 0; i < n; i++) {
      const ph = hash(i * 7.3 + 1.1);
      const v = playing ? (0.20 + 0.74 * Math.abs(Math.sin(t * (2.4 + ph * 4.0) + i * 0.72)) * (0.55 + 0.45 * beat) + 0.10 * Math.sin(t * 9 + i)) : 0.16;
      const bh = Math.max(2, clamp(v, 0, 1.05) * eqH);
      const bx = x + pad + i * bw;
      c.fillStyle = waveCols[i % waveCols.length];
      c.globalAlpha = 0.55 + 0.45 * clamp(v);
      c.fillRect(Math.round(bx + bw * 0.18), Math.round(eqTop + eqH - bh), Math.max(1.5, bw * 0.62), Math.round(bh));
    }
    c.globalAlpha = 1;
    // progress
    const py = y + h - pad - 12;
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.beginPath(); c.roundRect(x + pad, py, eqW, 3, 1.5); c.fill();
    c.fillStyle = accent;
    c.beginPath(); c.roundRect(x + pad, py, Math.max(4, eqW * clamp(progress)), 3, 1.5); c.fill();
    c.beginPath(); c.arc(x + pad + eqW * clamp(progress), py + 1.5, 4, 0, Math.PI * 2); c.fill();
    if (label) {
      c.font = `500 10.5px ${FONT_MONO}`; c.fillStyle = 'rgba(214,202,186,0.78)';
      c.textAlign = 'left'; c.fillText(label, x + pad, y + h - pad + 1);
      c.textAlign = 'right'; c.fillText(playing ? '▶' : '❚❚', x + w - pad, y + h - pad + 1);
    }
    return surface(c, x, y, w, h);
  }

  /** Weather gradient palettes — lawful sky hexes for Apple-Weather feel. */
  const WEATHER_BG = {
    sunny: ['#2F6FC4', '#4A90D9', '#6FB2E8', '#87CEFA'],
    cloud: ['#3D4C64', '#5B6B85', '#7C8CA6', '#98A8BF'],
    rain: ['#263349', '#3A4860', '#4F607A', '#6A7E98'],
    night: ['#141B33', '#1E2A52', '#2B3A6B', '#3A4C80'],
  };

  function drawWeatherIcon(c, x, y, r, cond, t, accent = '#F4C15E') {
    if (cond === 'rain') {
      c.fillStyle = '#D7DEEA';
      c.beginPath(); c.roundRect(x - r * 1.5, y - r * 0.5, r * 3, r * 1.2, r * 0.6); c.fill();
      c.beginPath(); c.arc(x - r * 0.5, y - r * 0.3, r * 0.75, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + r * 0.4, y - r * 0.45, r * 0.9, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#9FD4F5'; c.lineWidth = Math.max(1.6, r * 0.16); c.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const dy = ((t * 2 + i * 0.35) % 1) * r * 0.7; c.beginPath(); c.moveTo(x - r * 0.8 + i * r * 0.8, y + r * 0.8 + dy); c.lineTo(x - r * 0.92 + i * r * 0.8, y + r * 1.25 + dy); c.stroke(); }
      return;
    }
    if (cond === 'cloud') {
      c.fillStyle = '#F4C15E'; c.beginPath(); c.arc(x + r * 0.55, y - r * 0.4, r * 0.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#E8ECF2';
      c.beginPath(); c.roundRect(x - r * 1.55, y - r * 0.2, r * 3, r * 1.15, r * 0.58); c.fill();
      c.beginPath(); c.arc(x - r * 0.45, y - r * 0.15, r * 0.78, 0, Math.PI * 2); c.fill();
      return;
    }
    if (cond === 'night') {
      c.fillStyle = '#F2E7C4';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1E2A52'; c.beginPath(); c.arc(x + r * 0.45, y - r * 0.22, r * 0.82, 0, Math.PI * 2); c.fill();
      return;
    }
    if (window.DesktopFX) window.DesktopFX.drawPixelSun(c, x, y, r, { col: accent, core: '#FFF3C4', t, rays: true, glow: false, soft: true });
    else { c.fillStyle = accent; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
  }

  /** Weather widget: Apple-sky gradient card, big thin temperature, hour strip. */
  function drawWeatherWidget(c, x, y, w, h, opts = {}) {
    const { city = '南京', temp = '18°', hi = '18°', lo = '12°', cond = 'sunny', t = 0, accent = '#F4C15E' } = opts;
    const pal = WEATHER_BG[cond] || WEATHER_BG.sunny;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.46)'; c.shadowBlur = 24; c.shadowOffsetY = 10;
    const g = c.createLinearGradient(x, y, x + w * 0.3, y + h);
    g.addColorStop(0, pal[0]); g.addColorStop(0.5, pal[1]); g.addColorStop(1, pal[3]);
    c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill();
    c.restore();
    c.save();
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.clip();
    if (!window.NO_DECOR) {
      const hl = c.createLinearGradient(x, y, x, y + h * 0.5);
      hl.addColorStop(0, 'rgba(255,255,255,0.22)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hl; c.fillRect(x, y, w, h * 0.5);
      // faint distant cloud bands
      c.fillStyle = 'rgba(255,255,255,0.07)';
      c.beginPath(); c.ellipse(x + w * 0.78, y + h * 0.72, w * 0.34, h * 0.10, 0, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1.1;
    c.beginPath(); c.roundRect(x + 0.55, y + 0.55, w - 1.1, h - 1.1, 18); c.stroke();

    const pad = 14;
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.font = `600 13px ${FONT_UI}`; c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillText(city, x + pad, y + pad + 8);
    c.font = `300 ${Math.min(42, h * 0.36)}px ${FONT_UI}`; c.fillStyle = '#FFFFFF'; c.fillText(temp, x + pad - 1, y + pad + 40);
    c.font = `500 10.5px ${FONT_UI}`; c.fillStyle = 'rgba(255,255,255,0.78)';
    c.fillText(`最高 ${hi}  最低 ${lo}`, x + pad, y + pad + 68);
    // condition icon top right
    const ir = Math.min(15, h * 0.12);
    drawWeatherIcon(c, x + w - pad - ir * 1.2, y + pad + ir * 1.25, ir, cond, t, accent);
    // hourly strip (only when card height leaves clean room below hi/lo line)
    if (h > 138) {
      const by = y + h - pad - 32;
      const cols = cond === 'rain' ? ['rain', 'rain', 'cloud', 'cloud', 'cloud', 'sunny'] : ['sunny', 'sunny', 'cloud', 'cloud', 'sunny', 'sunny'];
      const labels = ['11时', '12时', '13时', '14时', '15时', '16时'];
      const cw = (w - pad * 2) / cols.length;
      for (let i = 0; i < cols.length; i++) {
        const cx = x + pad + i * cw + cw / 2;
        if (cols[i] === 'cloud') { c.fillStyle = 'rgba(240,243,248,0.9)'; c.beginPath(); c.roundRect(cx - 10, by - 6, 20, 9, 4.5); c.fill(); c.beginPath(); c.arc(cx - 2, by - 6, 6, 0, Math.PI * 2); c.fill(); }
        else if (cols[i] === 'rain') { c.fillStyle = 'rgba(215,222,234,0.9)'; c.beginPath(); c.roundRect(cx - 10, by - 6, 20, 9, 4.5); c.fill(); c.strokeStyle = '#9FD4F5'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(cx - 4, by + 4); c.lineTo(cx - 5, by + 8); c.moveTo(cx + 4, by + 4); c.lineTo(cx + 3, by + 8); c.stroke(); }
        else { c.fillStyle = accent; c.beginPath(); c.arc(cx, by - 1, 7, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,0.72)'; c.font = `500 9.5px ${FONT_UI}`; c.textAlign = 'center';
        c.fillText(labels[i], cx, by + 20);
      }
      c.textAlign = 'left';
    }
    return surface(c, x, y, w, h);
  }

  /** Full-bleed clear-sky weather scene for drawCardMorph (sunny / cloud / rain / night). */
  function drawWeatherScene(c, w, h, opts = {}) {
    const { cond = 'sunny', t = 0 } = opts;
    const pal = WEATHER_BG[cond] || WEATHER_BG.sunny;
    const fx = window.DesktopFX;
    if (fx) {
      fx.drawPixelSky(c, w, h, { colors: pal, bands: 36, y0: 0, y1: h, dither: true });
      if (cond === 'night') fx.drawPixelStars(c, t, { w, maxY: h * 0.6, count: Math.round(w / 22), yMin: 6 });
      if (cond === 'sunny') {
        fx.drawPixelSun(c, w * 0.74, h * 0.30, Math.min(w, h) * 0.11, { col: '#F6D27A', core: '#FFF6D8', t, rays: true, glow: true, soft: true });
        for (let i = 0; i < 4; i++) fx.drawPixelCloud(c, ((i * 0.29 + 0.08 + t * 0.012) % 1.3 - 0.15) * w, h * (0.24 + hash(i + 3) * 0.30), Math.min(w, h) / 430, '#FFFDF6', 0.88);
      } else if (cond === 'cloud') {
        for (let i = 0; i < 5; i++) fx.drawPixelCloud(c, ((i * 0.24 + 0.06 + t * 0.012) % 1.3 - 0.15) * w, h * (0.24 + hash(i + 5) * 0.32), Math.min(w, h) / 380, '#E9EDF3', 0.85);
      } else if (cond === 'rain') {
        for (let i = 0; i < 5; i++) fx.drawPixelCloud(c, ((i * 0.24 + 0.06 + t * 0.01) % 1.3 - 0.15) * w, h * (0.2 + hash(i + 7) * 0.26), Math.min(w, h) / 360, '#7F8EA6', 0.9);
        c.save(); c.strokeStyle = 'rgba(190,225,248,0.35)'; c.lineWidth = 2;
        for (let i = 0; i < 80; i++) {
          const rx = hash(i * 3.3 + 1) * w, sp = 0.6 + hash(i * 5.1 + 2) * 0.7;
          const ry = ((hash(i * 7.7 + 3) + t * sp * 0.5) % 1) * h;
          c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 5, ry + 16); c.stroke();
        }
        c.restore();
      }
      const hillCols = cond === 'night' ? ['#1A2540', '#141C30'] : cond === 'rain' ? ['#34445C', '#26324A'] : cond === 'cloud' ? ['#4F6A88', '#344C68'] : ['#4E7FA8', '#2F5A7E'];
      fx.drawPixelHills(c, w, h, {
        t, layers: [
          { baseY: h * 0.80, amp: h * 0.08, step: Math.max(8, Math.round(w / 110)), col: hillCols[0], seed: 4, drift: 0.3, freq: 0.008, rim: 'rgba(255,255,255,0.10)' },
          { baseY: h * 0.90, amp: h * 0.06, step: Math.max(8, Math.round(w / 90)), col: hillCols[1], seed: 8, drift: 0.5, freq: 0.011, rim: 'rgba(255,255,255,0.06)' },
        ],
      });
      if (!window.NO_DECOR) fx.drawLightPool(c, w * 0.74, h * 0.30, Math.min(w, h) * 0.5, '#FFE2A0', cond === 'sunny' ? 0.22 : 0.08);
    } else {
      c.fillStyle = pal[1]; c.fillRect(0, 0, w, h);
    }
  }

  /** Analog (+ digital) clock widget — 60 ticks, 12 numerals, thin hands, orange second hand. */
  function drawClockWidget(c, x, y, w, h, opts = {}) {
    const { hour = 23, minute = 42, second = 0, accent = '#E07A4F', digital = true, t = 0 } = opts;
    glassCard(c, x, y, w, h, 18);
    const r = Math.min(w, h) * (digital ? 0.30 : 0.38);
    const cx = x + w / 2, cy = digital ? y + h * 0.40 : y + h / 2;
    c.save();
    // dark charcoal dial
    const dg = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    dg.addColorStop(0, '#2C2B31'); dg.addColorStop(1, '#161519');
    c.fillStyle = dg; c.beginPath(); c.arc(cx, cy, r * 1.02, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1.2;
    c.beginPath(); c.arc(cx, cy, r * 1.02, 0, Math.PI * 2); c.stroke();
    // 60 fine ticks
    for (let i = 0; i < 60; i++) {
      const a = i * Math.PI / 30 - Math.PI / 2;
      const major = i % 5 === 0;
      c.strokeStyle = major ? 'rgba(240,234,222,0.86)' : 'rgba(240,234,222,0.30)';
      c.lineWidth = major ? Math.max(1.4, r * 0.035) : 1;
      const r0 = major ? r * 0.86 : r * 0.91;
      c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r * 0.955, cy + Math.sin(a) * r * 0.955); c.stroke();
    }
    // 12 numerals
    c.font = `500 ${Math.max(7, r * 0.22)}px ${FONT_UI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(240,234,222,0.92)';
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6 - Math.PI / 2;
      c.fillText(String(i), cx + Math.cos(a) * r * 0.70, cy + Math.sin(a) * r * 0.70 + 0.5);
    }
    const hAng = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAng = ((minute + second / 60) / 60) * Math.PI * 2 - Math.PI / 2;
    const sAng = (second / 60) * Math.PI * 2 - Math.PI / 2;
    c.lineCap = 'round';
    c.strokeStyle = '#F2ECE1'; c.lineWidth = Math.max(2.6, r * 0.10);
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(hAng) * r * 0.48, cy + Math.sin(hAng) * r * 0.48); c.stroke();
    c.lineWidth = Math.max(1.8, r * 0.062);
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(mAng) * r * 0.72, cy + Math.sin(mAng) * r * 0.72); c.stroke();
    // orange second hand with tail
    c.strokeStyle = accent; c.lineWidth = Math.max(1, r * 0.030);
    c.beginPath(); c.moveTo(cx - Math.cos(sAng) * r * 0.16, cy - Math.sin(sAng) * r * 0.16); c.lineTo(cx + Math.cos(sAng) * r * 0.82, cy + Math.sin(sAng) * r * 0.82); c.stroke();
    c.fillStyle = '#F2ECE1'; c.beginPath(); c.arc(cx, cy, Math.max(2, r * 0.065), 0, Math.PI * 2); c.fill();
    c.fillStyle = accent; c.beginPath(); c.arc(cx, cy, Math.max(1.2, r * 0.035), 0, Math.PI * 2); c.fill();
    c.restore();
    if (digital) {
      const pad = n => String(n).padStart(2, '0');
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `600 ${Math.round(Math.min(16, h * 0.14))}px ${FONT_MONO}`;
      c.fillStyle = 'rgba(240,234,222,0.92)';
      c.fillText(`${pad(hour)}:${pad(minute)}`, cx, y + h - 16);
    }
    return surface(c, x, y, w, h);
  }

  /** Photo / memory widget: real pixel landscape + thin translucent date caption bottom-left. */
  function drawPhotoWidget(c, x, y, w, h, opts = {}) {
    const { caption = '2026年3月', drawInner = null, t = 0, accent = '#F4C15E' } = opts;
    glassCard(c, x, y, w, h, 16);
    const pad = 8;
    const ix = x + pad, iy = y + pad, iw = w - pad * 2, ih = h - pad * 2 - (caption ? 22 : 0);
    c.save();
    c.beginPath(); c.roundRect(ix, iy, iw, ih, 9); c.clip();
    if (drawInner) drawInner(c, ix, iy, iw, ih, t);
    else if (window.DesktopFX) {
      c.save(); c.translate(ix, iy);
      window.DesktopFX.drawDesktopWallpaper(c, iw, ih, t, { theme: 'twilight_dusk', camX: t * 18, minimal: true });
      c.restore();
    }
    // bottom scrim for caption legibility
    if (caption) {
      const sc = c.createLinearGradient(0, iy + ih - 46, 0, iy + ih);
      sc.addColorStop(0, 'rgba(10,10,16,0)'); sc.addColorStop(1, 'rgba(10,10,16,0.62)');
      c.fillStyle = sc; c.fillRect(ix, iy + ih - 46, iw, 46);
    }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1; c.beginPath(); c.roundRect(ix + 0.5, iy + 0.5, iw - 1, ih - 1, 9); c.stroke();
    if (caption) {
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.font = `500 ${Math.max(10.5, Math.min(14, h * 0.07))}px ${FONT_UI}`; c.fillStyle = 'rgba(255,252,244,0.92)';
      c.fillText(caption, ix + 10, iy + ih - 16, iw - 24);
    }
    return surface(c, x, y, w, h);
  }

  // ---------- Window grid (multi-window montage) ----------
  /**
   * cols × rows tile grid of real mini macOS windows. `drawCell(c, i, cx, cy, cw, ch, t, progress)` draws the body.
   * opts: { x, y, w, h, gap=10, t=0, titles=[], accent, activeIdx=-1, pops=[], alpha=1, radius=8, titleH=20, cascadeProgress, cascadeOrder }
   */
  function drawWindowGrid(c, cols, rows, opts = {}, drawCell = null) {
    const { x = 40, y = 60, w = 1200, h = 560, gap = 10, t = 0, titles = [], accent = '#E8B25C', activeIdx = -1, pops = null, alpha = 1, radius = 9, titleH = 20, theme = 'dark' } = opts;
    const cw = (w - gap * (cols - 1)) / cols;
    const ch = (h - gap * (rows - 1)) / rows;
    const cells = [];
    const n = cols * rows;
    for (let i = 0; i < n; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const cx = x + col * (cw + gap), cy = y + row * (ch + gap);
      let pop = 1, alphaI = alpha, dx = 0, dy = 0;
      if (pops) { const pp = typeof pops === 'function' ? pops(i) : pops[i]; if (typeof pp === 'number') pop = pp; else if (pp) { pop = pp.s ?? pp.scale ?? 1; alphaI *= pp.a ?? pp.alpha ?? 1; dx = pp.dx || 0; dy = pp.dy || 0; } }
      const rank = opts.cascadeOrder?.indexOf(i) ?? i;
      const progress = opts.cascadeProgress == null ? 1 : clamp(opts.cascadeProgress * n - (rank < 0 ? i : rank));
      if (pop <= 0.01 || alphaI <= 0.01) { cells.push({ ...surface(c, cx + cw / 2 + dx, cy + ch / 2 + dy, 0, 0), x: cx, y: cy, w: cw, h: ch, progress, cx: cx + cw / 2, cy: cy + ch / 2, bodyY: cy + titleH, bodyH: ch - titleH, alpha: 0 }); continue; }
      c.save();
      c.globalAlpha *= alphaI;
      c.translate(cx + cw / 2 + dx, cy + ch / 2 + dy); c.scale(pop, pop); c.translate(-(cx + cw / 2), -(cy + ch / 2));
      const live = surface(c, cx, cy, cw, ch);
      const active = i === activeIdx;
      const box = drawWindow(c, cx, cy, cw, ch, { title: titles[i] || '', active, theme, radius, titleH, shadow: active }, (cc, bx, by, bw, bh) => {
        if (drawCell) drawCell(cc, i, bx, by, bw, bh, t, progress);
      });
      if (active) {
        c.strokeStyle = rgba(accent, 0.85); c.lineWidth = 1.6;
        c.beginPath(); c.roundRect(cx - 1, cy - 1, cw + 2, ch + 2, radius + 1); c.stroke();
      }
      c.restore();
      cells.push({ ...live, progress, cx: cx + cw / 2, cy: cy + ch / 2, bodyY: box.contentY, bodyH: box.contentH, alpha: alphaI });
    }
    return cells;
  }

  // ---------- Cursor ----------
  function drawCursor(c, x, y, s = 1, opts = {}) {
    c.save();
    c.translate(x, y); c.scale(s, s);
    if (opts.alpha != null) c.globalAlpha *= opts.alpha;
    c.fillStyle = opts.fill || '#ffffff'; c.strokeStyle = opts.stroke || '#0b0d16'; c.lineWidth = 1.5; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 20); c.lineTo(5.4, 15.4); c.lineTo(9, 23); c.lineTo(12.2, 21.4); c.lineTo(8.6, 14.2); c.lineTo(15.4, 13.6); c.closePath();
    c.fill(); c.stroke();
    c.restore();
  }

  // ---------- Widget showcase for `--character-sheet` (bottom band) ----------
  function drawWidgetSheet(ctx, W2, H2, layout = {}) {
    const y0 = layout.y ?? 470, hh = layout.h ?? 250;
    ctx.save();
    ctx.fillStyle = '#141418'; ctx.fillRect(0, y0, W2, hh);
    ctx.fillStyle = '#ECE5D8'; ctx.font = '800 16px "PingFang SC", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('OS Chrome v4 — frosted menu bar · 14-icon Dock · music / weather / clock / photo · charcoal terminal · window grid', 32, y0 + 28);
    const t = 1.25;
    const clock = clockState(23 * 60 + 42, t);
    drawMenuBar(ctx, { h: 24, time: clock.text24, app: 'workspace', battery: 0.72 });
    drawMusicWidget(ctx, 24, y0 + 40, 220, 124, { t, bpm: 120, progress: 0.34, label: '0:47 / 2:20' });
    drawWeatherWidget(ctx, 256, y0 + 40, 150, 124, { t, city: '南京', temp: '18°', hi: '18°', lo: '12°', cond: 'sunny' });
    drawClockWidget(ctx, 418, y0 + 40, 110, 124, { ...clock, t });
    drawPhotoWidget(ctx, 540, y0 + 40, 170, 124, { t, caption: '2026年3月' });
    drawTerminal(ctx, 724, y0 + 40, 240, 124, {
      title: 'workspace — zsh — 120×40', t, lineH: 18, fontSize: 10.5, pad: 7, statusBar: false,
      lines: [{ kind: 'cmd', at: 0.2, text: 'git status' }, { kind: 'tool', at: 0.7, text: 'Bash(git status)', busy: true }, { kind: 'toolsub', at: 0.85, text: '正在运行', busy: true }],
    });
    drawToast(ctx, 24, y0 + 176, 250, 54, { title: '渲染完成', body: 'out/final.mp4 · 12.0s', icon: 'terminal', accent: '#E8B25C', alpha: 1, t });
    drawDock(ctx, { scale: 0.58, y: y0 + 184, t, active: 2 });
    const cells = ['桌面', '波形', '终端', '夜航', '分镜', '导出'];
    drawWindowGrid(ctx, 3, 2, { x: 978, y: y0 + 40, w: 280, h: 196, gap: 8, titles: cells, t, activeIdx: 0, radius: 7, titleH: 16 }, (cc, i, bx, by, bw, bh) => {
      if (window.DesktopFX) {
        cc.save(); cc.translate(bx, by);
        const th = i === 3 ? 'midnight_glow' : i % 2 ? 'twilight_dusk' : 'dawn_peach';
        window.DesktopFX.drawDesktopWallpaper(cc, bw, bh, t + i, { theme: th, minimal: true });
        cc.restore();
      }
    });
    ctx.restore();
  }

  return {
    W, H, FONT_UI, FONT_MONO, FONT_DISPLAY, FONT_SERIF, clamp, lerp, ease, easeOut, seg, backOut, hash, rgba, mixCol,
    layoutDesktop, drawSpectrum, drawCardMorph, drawEnvelopeLetter, handoffPoint: window.DesktopFX.handoffPoint,
    clockState, playbackState,
    drawMenuBar, drawAppIcon, ICON_COLORS, drawDock,
    drawWindow, drawTerminal, drawModal, drawLetter, drawToast,
    drawMusicWidget, drawWeatherWidget, drawWeatherScene, drawClockWidget, drawPhotoWidget,
    drawWindowGrid, drawCursor, drawSpinner, glassCard, drawWidgetSheet,
    DOCK_ICON_KINDS, WEATHER_BG,
  };
})();
