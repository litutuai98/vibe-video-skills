// core.js: constants, helpers, paper, paint wrapper, compositing and render hooks.
// Length and rhythm come from PROJECT in config.js.
const W = 1920, H = 1080;
const BPM = PROJECT.bpm, BEAT = 60 / BPM, OFF = PROJECT.offset || 0, BOIL = 12, DUR = PROJECT.duration;
const TAU = Math.PI * 2;
const PAL = {
  paper: '#F3EBDC', ink: '#2B2233', clay: '#D97757', clayDk: '#A84D33', clayLt: '#F2A283',
  night: '#1F2550', indigo: '#2F3C7A', rose: '#E27A92', ochre: '#E8AA38', sap: '#6E9F58',
  teal: '#3A9C98', violet: '#7B5CA8', cream: '#FFF5E2', sky: '#8EC3E6'
};

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
const backOut = x => { x = clamp(x); const s = 1.9; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const bpOf = t => (t - OFF) / BEAT;
// Seeded by the boil frame, so linework "boils" at BOIL fps like hand-drawn animation.
const jit = a => (random() * 2 - 1) * a;
// Each boil drawing holds for several frames, so whatever isn't moving must draw the same until the next one. But a moving
// thing uses a different amount of randomness each frame, which shifts the stream for everything drawn after it and makes
// that re-boil every frame (jitter). boilSeed(key) restarts the stream from the boil frame and a key (any string or
// number) that's the same every frame: call it before each separate element. clawd() does this for itself and its parts.
const _URL_PARAMS = new URLSearchParams(location.search);
window.NO_DECOR = _URL_PARAMS.has('nodecor');
window.FREEZE_BOIL = window.NO_DECOR || _URL_PARAMS.has('noboil');
let BOILN = 0, CLAWD_N = 0;
const boilSeed = key => { let h = 2166136261; for (const c of key + '|' + BOILN) h = Math.imul(h ^ c.charCodeAt(0), 16777619); randomSeed(h >>> 0); };

// ---------- timing helpers (everything is a pure function of t; no state survives between frames) ----------
const seg = (t, a, b) => clamp((t - a) / (b - a));                 // 0..1 progress of t through [a, b]
const frac = x => x - Math.floor(x);
const beatN = t => Math.floor(bpOf(t));                            // integer beat index
const pulse = (t, k = 6) => Math.exp(-frac(bpOf(t)) * k);          // 1 exactly on each beat, decays after
const pulse2 = (t, k = 6) => Math.exp(-frac(bpOf(t) * 2) * k);     // same on eighth notes
const wob = (t, f = 1, ph = 0) => Math.sin((t * f + ph) * TAU);
const easeIn = x => Math.pow(clamp(x), 3);
const elasticOut = x => { x = clamp(x); return x === 0 || x === 1 ? x : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (TAU / 3)) + 1; };
// keyframes: kf(t, [[t0, v0], [t1, v1], ...], easeFn). Values may be numbers or arrays of numbers.
function kf(t, keys, e = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) {
      const [a, va] = keys[i - 1], [b, vb] = keys[i], k = e((t - a) / (b - a));
      return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], k)) : lerp(va, vb, k);
    }
  }
  return keys[keys.length - 1][1];
}
// hex color mix
function mixCol(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), c = i => Math.round(lerp((pa >> i) & 255, (pb >> i) & 255, clamp(k)));
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}
// small deterministic camera shake, changes at 24 fps
const shakeXY = (t, amt) => {
  if (window.NO_DECOR) return [0, 0];
  const f = Math.floor(t * 24);
  return [(hash(f * 1.7) - .5) * 2 * amt, (hash(f * 2.3 + 9) - .5) * 2 * amt];
};

