/**
 * pixel_mascot.js — Restrained, hard-edged pixel-grid companion for desktop-os-mv.
 *
 * Art direction (v4): crisp integer-pixel sprite on a 14×11 grid.
 *   - wide rectangular body with 1-cell ear tabs at the top corners and 4 short pixel legs;
 *   - hard-edged vertical charcoal pixel eyes (deadpan by default) — NO blush, NO round cheeks,
 *     NO oversized cartoon eyes, NO candy rainbow palette;
 *   - lower-saturation, retro print palette: clay (default) / ochre / sage / slate / cobalt /
 *     ivory / obsidian, plus desaturated legacy aliases (orange, mint, sky, rose, gold, violet,
 *     ghost, noir) so older projects keep rendering calmly.
 *   - expressions: deadpan (alias normal), happy, focus, shocked, love, sleepy, star; blink flag.
 *   - accessories: none, antenna, cap, headphones, crown, party (all minimal pixel blocks).
 * (x, y) is the feet-centre ground point. All motion is a pure function of t.
 */
window.PixelMascot = (() => {
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = x => { x = clamp(x); const s = 1.75; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  const NO_CHAR = new URLSearchParams(location.search).has('nochar');
  const GW = 14, GH = 11;

  // Base silhouette (rows 0..10). 'B' = body, 'L' = legs, '.' = empty.
  // Ear tabs sit on cols 1..2 and 11..12 (rows 0..1); body spans cols 1..12 (rows 2..9);
  // four short 2-cell legs sit on row 10 at cols 1-2, 4-5, 8-9, 11-12.
  const BODY = [
    '.BB........BB.',
    '.BB........BB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.BBBBBBBBBBBB.',
    '.LL.LL..LL.LL.',
  ];

  // Face overlay: 5 rows × 12 cols drawn at body cols 1..12, rows 3..7.
  // E = eye pixel (charcoal), H = heart pixel, W = highlight pixel. No blush anywhere.
  const FACES = {
    deadpan: [
      '............',
      '...E....E...',
      '...E....E...',
      '............',
      '............',
    ],
    happy: [
      '............',
      '..E......E..',
      '.E.E....E.E.',
      '............',
      '............',
    ],
    focus: [
      '............',
      '..EE....EE..',
      '...E....E...',
      '............',
      '............',
    ],
    shocked: [
      '............',
      '...E....E...',
      '...E....E...',
      '.....EE.....',
      '............',
    ],
    love: [
      '............',
      '..H.H..H.H..',
      '..HHH..HHH..',
      '...H....H...',
      '............',
    ],
    sleepy: [
      '............',
      '............',
      '..EE....EE..',
      '............',
      '............',
    ],
    star: [
      '............',
      '...E....E...',
      '..EEE..EEE..',
      '...E....E...',
      '............',
    ],
  };
  const BLINK_FACE = [
    '............',
    '............',
    '..EE....EE..',
    '............',
    '............',
  ];
  const FACE_ALIAS = { normal: 'deadpan' };

  // Retro, lower-saturation print palette. `eye` is always a deep charcoal (or warm ivory on obsidian).
  const COLORWAYS = {
    clay:     { body: '#D97757', dark: '#B3583B', light: '#EE9B7B', accent: '#E8B25C', eye: '#241C19' },
    ochre:    { body: '#C9964A', dark: '#9C6F33', light: '#E4BB7B', accent: '#E8B25C', eye: '#221B14' },
    sage:     { body: '#8FA98F', dark: '#647F67', light: '#B7CDB5', accent: '#E0B56B', eye: '#1C211C' },
    slate:    { body: '#6F7F91', dark: '#4B5A6B', light: '#9DB0C2', accent: '#E2B56B', eye: '#161B22' },
    cobalt:   { body: '#5C7FA6', dark: '#3D5B7C', light: '#8FB0D2', accent: '#E7B96A', eye: '#131A24' },
    ivory:    { body: '#E9DFCC', dark: '#C4B69D', light: '#FBF6EA', accent: '#D9A25A', eye: '#2C2620' },
    obsidian: { body: '#3E3D46', dark: '#26252C', light: '#66656F', accent: '#D9A25A', eye: '#ECE6DA' },
    // Desaturated legacy aliases — old scene code keeps working without candy colors.
    orange:   { body: '#D97757', dark: '#B3583B', light: '#EE9B7B', accent: '#E8B25C', eye: '#241C19', alias: 'clay' },
    gold:     { body: '#C9964A', dark: '#9C6F33', light: '#E4BB7B', accent: '#E8B25C', eye: '#221B14', alias: 'ochre' },
    mint:     { body: '#8FA98F', dark: '#647F67', light: '#B7CDB5', accent: '#E0B56B', eye: '#1C211C', alias: 'sage' },
    sky:      { body: '#5C7FA6', dark: '#3D5B7C', light: '#8FB0D2', accent: '#E7B96A', eye: '#131A24', alias: 'cobalt' },
    rose:     { body: '#C48F86', dark: '#9A655D', light: '#E3B8AF', accent: '#E2B56B', eye: '#241B1B', alias: 'rose' },
    violet:   { body: '#8E86A8', dark: '#655E7E', light: '#BDB7D2', accent: '#E2B56B', eye: '#1D1A26', alias: 'violet' },
    ghost:    { body: '#E9DFCC', dark: '#C4B69D', light: '#FBF6EA', accent: '#D9A25A', eye: '#2C2620', alias: 'ivory' },
    noir:     { body: '#3E3D46', dark: '#26252C', light: '#66656F', accent: '#D9A25A', eye: '#ECE6DA', alias: 'obsidian' },
  };
  const EXPRESSIONS = ['deadpan', 'happy', 'focus', 'shocked', 'love', 'sleepy', 'star'];
  const HATS = ['none', 'antenna', 'cap', 'headphones', 'crown', 'party'];

  // Minimal pixel accessories: [col, row, colorKey], colorKey ∈ G(accent) L(light) D(dark) B(body) W(ivory) H(heart)
  const HAT_PIXELS = {
    antenna: [[6, -1, 'D'], [6, -2, 'D'], [6, -3, 'G']],
    cap: [[3, 0, 'D'], [4, 0, 'D'], [5, 0, 'D'], [6, 0, 'D'], [7, 0, 'D'], [8, 0, 'D'], [9, 0, 'D'], [10, 0, 'D'], [11, 0, 'D'], [12, 0, 'D'], [5, -1, 'D'], [6, -1, 'D'], [7, -1, 'D'], [8, -1, 'D'], [9, -1, 'D'], [10, -1, 'D']],
    headphones: [[0, 4, 'D'], [0, 5, 'D'], [0, 6, 'D'], [13, 4, 'D'], [13, 5, 'D'], [13, 6, 'D'], [3, 1, 'D'], [4, 1, 'D'], [5, 0, 'D'], [6, 0, 'D'], [7, 0, 'D'], [8, 0, 'D'], [9, 0, 'D'], [10, 1, 'D']],
    crown: [[4, 0, 'G'], [5, 0, 'G'], [6, 0, 'G'], [7, 0, 'G'], [8, 0, 'G'], [9, 0, 'G'], [4, -1, 'G'], [6, -1, 'L'], [9, -1, 'G']],
    party: [[5, -1, 'G'], [7, -1, 'G'], [6, -2, 'G'], [6, -3, 'L']],
  };

  function palFor(color) { return COLORWAYS[color] || COLORWAYS.clay; }
  function faceOf(emotion) { return FACES[FACE_ALIAS[emotion] || emotion] || FACES.deadpan; }
  function keyColor(key, pal) {
    switch (key) {
      case 'B': return pal.body;
      case 'D': return pal.dark;
      case 'L': return pal.light;
      case 'E': return pal.eye;
      case 'W': return pal.light;
      case 'H': return '#E07A5F';
      case 'G': return pal.accent;
      default: return null;
    }
  }

  /**
   * Draw the mascot. (x, y) = feet-centre ground point.
   * opts: { px=6, color='clay', emotion='deadpan', hat='none', flip, dy, sq, rot, alpha,
   *         t=0, bob=true, emote=null ('heart'|'music'|'!'), emoteAge=0, shadow=true, blink=false,
   *         pose='idle', outline=null, seed=0 }
   */
  // All offsets are in grid cells. Local y=0 is the contact plane.
  function computeTransform(x, y, opts = {}) {
    const { pose = 'idle', px = 6, t = 0, dy = 0, sq = 0, flip = false, rot = 0, bob = true, seed = 0 } = opts;
    const p = Math.max(2, Math.round(px)), lying = pose === 'lie';
    const sx = (flip ? -1 : 1) * (1 + sq * 0.5) * (lying ? 1.2 : 1);
    const sy = (1 - sq) * (lying ? 0.58 : pose === 'peek' ? 0.8 : 1);
    const angle = rot + (pose === 'lean' ? (flip ? -0.18 : 0.18) : 0);
    const X = Math.round(x), Y = Math.round(y + dy + (bob ? Math.sin(t * 3.2 + seed) * p * 0.35 : 0));
    const a = sx * Math.cos(angle), b = sx * Math.sin(angle), c = -sy * Math.sin(angle), d = sy * Math.cos(angle);
    const point = (u, v) => ({ x: X + p * (u * a + v * c), y: Y + p * (u * b + v * d), rot: angle });
    const stride = pose === 'march' ? Math.sin(t * 12 + seed) : 0;
    const hands = pose === 'reach' ? [[-8.5, -6.5], [8.5, -5.5]] : pose === 'hold' ? [[-8.5, -9.5], [8.5, -9.5]]
      : pose === 'peek' ? [[-7.5, -3], [7.5, -3]] : [[-8.5, -6 - stride * 1.4], [8.5, -6 + stride * 1.4]];
    const feet = [[-4, -Math.max(0, stride) * 1.6], [4, Math.min(0, stride) * 1.6]];
    const bounds = [point(-7, -11), point(7, -11), point(-7, 0), point(7, 0), ...hands.map(h => point(...h))];
    const xs = bounds.map(q => q.x), ys = bounds.map(q => q.y);
    const box = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
    return { matrix: [a, b, c, d, X, Y], point, p, hands, feet, box, stride };
  }

  function drawCrowd(c, positions, opts = {}) {
    const { t = 0, stagger = 0.045, bpm = 120, lift = 6, colors = ['clay', 'ochre', 'slate'], ...rest } = opts;
    return positions.map((q, i) => {
      const u = t - i * stagger;
      return draw(c, q.cx ?? q.x, q.topY ?? q.y, {
        pose: 'march', bob: false, color: colors[i % colors.length], ...rest, ...q.opts,
        t: u, dy: (q.opts?.dy ?? opts.dy ?? 0) - lift * Math.max(0, Math.sin(u * bpm * Math.PI / 30)),
      });
    });
  }

  function draw(c, x, y, opts = {}) {
    const {
      px = 6, color = 'clay', emotion = 'deadpan', hat = 'none',
      flip = false, dy = 0, sq = 0, rot = 0, alpha = 1, t = 0, bob = true,
      emote = null, emoteAge = 0, shadow = true, blink = false, seed = 0,
    } = opts;
    const pal = palFor(color);
    const tr = computeTransform(x, y, opts), p = tr.p, totalW = GW * p, totalH = GH * p;
    if (NO_CHAR || window.NO_CHARACTERS) return tr.box;
    const blinkNow = blink || emotion === 'blink';
    const face = blinkNow ? BLINK_FACE : faceOf(emotion);
    const hatPix = HAT_PIXELS[hat] || [];
    const pose = opts.pose || 'idle';

    c.save();
    c.globalAlpha *= alpha;
    if (shadow) {
      // Crisp stepped pixel shadow (no soft cartoon ellipse).
      const lift = Math.max(0, -dy);
      const sf = clamp(1 - lift / (p * 24), 0.4, 1);
      const sw = p * 5.4 * sf, sh = p * 1.1 * sf;
      c.fillStyle = 'rgba(8,7,12,0.30)';
      c.fillRect(Math.round(x - sw * 0.72), Math.round(y - sh * 0.5 + p * 0.35), Math.round(sw * 1.44), Math.round(sh));
      c.fillRect(Math.round(x - sw), Math.round(y - sh * 0.25 + p * 0.35), Math.round(sw * 2), Math.round(sh * 0.5));
      c.fillStyle = 'rgba(8,7,12,0.22)';
      c.fillRect(Math.round(x - sw * 0.45), Math.round(y + sh * 0.5 + p * 0.35), Math.round(sw * 0.9), Math.round(sh * 0.45));
    }
    c.transform(...tr.matrix);
    const ox = -totalW / 2, oy = -totalH;
    const cell = (col, row, colHex, w = p, h = p) => { c.fillStyle = colHex; c.fillRect(Math.round(ox + col * p), Math.round(oy + row * p), Math.round(w), Math.round(h)); };

    if (opts.outline) {
      c.fillStyle = opts.outline;
      const inset = Math.max(1, Math.round(p * 0.55));
      for (let row = 0; row < GH; row++) {
        const first = BODY[row].search(/[BL]/), last = BODY[row].split('').reverse().join('').search(/[BL]/);
        if (first < 0) continue;
        const x0 = ox + first * p - inset, x1 = ox + (GW - last) * p + inset;
        c.fillRect(Math.round(x0), Math.round(oy + row * p - inset), Math.round(x1 - x0), Math.round(p + inset * 2));
      }
    }

    // Pass 1: rectangular body + ear tabs (rows 0..9) and static legs (row 10).
    for (let r = 0; r < GH; r++) {
      if (r === 10 && (pose === 'march' || pose === 'peek')) continue;
      if (pose === 'lie' && r < 2) continue;
      const row = BODY[r];
      for (let col = 0; col < GW; col++) {
        const ch = row[col];
        if (ch === 'B') cell(col, r, pal.body);
        else if (ch === 'L') cell(col, r, pal.dark);
      }
    }
    // Hard-edge shading: top highlight lip + bottom shade row (kept as crisp pixel rows).
    c.fillStyle = pal.light;
    c.fillRect(Math.round(ox + 2 * p), Math.round(oy + 2 * p), Math.round(10 * p), Math.max(1, Math.round(p * 0.34)));
    c.fillStyle = pal.dark;
    c.fillRect(Math.round(ox + 1 * p), Math.round(oy + 9 * p), Math.round(12 * p), Math.max(1, Math.round(p * 0.5)));
    c.fillRect(Math.round(ox + 1 * p), Math.round(oy + 3 * p), Math.max(1, Math.round(p * 0.34)), Math.round(6 * p));

    // Dynamic legs for march (alternating short pixel legs) and peek (tucked).
    if (pose === 'march') {
      const s = tr.stride;
      const legs = [[-5, Math.max(0, s) * 1.5], [-2, Math.max(0, -s) * 1.5], [2, Math.max(0, s) * 1.5], [5, Math.max(0, -s) * 1.5]];
      c.fillStyle = pal.dark;
      for (const [u, v] of legs) c.fillRect(Math.round((u - 1) * p), Math.round((-1.3 - v) * p), Math.round(2 * p), Math.round(1.4 * p));
    } else if (pose === 'peek') {
      c.fillStyle = pal.dark;
      for (const u of [-3.5, 2.5]) c.fillRect(Math.round((u - 1) * p), Math.round(-0.7 * p), Math.round(2 * p), Math.round(0.8 * p));
    }

    // Pass 2: face overlay (rows 3..7, cols 1..12).
    for (let r = 0; r < 5; r++) {
      const row = face[r];
      for (let col = 0; col < 12; col++) {
        const ch = row[col];
        if (ch === '.' || !ch) continue;
        cell(col + 1, 3 + r, keyColor(ch, pal));
      }
    }

    // Pass 3: blocky pixel arms (never rounded strokes).
    if (['reach', 'hold', 'peek', 'march'].includes(pose)) {
      tr.hands.forEach(([u, v]) => {
        c.fillStyle = pal.dark;
        c.fillRect(Math.round((u - 1) * p), Math.round((v - 1) * p), Math.round(2 * p), Math.round(2 * p));
        c.fillStyle = pal.light;
        c.fillRect(Math.round((u - 1) * p), Math.round((v - 1) * p), Math.round(2 * p), Math.max(1, Math.round(p * 0.45)));
      });
    }

    // Pass 4: minimal accessories.
    for (const [col, row, key] of hatPix) cell(col, row, keyColor(key, pal));

    // Pass 5: pixel emote bubble over head (hard-edged blocks, muted colors).
    if (emote) {
      const ex = 0, ey = oy - p * 3.2 - Math.sin(emoteAge * 5) * p * 0.6;
      const ea = Math.min(1, emoteAge * 6);
      c.save(); c.globalAlpha *= ea;
      if (emote === 'heart') {
        c.fillStyle = '#E07A5F';
        c.fillRect(ex - p * 2, ey - p, p, p); c.fillRect(ex + p, ey - p, p, p);
        c.fillRect(ex - p * 3, ey, p * 2, p); c.fillRect(ex + p, ey, p * 2, p); c.fillRect(ex - p, ey, p * 3, p * 1.4);
        c.fillRect(ex - p, ey + p * 1.4, p * 3, p); c.fillRect(ex, ey + p * 2.4, p, p);
      } else if (emote === 'music') {
        c.fillStyle = '#E8B25C';
        c.fillRect(ex - p, ey - p * 3, p, p * 3.4); c.fillRect(ex - p, ey - p * 3, p * 2.2, p);
        c.fillRect(ex - p * 2.2, ey, p * 2, p * 1.4);
      } else {
        c.fillStyle = '#E8B25C';
        c.fillRect(ex - p * 0.5, ey - p * 3, p * 1.4, p * 2.6); c.fillRect(ex - p * 0.5, ey + p * 0.2, p * 1.4, p * 1.1);
      }
      c.restore();
    }
    c.restore();
    return tr.box;
  }

  // ---------- Physical acting helpers (pure functions of t) ----------
  function take(t, t0, amt = 1.0) {
    if (t < t0 - 0.10) return { sq: 0, dy: 0 };
    if (t < t0) return { sq: 0.12 * amt * ease(seg(t, t0 - 0.10, t0)), dy: 0 };
    const a = t - t0;
    return { sq: -0.22 * amt * Math.exp(-7 * a) * Math.cos(17 * a), dy: -14 * amt * Math.exp(-8 * a) * Math.max(0, Math.cos(10 * a)) };
  }

  /** Hop from t0 to t1 landing back on the ground (heightPx in px). Returns { dy, sq }. */
  function jump(t, t0, t1, heightPx = 60) {
    if (t < t0 - 0.14) return { dy: 0, sq: 0 };
    if (t < t0) return { dy: 0, sq: 0.22 * ease(seg(t, t0 - 0.14, t0)) };
    if (t < t1) {
      const k = (t - t0) / (t1 - t0);
      return { dy: -heightPx * 4 * k * (1 - k), sq: -0.18 * Math.abs(1 - 2 * k) };
    }
    const a = t - t1;
    return { dy: 0, sq: 0.24 * Math.exp(-9 * a) * Math.cos(22 * a) };
  }

  /** Anticipation → extend → overshoot → settle (with optional `miss` recoil). */
  function gesture(t, t0, t1, opts = {}) {
    const { anticipation = 0.16, extend = 0.28, overshoot = 0.14, settle = 0.32, miss = 0 } = opts;
    if (t < t0 - anticipation) return { amount: 0, rot: 0, dy: 0 };
    if (t < t0) {
      const k = ease(seg(t, t0 - anticipation, t0));
      return { amount: -0.22 * k, rot: -0.05 * k, dy: 4 * k };
    }
    if (t < t1) {
      const k = 1 - Math.pow(1 - seg(t, t0, Math.min(t1, t0 + Math.max(0.08, extend))), 3);
      const over = Math.sin(clamp((t - t0) / Math.max(0.08, extend)) * Math.PI) * overshoot;
      const amt = k + over;
      return { amount: amt, rot: 0.10 * amt, dy: -6 * amt };
    }
    const a = t - t1;
    const k = Math.exp(-a / Math.max(0.05, settle));
    const recoil = miss ? -miss * 0.45 * Math.sin(Math.min(Math.PI, a * 9)) * k : 0;
    const amt = (1 - miss * 0.6) * k * Math.cos(a * 12) + recoil;
    return { amount: amt, rot: 0.08 * amt, dy: 4 * recoil };
  }

  const actAfter = (cueT, lag = 0.25) => cueT + lag;

  const EMO_TAKE = { deadpan: 0.18, normal: 0.18, happy: 0.6, focus: 0.3, love: 0.7, shocked: 1.05, sleepy: 0.12, star: 0.9 };
  /** Acted expression timeline: keys = [[t0, 'happy'], [t1, 'love', { dy: 0 }], ...]. */
  function emotions(t, keys, opts = {}) {
    let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const [tc, name, over = {}] = keys[i];
    const age = t - tc;
    const tn = i + 1 < keys.length ? keys[i + 1][0] : Infinity;
    const tkS = opts.take ?? 1.0;
    const t1 = i > 0 ? take(t, tc, (EMO_TAKE[name] ?? 0.5) * tkS) : { sq: 0, dy: 0 };
    const nextName = i + 1 < keys.length ? keys[i + 1][1] : null;
    const t2 = nextName ? take(t, tn, (EMO_TAKE[nextName] ?? 0.5) * tkS) : { sq: 0, dy: 0 };
    const blink = (i === 0 || age > 0.22) && ((t * 0.9 + (opts.seed || 0) * 1.7) % 3.4) < 0.11 && ['deadpan', 'normal', 'happy', 'focus', 'shocked', 'star'].includes(name);
    return { emotion: name, sq: (over.sq || 0) + t1.sq + t2.sq, dy: (over.dy || 0) + t1.dy + t2.dy, blink, ...over };
  }

  /** World-space anchor query (canvas pixels) for prop/contact binding and QA. */
  function anchors(x, y, opts = {}) {
    const { point, feet, hands } = computeTransform(x, y, opts);
    return {
      head: point(0, -6.82), top: point(0, -11), center: point(0, -5.28),
      handL: point(...hands[0]), handR: point(...hands[1]), footL: point(...feet[0]), footR: point(...feet[1]), bottom: point(0, 0),
    };
  }

  // ---------- Model sheet for `--character-sheet` (top band: mascots) ----------
  function drawMascotSheet(ctx, W, H, layout = {}) {
    const y0 = layout.y ?? 0, hh = layout.h ?? 470;
    ctx.save();
    ctx.fillStyle = '#141418'; ctx.fillRect(0, y0, W, hh);
    ctx.fillStyle = '#ECE5D8';
    ctx.font = '800 20px "PingFang SC", "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('desktop-os-mv · Hard-edged Pixel Sprite — 7 retro colorways · 7 expressions · 5 accessories · deadpan eyes · no blush', 32, y0 + 32);

    const colors = ['clay', 'ochre', 'sage', 'slate', 'cobalt', 'ivory', 'obsidian'];
    colors.forEach((col, i) => {
      const cx = 96 + i * 165;
      draw(ctx, cx, y0 + 162, { px: 6, color: col, emotion: i % 2 ? 'happy' : 'deadpan', t: 0.4 + i * 0.3, seed: i, shadow: false });
      ctx.fillStyle = '#8E8878'; ctx.font = '600 13px "PingFang SC", Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(col, cx, y0 + 186);
    });

    const row2 = [
      { emotion: 'deadpan', hat: 'none' }, { emotion: 'happy', hat: 'none' }, { emotion: 'focus', hat: 'none' },
      { emotion: 'shocked', hat: 'none' }, { emotion: 'love', hat: 'none' },
      { emotion: 'sleepy', hat: 'none' }, { emotion: 'star', hat: 'none' },
      { emotion: 'deadpan', hat: 'antenna', emote: 'music' },
    ];
    row2.forEach((o, i) => {
      const cx = 84 + i * 158;
      draw(ctx, cx, y0 + 394, { px: 6, color: colors[i % colors.length], emotion: o.emotion, hat: o.hat, emote: o.emote || null, emoteAge: 1.0, t: 0.6 + i * 0.25, seed: i * 3, shadow: false });
      ctx.fillStyle = '#8E8878'; ctx.font = '600 13px "PingFang SC", Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`${o.emotion}${o.hat !== 'none' ? ' · ' + o.hat : ''}`, cx, y0 + 418);
    });
    ctx.restore();
  }

  return {
    computeTransform, drawCrowd, draw, drawMascot: draw, emotions, jump, gesture, actAfter, take, anchors, drawMascotSheet,
    COLORWAYS, EXPRESSIONS, HATS, GW, GH,
  };
})();