// ---------- universal time, acting & continuity helpers ----------
function envelope(t, t0, opts = {}) {
  const { attack = 0.2, hold = 0, decay = 0.8, power = 2 } = opts;
  const age = t - t0;
  if (age < 0) return 0;
  if (attack > 0 && age < attack) return Math.pow(clamp(age / attack), 1 / Math.max(0.25, power));
  if (age < attack + hold) return 1;
  const d = age - attack - hold;
  if (decay <= 0) return 0;
  return Math.pow(clamp(1 - d / decay), power);
}
function sampleTrajectory(P, opts = {}) {
  const n = opts.n || 64;
  const C = P.length >= 3 ? through(P, Math.max(2, Math.ceil(n / Math.max(1, P.length - 1)))) : P.slice();
  const lens = [0];
  for (let i = 1; i < C.length; i++) lens.push(lens[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const total = lens[lens.length - 1] || 1;
  const at = (k) => {
    const target = clamp(k) * total;
    let i = 1;
    while (i < lens.length - 1 && lens[i] < target) i++;
    const segLen = Math.max(1e-5, lens[i] - lens[i - 1]);
    const f = clamp((target - lens[i - 1]) / segLen);
    const a = C[i - 1], b = C[i];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const dur = opts.dur || 1;
    return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f), tx: dx / d, ty: dy / d, angle: Math.atan2(dy, dx), speed: total / Math.max(1e-3, dur) };
  };
  return { pts: C, totalLen: total, at, tangent: (k) => { const s = at(k); return [s.tx, s.ty]; }, speed: (k) => at(k).speed };
}
function handoff(state, dt, opts = {}) {
  const { gravity = 0, drag = 0 } = opts;
  const t = Math.max(0, dt);
  const decay = drag > 0 ? Math.exp(-drag * t) : 1;
  const vx = (state.vx || 0) * decay;
  const vy = (state.vy || 0) * decay + gravity * t;
  const x = (state.x || 0) + (state.vx || 0) * (drag > 0 ? (1 - decay) / drag : t);
  const y = (state.y || 0) + (state.vy || 0) * (drag > 0 ? (1 - decay) / drag : t) + 0.5 * gravity * t * t;
  const rot = (state.rot || 0) + (state.av || 0) * t;
  return { x, y, vx, vy, rot, av: state.av || 0 };
}
function gesture(t, t0, t1, opts = {}) {
  const { anticipation = 0.16, extend = 0.28, overshoot = 0.14, settle = 0.32, miss = 0 } = opts;
  if (t < t0 - anticipation) return { amount: 0, rot: 0, dy: 0 };
  if (t < t0) {
    const k = ease(seg(t, t0 - anticipation, t0));
    return { amount: -0.22 * k, rot: -0.06 * k, dy: 0.12 * k };
  }
  if (t < t1) {
    const k = easeOut(seg(t, t0, Math.min(t1, t0 + Math.max(0.08, extend))));
    const over = Math.sin(clamp((t - t0) / Math.max(0.08, extend)) * Math.PI) * overshoot;
    const amt = k + over;
    return { amount: amt, rot: 0.12 * amt, dy: -0.15 * amt };
  }
  const a = t - t1;
  const k = Math.exp(-a / Math.max(0.05, settle));
  const recoil = miss ? -miss * 0.45 * Math.sin(Math.min(Math.PI, a * 9)) * k : 0;
  const amt = (1 - miss * 0.6) * k * Math.cos(a * 12) + recoil;
  return { amount: amt, rot: 0.10 * amt, dy: 0.08 * recoil };
}
const actAfter = (cueT, lag = 0.25) => cueT + lag;

// ---------- motion principles, as pure functions of t ----------
// Damped spring kicked at t0: 0 before, then a wobble that dies away. Use it for secondary motion and settles: a body
// after landing, a hat that jiggles, a stack that sways, a tail that drags. k = damping, w = wobble speed (rad/s).
const spring = (t, t0, k = 6, w = 18) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
const ring = (t, evs, k = 6, w = 18) => evs.reduce((s, e) => s + spring(t, e, k, w), 0);    // one kick per event time
// Hold each drawing for two frames (12 drawings a second), like hand-drawn animation "on twos". Wrap a shot's t in it.
const onTwos = t => Math.floor(t * 12 + 1e-6) / 12;
// Point on a thrown or jumping arc from p0 to p1, peaking h px above the straight line; k = 0..1 along the flight.
const arcPt = (p0, p1, h, k) => [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k) - h * 4 * k * (1 - k)];
// A hop that takes off at t0 and lands at t1, h body units high: crouch (anticipation), stretch on takeoff,
// round at the top, squash on landing and spring back. Returns { dy, sq } to spread into clawd().
function jump(t, t0, t1, h = 3) {
  if (t < t0 - .12) return { dy: 0, sq: 0 };
  if (t < t0) return { dy: 0, sq: .18 * ease(seg(t, t0 - .12, t0)) };
  if (t < t1) { const k = (t - t0) / (t1 - t0); return { dy: -h * 4 * k * (1 - k), sq: -.16 * Math.abs(1 - 2 * k) }; }
  const a = t - t1; return { dy: 0, sq: .22 * Math.exp(-8 * a) * Math.cos(20 * a) };
}
// A surprise "take" peaking at t0: a quick squash, then a big stretch up that springs back. amt scales it.
function take(t, t0, amt = 1) {
  if (t < t0 - .1) return { sq: 0, dy: 0 };
  if (t < t0) return { sq: .12 * amt * ease(seg(t, t0 - .1, t0)), dy: 0 };
  const a = t - t0; return { sq: -.26 * amt * Math.exp(-6 * a) * Math.cos(16 * a), dy: -1.2 * amt * Math.exp(-7 * a) * Math.max(0, Math.cos(9 * a)) };
}
// Walk from x0 to x1 (px) between t0 and t1, for a character of unit u: eases in and out, faces the way it's
// going in 3/4 view, and faces front when it stops. Returns { x, walk, view, flip, dy } for clawd().
function stroll(t, t0, t1, x0, x1, u) {
  const x = lerp(x0, x1, ease(seg(t, t0, t1))), d = Math.abs(x - x0) / (4 * u), moving = t > t0 && t < t1;
  return { x, walk: d, view: moving ? 'q' : 'front', flip: x1 < x0, dy: moving ? -Math.abs(Math.sin(d * Math.PI)) * .5 : 0 };
}

// ---------- camera ----------
// camBegin(cx, cy, zoom, rot): world point (cx, cy) lands at screen centre. Letters queued while a camera is
// active are placed through it automatically (pass {screen:true} to opt out). One level only: always pair with camEnd().
// LAST_CAM stays set after camEnd(), until the next frame: renderSheet's crops that follow a world point use it.
let CAM = null, LAST_CAM = null;
function camBegin(cx = W / 2, cy = H / 2, zoom = 1, rot = 0) { artPush(); artTranslate(W / 2, H / 2); artRotate(rot); artScale(zoom); artTranslate(-cx, -cy); CAM = LAST_CAM = { cx, cy, zoom, rot }; }
function camEnd() { artPop(); CAM = null; }
function toScreen(x, y, cam = CAM) {
  if (!cam) return [x, y];
  const c = Math.cos(cam.rot), s = Math.sin(cam.rot), dx = (x - cam.cx) * cam.zoom, dy = (y - cam.cy) * cam.zoom;
  return [W / 2 + dx * c - dy * s, H / 2 + dx * s + dy * c];
}

// ---------- full-frame effects (call outside a camera, in screen space) ----------
function flash(k, col = '#FFFDF6') { if (!window.NO_DECOR && k > .01) paint(rectPts(-60, -60, W + 120, H + 120), { wash: col, washOp: 255 * clamp(k), ink: null }); }
// Light: glow(x, y, r, col, a) ADDS a soft halo of light for anything that shines (stars, lamps, fireflies, magic).
// p5.brush mixes every colour like pigment, so yellow painted over blue turns green and light can't be painted; this
// is the one non-paint mark in the kit. It lands on what's painted so far, under anything painted after it, follows
// the camera, and boils a little. Keep a = 1 on dark grounds; on light grounds it barely shows (as light would).
function glow(x, y, r, col = '#FFC766', a = 1) {
  if(Pigment.ctx)return Pigment.light(x,y,r,col,a);
  if (window.NO_DECOR || a <= 0 || r < 1) return;
  flushBrush();
  const c = color(col), rr = r * (1 + jit(.03));
  artPush(); blendMode(ADD); tint(red(c), green(c), blue(c), 150 * clamp(a)); image(glowTex, x - rr, y - rr, 2 * rr, 2 * rr); noTint(); blendMode(BLEND); artPop();
}
function makeGlowTex() {
  const g = createGraphics(256, 256); g.pixelDensity(1); const c = g.drawingContext, gr = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 1], [.18, .8], [.45, .32], [.75, .08], [1, 0]].forEach(([s, a]) => gr.addColorStop(s, `rgba(255,255,255,${a})`));
  c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  return g;
}
// Paint everything OUTSIDE a star-shaped hole (irises, mouth-shaped reveals, keyholes).
function irisShape(pts, col = PAL.ink, far = 4000) {
  const n = pts.length; let cx = 0, cy = 0; for (const p of pts) { cx += p[0]; cy += p[1]; } cx /= n; cy /= n;
  const out = p => { const dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy) || 1; return [cx + dx / d * far, cy + dy / d * far]; };
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], ex = (b[0] - a[0]) * .06, ey = (b[1] - a[1]) * .06;
    const a2 = [a[0] - ex, a[1] - ey], b2 = [b[0] + ex, b[1] + ey];
    paint([a2, b2, out(b2), out(a2)], { wash: col, washOp: 255, ink: null });
  }
}
function iris(cx, cy, r, col = PAL.ink) { if (r < 4) paint(rectPts(-60, -60, W + 120, H + 120), { wash: col, ink: null }); else irisShape(ellPts(cx, cy, r, r, 40), col); }

let T = 0, paperG = null, grainC = null, letG = null, glowTex = null, outC = null, outX = null;
let LETTERS = [];

// ---------- geometry ----------
function rectPts(x, y, w, h, j = 0) {
  return [[x + jit(j), y + jit(j)], [x + w / 2 + jit(j), y + jit(j) * .5], [x + w + jit(j), y + jit(j)],
          [x + w + jit(j) * .5, y + h / 2], [x + w + jit(j), y + h + jit(j)], [x + w / 2 + jit(j), y + h + jit(j) * .5],
          [x + jit(j), y + h + jit(j)], [x + jit(j) * .5, y + h / 2]];
}
function ellPts(cx, cy, rx, ry, n = 28, j = 0, rot = 0) {
  const p = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; p.push([cx + Math.cos(a) * rx + jit(j), cy + Math.sin(a) * ry + jit(j)]); } return p;
}
function rrPts(x, y, w, h, r, j = 0) {
  const p = [], seg = 5, corner = (cx, cy, a0) => { for (let i = 0; i <= seg; i++) { const a = a0 + i / seg * Math.PI / 2; p.push([cx + Math.cos(a) * r + jit(j), cy + Math.sin(a) * r + jit(j)]); } };
  corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
  return p;
}
function starPts(cx, cy, r, inner = .38, n = 4, rot = -Math.PI / 2) {
  const p = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * inner : r; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } return p;
}
// Smooth curve through the points (Catmull-Rom), n samples per span.
function through(P, n = 6) {
  if (P.length < 3) return P.slice();
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
}
// Tapered ribbon around a path (w0 wide at the start, w1 at the end), as one closed outline for paint().
// Tails, tentacles, noodly arms, painted glyphs: one shape with one outline, so nothing looks glued on.
function ribbon(P, w0, w1 = w0) {
  const C = through(P), n = C.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / Math.max(1, n - 1)) / 2;
    L.push([C[i][0] - dy / d * w, C[i][1] + dx / d * w]); R.push([C[i][0] + dy / d * w, C[i][1] - dx / d * w]);
  }
  return L.concat(R.reverse());
}

// ---------- paint wrapper ----------
// One call = one painted shape: optional flat wash, optional watercolor fill, optional hatch, optional ink outline.
// p5.brush 2.2.3 loses strokes drawn far from the origin under a zoomed camera (from zoom ~2, an outline or a line
// leaves only a dot at its first vertex), so every shape and line is drawn around its own centre.
function centred(pts, draw) {
  if (!pts.length) return;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  artPush(); artTranslate(cx, cy); draw(pts.map(([x, y]) => [x - cx, y - cy])); artPop();
}
function paint(pts, o = {}) { if(Pigment.ctx)return Pigment.fill(pts,o); centred(pts, (P) => paintAt(P, o)); }
function paintAt(pts, o) {
  if (o.wash || o.fill || o.hatch) {
    if (o.wash) brush.wash(o.wash, o.washOp ?? 255); else brush.noWash();
    if (o.fill) { brush.fill(o.fill, o.fillOp ?? 170); brush.fillBleed(o.bleed ?? .1); brush.fillTexture(o.tex ?? .4, o.border ?? .35); } else brush.noFill();
    if (o.hatch) { brush.hatch(o.hatch.d, o.hatch.a, o.hatch.o || { rand: .15 }); brush.hatchStyle(o.hatch.b || 'HB', o.hatch.c || PAL.ink, o.hatch.w || 1); } else brush.noHatch();
    brush.noStroke();
    if (o.curv) { brush.beginShape(o.curv); for (const p of pts) brush.vertex(p[0], p[1]); brush.endShape(true); }
    else brush.polygon(pts);
  }
  // the outline is one continuous tapered stroke, not a stroke per side
  if (o.ink !== null) {
    brush.noWash(); brush.noFill(); brush.noHatch(); brush.set(o.br || 'ink', o.ink || PAL.ink, o.sw ?? 1);
    brush.beginShape(o.curv || 0); for (const p of pts) brush.vertex(p[0], p[1]); brush.endShape(true);
  }
}
function inkLine(pts, sw = 1, col = PAL.ink, br = 'ink', curv = .5) {
  if(Pigment.ctx)return Pigment.outline(curv&&pts.length>2?through(pts,4):pts,sw,col,false,br);
  centred(pts, (P) => { brush.noFill(); brush.noWash(); brush.noHatch(); brush.set(br, col, sw); brush.spline(P, curv); });
}

// ---------- lettering (drawn on the 2D compositor, under the paper grain) ----------
// Use sparingly: see "No text" in ANIMATION_GUIDE.md. Clawd's emotes are painted and never need these.
function letter(txt, x, y, size, color, o = {}) {
  if (CAM && !o.screen) { [x, y] = toScreen(x, y); size *= CAM.zoom; o = { ...o, rot: (o.rot || 0) + CAM.rot }; if (o.font) o.font = o.font.replace(/(\d+(\.\d+)?)px/, (m, v) => (v * CAM.zoom) + 'px'); }
  LETTERS.push({ txt, x, y, size, color, ...o });
}
// Comic sound effect: pops in at age 0, wobbles, fades by `life` seconds.
function sfx(txt, x, y, size, color, age, o = {}) {
  const life = o.life ?? 1.2; if (age < 0 || age > life) return;
  letter(txt, x, y, size, color, { pop: age * 5, rot: (o.rot ?? -.08) + Math.sin(age * 20) * .03 * (1 - age / life), alpha: 1 - seg(age, life - .25, life), ...o });
}
function drawLetters(c) {
  for (const L of LETTERS) {
    const k = L.pop != null ? backOut(L.pop) : 1; if (k <= .01) continue;
    c.save(); c.translate(L.x, L.y); c.rotate(L.rot || 0); c.scale(k, k); c.globalAlpha = L.alpha ?? 1;
    c.font = L.font || `${L.size}px "Permanent Marker", "Comic Sans MS", cursive`;
    c.textAlign = L.align || 'center'; c.textBaseline = 'middle';
    if (L.stroke) { c.lineJoin = 'round'; c.lineWidth = L.size * .12; c.strokeStyle = L.stroke; c.strokeText(L.txt, 0, 0); }
    if (L.ink !== false) { c.fillStyle = PAL.ink; c.fillText(L.txt, L.size * .045, L.size * .055); }
    c.fillStyle = L.color; c.fillText(L.txt, 0, 0);
    c.restore();
  }
}

// p5.brush defers washes and strokes into a mask layer; a (tiny, off-screen) watercolor fill forces it to composite
// now, so everything painted before this call really lands under whatever p5 draws next (letters, glow).
function flushBrush() {
  artPush(); resetMatrix(); artTranslate(-W / 2, -H / 2);
  brush.noStroke(); brush.noHatch(); brush.noWash(); brush.fill('#000000', 1); brush.fillBleed(0); brush.fillTexture(0, 0);
  brush.polygon([[-50, -50], [-40, -50], [-40, -40]]); brush.noFill(); artPop();
}
// Paint the queued lettering into the scene itself, so later layers (wipes) cover it. drawWorld calls this after each
// frame; call it yourself before a wipe or iris if the shot has lettering, or the letters will sit on top of it.
function flushLetters() {
  if (!LETTERS.length) return;
  letG.clear(); drawLetters(letG.drawingContext); LETTERS = [];
  flushBrush();
  // Letters are already in screen space, so composite them with the base transform even inside camBegin().
  artPush(); resetMatrix(); artTranslate(-W / 2, -H / 2); image(letG, 0, 0); artPop();
}

// ---------- paper ----------
function lcg(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function makePaper() {
  const g = createGraphics(W, H); g.pixelDensity(1); const c = g.drawingContext, rnd = lcg(11);
  c.fillStyle = PAL.paper; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = rnd() * W, y = rnd() * H, r = 120 + rnd() * 380, gr = c.createRadialGradient(x, y, 0, x, y, r), a = .045 * rnd(); gr.addColorStop(0, `rgba(160,125,80,${a})`); gr.addColorStop(1, 'rgba(160,125,80,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  c.lineWidth = 1;
  for (let i = 0; i < 1400; i++) { const x = rnd() * W, y = rnd() * H, l = 6 + rnd() * 26, a = rnd() * TAU; c.strokeStyle = `rgba(110,88,60,${.035 + rnd() * .06})`; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  return g;
}
// Static grain + vignette, multiplied over the painted frame so pigment sits "in" the paper.
function makeGrain() {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), rnd = lcg(5);
  const id = c.createImageData(W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const v = 255 - (rnd() < .55 ? rnd() * rnd() * 34 : 0); d[i] = v; d[i + 1] = v - 1; d[i + 2] = v - 3; d[i + 3] = 255; }
  c.putImageData(id, 0, 0);
  const g = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,95,70,.35)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  return cv;
}

// ---------- custom brushes ----------
function defineBrushes() {
  brush.add('ink', { type: 'default', weight: 5, scatter: .25, sharpness: .8, grain: 40, opacity: 235, spacing: .2, pressure: [1.15, .75], rotate: 'natural', noise: .15 });
  brush.add('inkfine', { type: 'default', weight: 2.6, scatter: .15, sharpness: .85, grain: 40, opacity: 230, spacing: .2, pressure: [1.1, .8], rotate: 'natural', noise: .1 });
  brush.add('dry', { type: 'default', weight: 14, scatter: 3, sharpness: .3, grain: 6, opacity: 90, spacing: .6, pressure: [1, .6], rotate: 'natural', noise: .4 });
}

// ---------- frame ----------
async function setup() {
  createCanvas(W, H, WEBGL); pixelDensity(1); noLoop();
  brush.scaleBrushes(5); defineBrushes();
  paperG = makePaper(); grainC = makeGrain(); glowTex = makeGlowTex(); letG = createGraphics(W, H); letG.pixelDensity(1);
  outC = document.getElementById('out'); outX = outC.getContext('2d');
  await Promise.race([
    Promise.allSettled([document.fonts.load('100px "Permanent Marker"'), document.fonts.load('800 50px "Shantell Sans"'), ...(window.EXTRA_FONTS || []).map(([f, txt]) => document.fonts.load(f, txt))]),
    new Promise(r => setTimeout(r, 1800)),
  ]);
  Pigment.init();
  window.ready = true;
  window.__STUDIO_READY__ = true;
  if (!location.search.includes('render')) devUI();
}
function draw() {
  if (!window.ready || Pigment.ctx) return;
  LETTERS = []; CAM = LAST_CAM = null;
  if (window.SubtitleBus) window.SubtitleBus.reset();
  artPush(); artTranslate(-W / 2, -H / 2);
  BOILN = window.FREEZE_BOIL ? 0 : Math.floor(T * BOIL); CLAWD_N = 0; boilSeed('frame'); noiseSeed(77);
  image(paperG, 0, 0);
  drawWorld(T);
  artPop();
}
function composite(t) {
  const c = outX;
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.drawImage(drawingContext.canvas, 0, 0, W, H);
  drawLetters(c);
  c.globalCompositeOperation = 'multiply'; c.drawImage(grainC, 0, 0);
  c.globalCompositeOperation = 'source-over';
  if (window.overlayHook) window.overlayHook(c, t);   // optional crisp 2D overlay on top of the grain
}
function applySilhouetteCanvas(srcCanvas, thresh = 0.42) {
  const c = document.createElement('canvas'); c.width = srcCanvas.width; c.height = srcCanvas.height;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(srcCanvas, 0, 0);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
    const v = l > thresh ? 255 : 0;
    d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return c;
}
function drawSubBoxesOverlay(ctx, dx, dy, sx, sy) {
  if (!window.SubtitleBus) return;
  const boxes = window.SubtitleBus.getBoxes();
  ctx.save();
  for (const b of boxes) {
    const col = b.kind === 'bottom' ? '#38BDF8' : (b.kind === 'world' ? '#34D399' : '#FB7185');
    ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.strokeRect(dx + b.x * sx, dy + b.y * sy, b.w * sx, b.h * sy);
    ctx.fillStyle = col; ctx.font = 'bold 11px sans-serif';
    ctx.fillText(b.kind || 'text', dx + b.x * sx + 3, Math.max(dy + 12, dy + b.y * sy - 3));
  }
  ctx.restore();
}
window.renderAt = async (t, type = 'image/png', q = .92) => { if(Pigment.ctx) Pigment.drawAt(t);else { T = t; await redraw(); composite(t); } return outC.toDataURL(type, q); };
window.__metricsState = { prevLuma: null };
window.resetMetrics = () => { window.__metricsState.prevLuma = null; };
window.frameStats = async (t) => {
  if(Pigment.ctx) Pigment.drawAt(t);else { T = t; await redraw(); composite(t); }
  const sc = document.createElement('canvas'); sc.width = 640; sc.height = 360;
  const c = sc.getContext('2d', { willReadFrequently: true });
  c.drawImage(outC, 0, 0, 640, 360);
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
// Contact sheet of several times, supporting crop, world-follow at, silhouette, subBoxes & 360px feedCard.
window.renderSheet = async (times, cols = 3, w = 640, crop = null, at = null, opts = {}) => {
  if (at) at = at.map((v) => typeof v === 'string' ? (0, eval)(v) : v);
  const { silhouette = false, silThresh = 0.42, subBoxes = false, feedCard = false } = opts || {};
  const [, , cw, ch] = at || crop || [0, 0, W, H];
  const vidH = Math.round(w * ch / cw);
  const cellH = feedCard ? Math.round(w * (16 / 9)) : vidH;
  const rows = Math.ceil(times.length / cols), sc = document.createElement('canvas');
  sc.width = cols * w; sc.height = rows * cellH; const c = sc.getContext('2d'), ms = [];
  if (feedCard) { c.fillStyle = '#0E0F12'; c.fillRect(0, 0, sc.width, sc.height); }
  for (let i = 0; i < times.length; i++) {
    const t0 = performance.now(); if(Pigment.ctx) Pigment.drawAt(times[i]);else { T = times[i]; await redraw(); composite(times[i]); } ms.push(Math.round(performance.now() - t0));
    const x = (i % cols) * w, y = Math.floor(i / cols) * cellH;
    const [cx, cy] = at ? toScreen(at[0], at[1], LAST_CAM).map((v, j) => v - (j ? ch : cw) / 2) : crop || [0, 0];
    const src = silhouette ? applySilhouetteCanvas(outC, silThresh) : outC;
    if (feedCard) {
      c.fillStyle = '#14161C'; c.fillRect(x + 4, y + 4, w - 8, cellH - 8);
      const vy = y + Math.round((cellH - vidH) * 0.36);
      c.drawImage(src, cx, cy, cw, ch, x, vy, w, vidH);
      if (subBoxes) drawSubBoxesOverlay(c, x, vy, w / W, vidH / H);
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(x + 14, vy + vidH + 22, w * 0.52, 10); c.fillRect(x + 14, vy + vidH + 40, w * 0.78, 8);
      c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(x + 6, y + 6, 86, 22); c.fillStyle = '#fff'; c.font = '13px sans-serif'; c.fillText(times[i].toFixed(2) + 's', x + 12, y + 21);
    } else {
      c.drawImage(src, cx, cy, cw, ch, x, y, w, vidH);
      if (subBoxes) drawSubBoxesOverlay(c, x, y, w / W, vidH / H);
      c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(x, y, 84, 24); c.fillStyle = '#fff'; c.font = '15px sans-serif'; c.fillText(times[i].toFixed(2) + 's', x + 6, y + 17);
    }
  }
  return { url: sc.toDataURL('image/jpeg', .9), ms };
};
window.gpuInfo = () => { const gl = drawingContext, e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); };

function devUI() {
  const s = document.getElementById('scrub'), lab = document.getElementById('tt'); s.max = window.LOOP ? window.LOOP.len : DUR;
  let busy = false, want = null;
  const go = async () => { if (busy) return; busy = true; while (want != null) { const t = want; want = null; const t0 = performance.now(); await window.renderAt(t); lab.textContent = `${t.toFixed(2)}s  ·  ${Math.round(performance.now() - t0)} ms/frame`; } busy = false; };
  s.addEventListener('input', () => { want = +s.value; go(); });
  want = +(new URLSearchParams(location.search).get('t') || 0); s.value = want; go();
}
