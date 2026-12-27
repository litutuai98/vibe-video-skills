/**
 * Storybook Chibi Character Rig v3:
 * Parameterized 2.5-head human chibi characters with seamless offscreen die-cut white sticker borders,
 * grounded soft contact shadows, 4 drawn key views (front, q 3/4, side profile, back) + turn(),
 * acted emotion state machine emotions(t, keys) with natural blinking, anticipation squint, take & overshoot,
 * physics-based jump(), 13 emotions, 14 poses, 6 outfits, 6 hairstyles, 7 hats, and 9 hand props.
 */
window.StorybookChars = (() => {
  const INK = '#3b332f';
  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const backOut = x => { x = clamp(x); const s = 1.75; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };

  // High-res offscreen scratch canvases so even 2.5x extreme close-ups stay razor-sharp!
  const S = 560, OX = 280, OY = 335;
  const stickerSrc = document.createElement('canvas');
  stickerSrc.width = S; stickerSrc.height = S;
  const sCtx = stickerSrc.getContext('2d');

  const stickerMask = document.createElement('canvas');
  stickerMask.width = S; stickerMask.height = S;
  const mCtx = stickerMask.getContext('2d');

  const stickerTint = document.createElement('canvas');
  stickerTint.width = S; stickerTint.height = S;
  const tCtx = stickerTint.getContext('2d');

  const DEPTH_TIERS = {
    fg: { borderPx: 5.6, shadowBlur: 12, shadowOffsetY: 5, shadowAlpha: 0.28 },
    mg: { borderPx: 3.6, shadowBlur: 8, shadowOffsetY: 4, shadowAlpha: 0.20 },
    bg: { borderPx: 2.2, shadowBlur: 4, shadowOffsetY: 2, shadowAlpha: 0.10 },
  };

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

  // ---------- Drawn Views & Turn Helpers ----------
  // Headings in turns: 0 = front, 0.25 = facing right (side), 0.5 = back, -0.25 = facing left.
  function spinView(a) {
    const K = [
      ['front', false], ['q', false], ['side', false], ['qback', false],
      ['back', false], ['qback', true], ['side', true], ['q', true],
    ];
    const [view, flip] = K[((Math.round(a * 8) % 8) + 8) % 8];
    return { view, flip };
  }

  function turn(t, t0, t1, a0, a1) {
    const k = ease(seg(t, t0, t1));
    const v = spinView(lerp(a0, a1, k));
    const mid = t > t0 && t < t1 ? Math.sin(k * Math.PI) : 0;
    return { ...v, sq: mid * 0.10 };
  }

  // ---------- Physics Acting Helpers (Anticipation -> Action -> Overshoot) ----------
  function jump(t, t0, t1, heightPx = 68) {
    if (t < t0 - 0.14) return { dy: 0, sq: 0 };
    if (t < t0) return { dy: 0, sq: 0.22 * ease(seg(t, t0 - 0.14, t0)) }; // crouch anticipation
    if (t < t1) {
      const k = (t - t0) / (t1 - t0);
      return { dy: -heightPx * 4 * k * (1 - k), sq: -0.18 * Math.abs(1 - 2 * k) }; // stretch -> hang -> fall
    }
    const a = t - t1;
    return { dy: 0, sq: 0.24 * Math.exp(-9 * a) * Math.cos(22 * a) }; // squash landing & spring settle
  }

  function take(t, t0, amt = 1.0) {
    if (t < t0 - 0.10) return { sq: 0, dy: 0 };
    if (t < t0) return { sq: 0.12 * amt * ease(seg(t, t0 - 0.10, t0)), dy: 0 };
    const a = t - t0;
    return {
      sq: -0.22 * amt * Math.exp(-7 * a) * Math.cos(17 * a),
      dy: -16 * amt * Math.exp(-8 * a) * Math.max(0, Math.cos(10 * a)),
    };
  }

  function stroll(t, t0, t1, x0, x1) {
    const k = ease(seg(t, t0, t1));
    const x = lerp(x0, x1, k);
    const moving = t > t0 && t < t1;
    return {
      x,
      pose: moving ? 'walk' : 'stand',
      view: moving ? 'q' : 'front',
      flip: x1 < x0,
      dy: moving ? -Math.abs(Math.sin(k * Math.PI * 6)) * 6 : 0,
    };
  }

  const EMO_TAKE = {
    smile: 0.35, happy: 0.65, excited: 0.95, love: 0.75, shy: 0.40, dot: 0.20,
    sad: 0.30, teary: 0.45, cry: 0.85, surprised: 1.10, sing: 0.55, pout: 0.50, closed: 0.20,
  };

  /**
   * Acted emotion timeline: keys = [[t0, 'dot'], [t1, 'surprised'], [t2, 'love', { lookUp: true }]].
   * Automatically inserts anticipation squint/squash before switching expressions, fires a reaction take,
   * and settles smoothly with damped overshoot!
   */
  function emotions(t, keys, opts = {}) {
    let i = 0;
    while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
    const [tc, name, over = {}] = keys[i];
    const age = t - tc;
    const tn = i + 1 < keys.length ? keys[i + 1][0] : Infinity;
    const tkS = opts.take ?? 1.0;

    let squint = over.squint || 0;
    if (tn - t < 0.09) squint = Math.max(squint, 1 - (tn - t) / 0.09);
    if (i > 0 && age < 0.12) squint = Math.max(squint, 1 - age / 0.12);

    const t1 = i > 0 ? take(t, tc, (EMO_TAKE[name] ?? 0.5) * tkS) : { sq: 0, dy: 0 };
    const nextName = i + 1 < keys.length ? keys[i + 1][1] : null;
    const t2 = nextName ? take(t, tn, (EMO_TAKE[nextName] ?? 0.5) * tkS) : { sq: 0, dy: 0 };

    return {
      emotion: name,
      squint,
      sq: (over.sq || 0) + t1.sq + t2.sq,
      dy: (over.dy || 0) + t1.dy + t2.dy,
      ...over,
    };
  }

  const NO_CHAR = new URLSearchParams(location.search).has('nochar');

  function drawAsSticker(targetCtx, x, y, scale, borderPx, drawFn, extra = {}) {
    if (NO_CHAR || window.NO_CHARACTERS) return;
    const {
      flip = false, sq = 0, rot = 0, dy = 0, alpha = 1, shadow = true,
      depth = 'mg', tone = null, borderCol = '#f8f5ee', shadowY = 102,
    } = extra;
    const tier = DEPTH_TIERS[depth] || DEPTH_TIERS.mg;
    const bPx = borderPx != null ? borderPx : tier.borderPx;

    sCtx.clearRect(0, 0, S, S);
    sCtx.save();
    sCtx.translate(OX, OY);
    drawFn(sCtx);
    sCtx.restore();

    mCtx.clearRect(0, 0, S, S);
    mCtx.drawImage(stickerSrc, 0, 0);
    mCtx.globalCompositeOperation = 'source-in';
    mCtx.fillStyle = borderCol;
    mCtx.fillRect(0, 0, S, S);
    mCtx.globalCompositeOperation = 'source-over';

    tCtx.clearRect(0, 0, S, S);
    if (bPx > 0.1) {
      const steps = 20;
      for (let i = 0; i < steps; i++) {
        const ang = (i / steps) * Math.PI * 2;
        tCtx.drawImage(stickerMask, Math.cos(ang) * bPx, Math.sin(ang) * bPx);
      }
    }
    tCtx.drawImage(stickerSrc, 0, 0);
    if (tone) {
      tCtx.globalCompositeOperation = 'source-atop';
      tCtx.fillStyle = tone;
      tCtx.fillRect(0, 0, S, S);
      tCtx.globalCompositeOperation = 'source-over';
    }

    targetCtx.save();
    targetCtx.globalAlpha *= alpha;

    // Grounded soft contact shadow under feet/support
    if (shadow) {
      const airLift = Math.max(0, -dy);
      const sf = clamp(1 - airLift / 160, 0.35, 1);
      targetCtx.save();
      targetCtx.fillStyle = `rgba(34, 30, 44, ${tier.shadowAlpha * sf})`;
      targetCtx.beginPath();
      targetCtx.ellipse(x, y + shadowY * scale, 40 * scale * sf, 9.5 * scale * sf, 0, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    targetCtx.translate(x, y + dy);
    if (rot) targetCtx.rotate(rot);
    const sx = (flip ? -1 : 1) * scale * (1 + sq * 0.42);
    const sy = scale * (1 - sq * 0.62);
    targetCtx.scale(sx, sy);

    targetCtx.save();
    targetCtx.shadowColor = `rgba(26, 28, 42, ${tier.shadowAlpha})`;
    targetCtx.shadowBlur = tier.shadowBlur;
    targetCtx.shadowOffsetX = 0;
    targetCtx.shadowOffsetY = tier.shadowOffsetY;
    targetCtx.drawImage(stickerTint, -OX, -OY);
    targetCtx.restore();
    targetCtx.restore();
  }

  function drawProp(c, prop, t) {
    if (!prop) return;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6;
    if (prop === 'guitar') {
      c.rotate(-0.35);
      c.fillStyle = '#d78c52';
      c.beginPath(); c.ellipse(-6, 12, 19, 15, 0.1, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(10, 4, 13, 11, 0.1, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#5a3d2b'; c.beginPath(); c.arc(-2, 10, 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7e5538'; c.beginPath(); c.roundRect(14, -4, 34, 8, 3); c.fill(); c.stroke();
    } else if (prop === 'balloon') {
      const sw = Math.sin(t * 3.5) * 6;
      c.strokeStyle = '#6f5f58'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw * 0.5, -36, sw, -68); c.stroke();
      c.fillStyle = '#f28796'; c.strokeStyle = INK; c.lineWidth = 2.6;
      c.beginPath(); c.ellipse(sw, -88, 20, 24, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.55)';
      c.beginPath(); c.ellipse(sw - 6, -96, 4.5, 8, -0.35, 0, Math.PI * 2); c.fill();
    } else if (prop === 'bouquet') {
      c.fillStyle = '#f3dfc1';
      c.beginPath(); c.moveTo(-10, -8); c.lineTo(14, -8); c.lineTo(2, 16); c.closePath(); c.fill(); c.stroke();
      const cols = ['#f28c9c', '#f7cc6b', '#f8a87e', '#b99be2'];
      [[-8, -14], [2, -20], [12, -13], [2, -11]].forEach(([fx, fy], i) => {
        c.fillStyle = cols[i % cols.length];
        c.beginPath(); c.arc(fx, fy, 7.5, 0, Math.PI * 2); c.fill(); c.stroke();
      });
    } else if (prop === 'lantern') {
      const sw = Math.sin(t * 2.8) * 3;
      c.strokeStyle = '#5c4b41'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(sw, -28); c.stroke();
      c.fillStyle = '#ffd57a'; c.strokeStyle = INK; c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(sw - 12, -56, 24, 28, 7); c.fill(); c.stroke();
      c.fillStyle = '#fff5cf'; c.beginPath(); c.arc(sw, -42, 6, 0, Math.PI * 2); c.fill();
    } else if (prop === 'postcard') {
      c.rotate(-0.18 + Math.sin(t * 4) * 0.08);
      c.fillStyle = '#fff8ea';
      c.beginPath(); c.roundRect(-4, -22, 38, 26, 4); c.fill(); c.stroke();
      c.fillStyle = '#ef7c92'; c.fillRect(20, -18, 9, 10);
      c.strokeStyle = '#9c8c82'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(4, -8); c.lineTo(16, -8); c.moveTo(4, -2); c.lineTo(14, -2); c.stroke();
    } else if (prop === 'mic') {
      c.rotate(-0.45);
      c.fillStyle = '#4a4a5a'; c.beginPath(); c.roundRect(-3.5, -2, 7, 22, 3); c.fill(); c.stroke();
      c.fillStyle = '#d4d8e2'; c.beginPath(); c.arc(0, -8, 8.5, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (prop === 'phone') {
      c.fillStyle = '#474f63'; c.beginPath(); c.roundRect(-8, -15, 16, 26, 4); c.fill(); c.stroke();
      c.fillStyle = '#bfe3f7'; c.fillRect(-5.5, -11, 11, 17);
    } else if (prop === 'suitcase') {
      c.fillStyle = '#b97b56'; c.beginPath(); c.roundRect(-18, 2, 36, 28, 5); c.fill(); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-7, -5, 14, 7, 3); c.stroke();
      c.fillStyle = '#e7c07b'; c.fillRect(-10, 2, 4, 28); c.fillRect(6, 2, 4, 28);
    } else if (prop === 'shell') {
      c.fillStyle = '#f8c9c4';
      c.beginPath(); c.arc(0, -2, 12, Math.PI, 0); c.lineTo(0, 10); c.closePath(); c.fill(); c.stroke();
    } else if (prop === 'umbrella') {
      c.strokeStyle = '#4c433e'; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -76); c.stroke();
      c.fillStyle = '#8cc0b4'; c.strokeStyle = INK; c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(-64, -68); c.quadraticCurveTo(-56, -116, 0, -120); c.quadraticCurveTo(56, -116, 64, -68);
      c.quadraticCurveTo(32, -78, 0, -68); c.quadraticCurveTo(-32, -78, -64, -68);
      c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawHat(c, hat, view) {
    if (!hat) return;
    const isSide = view === 'side';
    const hx = view === 'q' ? 6 : (isSide ? 10 : 0);
    c.save(); c.translate(hx, 0); c.strokeStyle = INK; c.lineWidth = 2.8; c.lineJoin = 'round';
    if (hat === 'bow') {
      c.fillStyle = '#e86f86';
      c.beginPath(); c.ellipse(-18, -38, 12, 7.5, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(-30, -30, 11, 7, -0.5, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#f7a5b4'; c.beginPath(); c.arc(-24, -34, 4.5, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (hat === 'flower') {
      const fx = isSide ? 14 : 24, fy = -34;
      c.fillStyle = '#fff5e4';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        c.beginPath(); c.arc(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 5.5, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.fillStyle = '#f5be4f'; c.beginPath(); c.arc(fx, fy, 4.5, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (hat === 'sunhat') {
      c.fillStyle = '#ebd09a';
      c.beginPath(); c.ellipse(0, -30, isSide ? 48 : 56, 13, -0.04, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -32, isSide ? 28 : 32, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#df6c65'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(isSide ? -27 : -31, -33); c.quadraticCurveTo(0, -27, isSide ? 27 : 31, -33); c.stroke();
    } else if (hat === 'cap') {
      c.fillStyle = '#5c85b8';
      c.beginPath(); c.arc(0, -26, isSide ? 34 : 38, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(isSide ? 28 : 22, -26, 26, 7, 0.08, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (hat === 'headphones') {
      c.strokeStyle = '#474f63'; c.lineWidth = 6.5;
      c.beginPath(); c.arc(0, -4, isSide ? 36 : 44, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
      c.fillStyle = '#e07a6d'; c.strokeStyle = INK; c.lineWidth = 2.8;
      if (!isSide) {
        c.beginPath(); c.roundRect(-48, -10, 12, 24, 6); c.fill(); c.stroke();
        c.beginPath(); c.roundRect(36, -10, 12, 24, 6); c.fill(); c.stroke();
      } else {
        c.beginPath(); c.roundRect(-12, -8, 16, 24, 8); c.fill(); c.stroke();
      }
    } else if (hat === 'crown') {
      c.fillStyle = '#f5c24c';
      c.beginPath();
      c.moveTo(-18, -36); c.lineTo(-22, -56); c.lineTo(-8, -46); c.lineTo(0, -60);
      c.lineTo(8, -46); c.lineTo(22, -56); c.lineTo(18, -36); c.closePath();
      c.fill(); c.stroke();
    } else if (hat === 'beanie') {
      c.fillStyle = '#c85c54';
      c.beginPath(); c.arc(0, -24, isSide ? 35 : 39, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#df766e'; c.beginPath(); c.roundRect(isSide ? -37 : -41, -30, isSide ? 74 : 82, 13, 6); c.fill(); c.stroke();
      c.fillStyle = '#f8f2e6'; c.beginPath(); c.arc(0, -64, 8.5, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawFace(c, emotion, t, opts = {}) {
    const { view = 'front', lookX = 0, lookY = 0, squint = 0, seed = 0 } = opts;
    const isQ = view === 'q';
    const isSide = view === 'side';
    // Shift features toward heading for genuine 3/4 (q) and profile (side) views!
    const fx = isSide ? 18 : (isQ ? 9 : 0);
    const fScaleX = isSide ? 0.65 : (isQ ? 0.86 : 1.0);
    const eyeSides = isSide ? [1] : [-1, 1];

    // Natural periodic blink (~every 3.4s) for living eyes!
    const blinkOn = ['dot', 'shy', 'sad', 'teary', 'pout'].includes(emotion) && (((t * 0.9 + seed * 1.7) % 3.4) < 0.11);
    const sqz = clamp(squint);

    c.save();
    c.translate(fx, 0);
    c.scale(fScaleX, 1);

    // Blush
    const blushA = (emotion === 'love' || emotion === 'shy') ? 0.68 : (emotion === 'sad' || emotion === 'cry' ? 0.25 : 0.48);
    c.fillStyle = `rgba(238, 136, 134, ${blushA})`;
    for (const s of eyeSides) {
      const bx = isSide ? 4 : s * 21;
      c.beginPath(); c.ellipse(bx, 14, 8.5, 5, 0, 0, Math.PI * 2); c.fill();
      if (emotion === 'shy' || emotion === 'love') {
        c.strokeStyle = 'rgba(210, 95, 102, 0.55)'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(bx - 4, 16); c.lineTo(bx - 1, 12); c.moveTo(bx + 1, 16); c.lineTo(bx + 4, 12); c.stroke();
      }
    }

    // Eyes
    c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 3.1; c.lineCap = 'round';
    const eyeX = s => (isSide ? 11 : s * 15) + lookX * 3.2;
    const eyeY = 6 + lookY * 2.4;

    if (blinkOn || sqz > 0.72) {
      for (const s of eyeSides) {
        const ex = eyeX(s);
        c.beginPath(); c.moveTo(ex - 5.5, eyeY + 1); c.lineTo(ex + 5.5, eyeY + 1); c.stroke();
      }
    } else if (emotion === 'smile' || emotion === 'happy' || emotion === 'sing') {
      for (const s of eyeSides) {
        c.beginPath(); c.arc(eyeX(s), eyeY + 1, 5.5, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      }
    } else if (emotion === 'closed') {
      for (const s of eyeSides) {
        c.beginPath(); c.arc(eyeX(s), eyeY - 1, 5.5, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
      }
    } else if (emotion === 'excited') {
      for (const s of eyeSides) {
        const ex = eyeX(s);
        c.fillStyle = '#f5be42'; c.strokeStyle = INK; c.lineWidth = 2;
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 7.2 : 3.0, a = (i / 8) * Math.PI * 2 - Math.PI / 2;
          if (i === 0) c.moveTo(ex + Math.cos(a) * r, eyeY + Math.sin(a) * r);
          else c.lineTo(ex + Math.cos(a) * r, eyeY + Math.sin(a) * r);
        }
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (emotion === 'love') {
      for (const s of eyeSides) {
        const ex = eyeX(s);
        c.fillStyle = '#e85b7a'; c.strokeStyle = INK; c.lineWidth = 1.9;
        c.beginPath();
        c.moveTo(ex, eyeY + 5.5);
        c.bezierCurveTo(ex - 9, eyeY - 1, ex - 7, eyeY - 7, ex, eyeY - 2.5);
        c.bezierCurveTo(ex + 7, eyeY - 7, ex + 9, eyeY - 1, ex, eyeY + 5.5);
        c.fill(); c.stroke();
      }
    } else if (emotion === 'cry') {
      const wav = Math.sin(t * 14) * 2;
      for (const s of eyeSides) {
        const ex = eyeX(s);
        c.fillStyle = 'rgba(130, 194, 240, 0.75)';
        c.beginPath(); c.roundRect(ex - 4.5, eyeY + 2, 9, 24 + s * wav, 4); c.fill();
        c.strokeStyle = INK; c.lineWidth = 3;
        c.beginPath(); c.moveTo(ex - 5 * s, eyeY - 3); c.lineTo(ex + 4 * s, eyeY + 1); c.lineTo(ex - 5 * s, eyeY + 4); c.stroke();
      }
    } else if (emotion === 'surprised') {
      for (const s of eyeSides) {
        const ex = eyeX(s);
        c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 2.6;
        c.beginPath(); c.arc(ex, eyeY, 5.8, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = INK; c.beginPath(); c.arc(ex + lookX * 1.4, eyeY + lookY * 1.2, 2.5, 0, Math.PI * 2); c.fill();
      }
    } else {
      const rad = emotion === 'teary' ? 4.8 : 3.9;
      for (const s of eyeSides) {
        const ex = eyeX(s) + (emotion === 'shy' ? 2.2 : 0);
        c.fillStyle = INK; c.beginPath(); c.arc(ex, eyeY, rad, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ex + 1.3, eyeY - 1.4, 1.5, 0, Math.PI * 2); c.fill();
        if (emotion === 'teary') {
          c.fillStyle = 'rgba(150, 212, 248, 0.90)';
          c.beginPath(); c.arc(ex - 1.5, eyeY + 4.8, 2.6, 0, Math.PI * 2); c.fill();
        }
        if (emotion === 'sad' || emotion === 'teary') {
          c.strokeStyle = INK; c.lineWidth = 2.2;
          c.beginPath(); c.moveTo(ex - 5 * s, eyeY - 10); c.lineTo(ex + 5 * s, eyeY - 7); c.stroke();
        } else if (emotion === 'pout') {
          c.strokeStyle = INK; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(ex - 5 * s, eyeY - 7); c.lineTo(ex + 5 * s, eyeY - 10); c.stroke();
        }
      }
    }

    // Mouth
    const mx = isSide ? 14 : 0;
    c.strokeStyle = INK; c.lineWidth = 2.5;
    if (emotion === 'happy' || emotion === 'excited') {
      c.fillStyle = '#e27478';
      c.beginPath(); c.arc(mx, 15, 7.5, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    } else if (emotion === 'sing') {
      c.fillStyle = '#df6e76';
      c.beginPath(); c.ellipse(mx, 18, 6.2, 5.2 + Math.sin(t * 14) * 1.4, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (emotion === 'cry') {
      c.fillStyle = '#d66872';
      c.beginPath(); c.ellipse(mx, 20, 7.5, 5.8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (emotion === 'surprised') {
      c.fillStyle = '#df6e76';
      c.beginPath(); c.arc(mx, 18, 4.8, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (emotion === 'sad' || emotion === 'teary') {
      c.beginPath(); c.arc(mx, 21, 5.5, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
    } else if (emotion === 'pout') {
      c.beginPath(); c.moveTo(mx - 5, 18); c.quadraticCurveTo(mx, 15.5, mx + 5, 18); c.stroke();
    } else if (emotion === 'shy') {
      c.beginPath(); c.moveTo(mx - 5, 16); c.quadraticCurveTo(mx - 2.5, 19, mx, 16.5); c.quadraticCurveTo(mx + 2.5, 19, mx + 5, 16); c.stroke();
    } else {
      c.beginPath(); c.arc(mx, 15, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    }

    // Floating emote accents
    if (emotion === 'sing') {
      const ny = -38 + Math.sin(t * 6) * 4;
      c.fillStyle = '#f2b84b'; c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.ellipse(38, ny, 5, 3.8, -0.3, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(42, ny); c.lineTo(42, ny - 16); c.lineTo(52, ny - 12); c.stroke();
    } else if (emotion === 'love') {
      const hy = -44 + Math.sin(t * 5) * 4;
      c.fillStyle = '#ee6f89'; c.strokeStyle = INK; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(36, hy + 6); c.bezierCurveTo(27, hy, 29, hy - 8, 36, hy - 2); c.bezierCurveTo(43, hy - 8, 45, hy, 36, hy + 6); c.fill(); c.stroke();
    } else if (emotion === 'surprised') {
      c.fillStyle = '#f4b84a'; c.strokeStyle = INK; c.lineWidth = 2;
      c.beginPath(); c.roundRect(38, -48, 6, 16, 3); c.fill(); c.stroke();
      c.beginPath(); c.arc(41, -26, 3.2, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    c.restore();
  }

  function drawChibiRaw(c, opts = {}) {
    const isGirl = opts.gender === 'girl';
    const {
      pose = 'stand',
      view = 'front',
      emotion = 'smile',
      t = 0,
      lookUp = false,
      lookX = 0,
      lookY = 0,
      squint = 0,
      seed = isGirl ? 3 : 1,
      scarfWave = 0,
      hairStyle = isGirl ? 'long' : 'short',
      hairCol = isGirl ? '#3b302c' : '#3f3531',
      outfit = 'coat',
      outfitCol = isGirl ? '#efe8da' : '#8496a9',
      accentCol = isGirl ? '#e58882' : '#d56d5c',
      pantsCol = isGirl ? '#5c4e48' : '#474f5c',
      shoeCol = isGirl ? '#6c493e' : '#5a4438',
      skinCol = isGirl ? '#fceae0' : '#fbe8d8',
      scarf = outfit === 'coat',
      scarfCol = isGirl ? '#d16d5e' : '#cc6b5c',
      hat = null,
      prop = null,
      seatY = 62,
      hugReach = 1.0,
      reachAmt = 1.0,
    } = opts;

    const isSide = view === 'side';
    const isBack = view === 'back' || view === 'qback';
    const torsoW = isSide ? 0.72 : (view === 'q' ? 0.90 : 1.0);
    const sitDrop = pose === 'sit' ? (seatY - 56) : (pose === 'kneel' ? 12 : 0);

    c.lineCap = 'round';
    c.lineJoin = 'round';
    const pace = pose === 'run' ? 11.5 : (pose === 'dance' ? 7 : (pose === 'walk' ? 6.8 : (pose === 'sit' ? 1.8 : 2.6)));
    const bob = pose === 'jump'
      ? -18 * Math.abs(Math.sin(t * 5.2))
      : (pose === 'dance' ? -6 * Math.abs(Math.sin(t * pace)) : Math.sin(t * pace + (isGirl ? 0.9 : 0)) * (pose === 'run' ? 4.8 : (pose === 'sit' ? 1.1 : 1.8)));
    const lean = pose === 'run'
      ? 0.16
      : (pose === 'dance' ? Math.sin(t * pace * 0.5) * 0.08
      : (pose === 'reach' ? 0.16 * reachAmt
      : (pose === 'hug' ? 0.06 * hugReach : 0)));

    // Foot-pivot rotation so run, reach, dance & hug stay physically grounded!
    c.save();
    c.translate(0, 96);
    c.rotate(lean);
    c.translate(0, -96);

    // 1. Back hair layers
    c.save();
    c.translate(isSide ? -8 : 0, -46 + bob + sitDrop);
    c.fillStyle = hairCol; c.strokeStyle = INK; c.lineWidth = 3.3;
    if (hairStyle === 'long') {
      const rw = isSide ? 32 : 42;
      c.beginPath();
      c.moveTo(-rw, 0); c.quadraticCurveTo(-rw - 8, 48, -rw + 3, 86);
      c.quadraticCurveTo(0, 96, rw - 3, 86); c.quadraticCurveTo(rw + 8, 48, rw, 0);
      c.arc(0, 0, rw + 1, 0, Math.PI, true); c.closePath();
      c.fill(); c.stroke();
    } else if (hairStyle === 'bob') {
      const rw = isSide ? 33 : 43;
      c.beginPath();
      c.moveTo(-rw, -4); c.quadraticCurveTo(-rw - 5, 34, -rw + 7, 46);
      c.quadraticCurveTo(0, 52, rw - 7, 46); c.quadraticCurveTo(rw + 5, 34, rw, -4);
      c.arc(0, -4, rw, 0, Math.PI, true); c.closePath();
      c.fill(); c.stroke();
    } else if (hairStyle === 'ponytail') {
      const sw = Math.sin(t * 4.4 + scarfWave) * 7;
      const sideDir = isSide ? -1 : 1;
      c.beginPath();
      c.moveTo(sideDir * 24, -12); c.quadraticCurveTo(sideDir * 54 + sw, 4, sideDir * 46 + sw * 1.2, 50);
      c.quadraticCurveTo(sideDir * 30 + sw * 0.5, 42, sideDir * 20, 10); c.closePath();
      c.fill(); c.stroke();
    } else if (hairStyle === 'twin_tails') {
      const sw = Math.sin(t * 4.6 + scarfWave) * 6;
      const sides = isSide ? [-1] : [-1, 1];
      for (const side of sides) {
        c.beginPath();
        c.moveTo(side * 34, -10); c.quadraticCurveTo(side * 58 + sw, 14, side * 46 + sw * 1.1, 56);
        c.quadraticCurveTo(side * 32 + sw * 0.4, 48, side * 26, 8); c.closePath();
        c.fill(); c.stroke();
      }
    }
    c.restore();

    // 2. Legs & shoes (support-aware grounded poses!)
    c.fillStyle = pantsCol; c.strokeStyle = INK; c.lineWidth = 3.1;
    const legW = isGirl ? 12 : 14;
    if (pose === 'sit') {
      const hy = 58 + sitDrop;
      const dir = (isSide || view === 'q') ? 1 : 0;
      const drawSeatedLeg = (hipX, kneeX, footY, isFar) => {
        c.save();
        c.strokeStyle = INK; c.lineWidth = legW + 5;
        c.beginPath(); c.moveTo(hipX, hy); c.lineTo(kneeX, hy + 2); c.lineTo(kneeX, footY); c.stroke();
        c.strokeStyle = isFar ? '#463f46' : pantsCol; c.lineWidth = legW;
        c.beginPath(); c.moveTo(hipX, hy); c.lineTo(kneeX, hy + 2); c.lineTo(kneeX, footY); c.stroke();
        c.fillStyle = shoeCol; c.strokeStyle = INK; c.lineWidth = 2.8;
        c.beginPath(); c.ellipse(kneeX + (dir ? 5 : 0), footY + 3, 10.5, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
      };
      if (dir) {
        drawSeatedLeg(-4, 20, 88 + sitDrop, true);
        drawSeatedLeg(4, 30, 92 + sitDrop, false);
      } else {
        drawSeatedLeg(-14 * torsoW, -24 * torsoW, 91 + sitDrop, false);
        drawSeatedLeg(14 * torsoW, 24 * torsoW, 93 + sitDrop, false);
      }
    } else if (pose === 'kneel') {
      const hy = 56 + sitDrop;
      if (isSide || view === 'q') {
        const drawKneelLeg = (hx, ky, isFar) => {
          c.save();
          c.strokeStyle = INK; c.lineWidth = legW + 5;
          c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 2, ky); c.lineTo(hx - 24, ky + 3); c.stroke();
          c.strokeStyle = isFar ? '#463f46' : pantsCol; c.lineWidth = legW;
          c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 2, ky); c.lineTo(hx - 24, ky + 3); c.stroke();
          c.fillStyle = shoeCol; c.strokeStyle = INK; c.lineWidth = 2.8;
          c.beginPath(); c.ellipse(hx - 28, ky + 4, 10, 6, -0.35, 0, Math.PI * 2); c.fill(); c.stroke();
          c.restore();
        };
        drawKneelLeg(-4, 86, true);
        drawKneelLeg(6, 90, false);
      } else {
        c.beginPath(); c.roundRect(-22, hy + 4, 16, 26, 6); c.roundRect(6, hy + 4, 16, 26, 6); c.fill(); c.stroke();
        c.fillStyle = shoeCol;
        c.beginPath(); c.ellipse(-26, 92, 11, 6, -0.25, 0, Math.PI * 2); c.ellipse(26, 92, 11, 6, 0.25, 0, Math.PI * 2); c.fill(); c.stroke();
      }
    } else if (pose === 'reach') {
      const step = 12 * reachAmt;
      const rearLift = Math.max(0, 6 * reachAmt);
      const hip = isSide ? 4 : 11;
      c.strokeStyle = pantsCol; c.lineWidth = legW;
      c.beginPath(); c.moveTo(-hip, 56); c.lineTo(-hip - step * 0.65, 92 - rearLift); c.stroke();
      c.beginPath(); c.moveTo(hip, 56); c.lineTo(hip + step, 94); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.8; c.fillStyle = shoeCol;
      c.beginPath(); c.ellipse(-hip - step * 0.65, 95 - rearLift, 11, 6, -0.24 * clamp(reachAmt, 0, 1), 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(hip + step + 2, 97, 11, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (pose === 'bike') {
      const ped = t * 5.4 + (isGirl ? 1.5 : 0);
      const lx = -10 * torsoW + Math.cos(ped) * 11, ly = 84 + Math.sin(ped) * 11;
      const rx = 10 * torsoW - Math.cos(ped) * 11, ry = 84 - Math.sin(ped) * 11;
      c.strokeStyle = pantsCol; c.lineWidth = 10;
      c.beginPath(); c.moveTo(-9 * torsoW, 55); c.lineTo(lx, ly); c.stroke();
      c.beginPath(); c.moveTo(9 * torsoW, 55); c.lineTo(rx, ry); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.8; c.fillStyle = shoeCol;
      c.beginPath(); c.ellipse(lx + (isSide ? 3 : 0), ly + 4, 10.5, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(rx + (isSide ? 3 : 0), ry + 4, 10.5, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (pose === 'walk' || pose === 'run') {
      const stride = Math.sin(t * pace) * (pose === 'run' ? (isSide ? 24 : 18) : (isSide ? 16 : 11));
      const liftL = Math.max(0, Math.cos(t * pace)) * (pose === 'run' ? 12 : 6);
      const liftR = Math.max(0, -Math.cos(t * pace)) * (pose === 'run' ? 12 : 6);
      const hip = isSide ? 4 : 11;
      c.strokeStyle = pantsCol; c.lineWidth = legW;
      c.beginPath(); c.moveTo(-hip, 56); c.lineTo(-hip + stride, 92 - liftL); c.stroke();
      c.beginPath(); c.moveTo(hip, 56); c.lineTo(hip - stride, 92 - liftR); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.8; c.fillStyle = shoeCol;
      const sx = isSide ? 3 : 0;
      c.beginPath(); c.ellipse(-hip + stride + sx, 95 - liftL, 11, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(hip - stride + sx, 95 - liftR, 11, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (pose === 'jump') {
      c.beginPath(); c.roundRect(-22 * torsoW, 54 + bob * 0.35, legW, 30, 6); c.roundRect(8 * torsoW, 54 + bob * 0.35, legW, 30, 6); c.fill(); c.stroke();
      c.fillStyle = shoeCol;
      c.beginPath(); c.ellipse(-16 * torsoW, 86 + bob * 0.35, 10.5, 6, -0.25, 0, Math.PI * 2); c.ellipse(15 * torsoW, 86 + bob * 0.35, 10.5, 6, 0.25, 0, Math.PI * 2); c.fill(); c.stroke();
    } else {
      const sw = pose === 'dance' ? Math.sin(t * pace) * 5 : 0;
      c.beginPath(); c.roundRect(-18 * torsoW + sw * 0.3, 58, legW, 37, 6); c.roundRect(6 * torsoW + sw * 0.3, 58, legW, 37, 6); c.fill(); c.stroke();
      c.fillStyle = shoeCol;
      c.beginPath(); c.ellipse(-12 * torsoW + sw * 0.3, 97, 10.5, 6.2, 0, 0, Math.PI * 2); c.ellipse(12 * torsoW + sw * 0.3, 97, 10.5, 6.2, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    }

    // 3. Torso / Outfit
    c.save();
    c.translate(0, bob * 0.65 + sitDrop);
    c.save();
    c.scale(torsoW, 1);
    c.fillStyle = outfitCol; c.strokeStyle = INK; c.lineWidth = 3.3 / Math.sqrt(torsoW);
    // Join the head and torso below the ponytail, including side views.
    if (isGirl) {
      c.fillStyle = skinCol;
      c.beginPath(); c.roundRect(-9,-22,18,28,5); c.fill(); c.stroke();
      c.fillStyle = outfitCol;
    }
    if (outfit === 'summer_dress') {
      c.beginPath();
      c.moveTo(-22, -2); c.quadraticCurveTo(-40, 42, -42, 72);
      c.quadraticCurveTo(0, 80, 42, 72); c.quadraticCurveTo(40, 42, 22, -2);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = accentCol; c.beginPath(); c.roundRect(-28, 22, 56, 9, 4); c.fill(); c.stroke();
    } else if (outfit === 'hoodie') {
      c.beginPath(); c.roundRect(-29, -3, 58, 66, 14); c.fill(); c.stroke();
      if (!isBack) {
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.beginPath(); c.roundRect(-18, 34, 36, 20, 7); c.fill(); c.stroke();
        c.strokeStyle = '#faf5ea'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(-6, 4); c.lineTo(-7, 22); c.moveTo(6, 4); c.lineTo(7, 22); c.stroke();
      }
    } else if (outfit === 'school') {
      c.fillStyle = '#faf7f0';
      c.beginPath(); c.roundRect(-26, -3, 52, 42, 10); c.fill(); c.stroke();
      c.fillStyle = outfitCol;
      c.beginPath(); c.moveTo(-26, 36); c.lineTo(-34, 69); c.lineTo(34, 69); c.lineTo(26, 36); c.closePath(); c.fill(); c.stroke();
      if (!isBack) {
        c.fillStyle = accentCol;
        c.beginPath(); c.moveTo(-16, -2); c.lineTo(0, 18); c.lineTo(16, -2); c.closePath(); c.fill(); c.stroke();
      }
    } else if (outfit === 'jacket' || outfit === 'tee') {
      c.beginPath(); c.roundRect(-27, -3, 54, 62, 11); c.fill(); c.stroke();
      if (!isBack && outfit === 'jacket') {
        const jx = isSide ? 8 : (view === 'q' ? 5 : 0);
        c.fillStyle = '#faf6ee'; c.fillRect(jx - 9, 0, 18, 58);
        c.strokeStyle = INK; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(jx - 9, 0); c.lineTo(jx - 9, 58); c.moveTo(jx + 9, 0); c.lineTo(jx + 9, 58); c.stroke();
      } else if (!isBack) {
        c.fillStyle = accentCol; c.beginPath(); c.arc(view === 'q' ? 6 : 0, 26, 8, 0, Math.PI * 2); c.fill();
      }
    } else {
      c.beginPath();
      c.moveTo(-25, -2); c.quadraticCurveTo(-35, 35, -32, 66);
      c.quadraticCurveTo(0, 72, 32, 66); c.quadraticCurveTo(35, 35, 25, -2);
      c.closePath(); c.fill(); c.stroke();
      if (!isBack) {
        const bx = isSide ? 12 : (view === 'q' ? 6 : 0);
        c.strokeStyle = 'rgba(59,51,47,0.36)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(bx, 7); c.lineTo(bx, 66); c.stroke();
        c.fillStyle = '#6c584c';
        for (const by of [24, 39, 53]) { c.beginPath(); c.arc(bx + 7, by, 2.7, 0, Math.PI * 2); c.fill(); }
      }
    }
    c.restore();

    if(!isBack && !isSide) {
      c.save();
      c.translate(view==='q'?4:0,0);
      c.strokeStyle='rgba(255,235,188,0.75)';c.lineWidth=1.6;
      c.setLineDash([2,4]);
      c.beginPath(); c.moveTo(-18,60); c.lineTo(17,60); c.stroke();
      c.restore();
    }
    // 4. Arms (asymmetric non-twinning phrasing!) + Hand Props
    let handRX = 24 * torsoW, handRY = 46;
    const drawArm = (side, ang, len = 36) => {
      if (isSide && side < 0) return; // profile hides far arm cleanly
      const ax = isSide ? 4 : side * 24 * torsoW;
      c.save();
      c.translate(ax, 10);
      c.rotate(ang);
      c.fillStyle = outfitCol; c.strokeStyle = INK; c.lineWidth = 3.1;
      c.beginPath(); c.roundRect(side < 0 ? -len : 0, -6.5, len, 13, 6.5); c.fill(); c.stroke();
      c.fillStyle = skinCol;
      c.beginPath(); c.arc(side * len, 0, 5.8, 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
      if (side > 0) {
        handRX = ax + Math.cos(ang) * len;
        handRY = 10 + Math.sin(ang) * len;
      }
    };

    if (pose === 'jump') {
      drawArm(-1, 0.72, 36); drawArm(1, -0.95, 36);
    } else if (pose === 'dance') {
      const d = Math.sin(t * pace);
      drawArm(-1, 0.35 + d * 0.60, 36); drawArm(1, -0.55 + d * 0.50, 36);
    } else if (pose === 'wave') {
      drawArm(-1, -1.08, 35); drawArm(1, -0.92 + Math.sin(t * 10) * 0.36, 38);
    } else if (pose === 'point' || pose === 'reach') {
      const rLen = pose === 'reach' ? lerp(34, 48, clamp(reachAmt, 0, 1.2)) : 42;
      const rAng = pose === 'reach' ? lerp(-0.62, -0.18, clamp(reachAmt, -0.4, 1.2)) : -0.45;
      drawArm(-1, -1.02, 35); drawArm(1, rAng+.83*(opts.grip||0), rLen+21*(opts.grip||0));
    } else if (pose === 'sit') {
      drawArm(-1, -1.05, 34); drawArm(1, opts.handlebar ? 0.16:0.90,opts.handlebar?46:31);
    } else if (pose === 'kneel') {
      drawArm(-1, -0.82, 35); drawArm(1, 0.78, 35);
    } else if (pose === 'hug') {
      const hr = clamp(hugReach, 0, 1);
      const drawWrapArm = (side) => {
        if (isSide && side < 0) return;
        const ax = isSide ? 4 : side * 24 * torsoW;
        const elbowX = ax + side * (16 + 10 * hr), elbowY = 20;
        const tipX = ax + side * (22 + 24 * hr), tipY = 12 - 4 * hr;
        c.save();
        c.strokeStyle = INK; c.lineWidth = 17; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(ax, 10); c.lineTo(elbowX, elbowY); c.lineTo(tipX, tipY); c.stroke();
        c.strokeStyle = outfitCol; c.lineWidth = 11.5;
        c.beginPath(); c.moveTo(ax, 10); c.lineTo(elbowX, elbowY); c.lineTo(tipX, tipY); c.stroke();
        c.fillStyle = skinCol; c.strokeStyle = INK; c.lineWidth = 2.8;
        c.beginPath(); c.arc(tipX, tipY, 5.8, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
        if (side > 0) { handRX = tipX; handRY = tipY; }
      };
      drawWrapArm(-1); drawWrapArm(1);
    } else if (pose === 'walk' || pose === 'run') {
      const sw = Math.sin(t * pace) * (pose === 'run' ? 0.85 : 0.48);
      drawArm(-1, -1.05 + sw, 35); drawArm(1, (isSide ? 0.85 : 1.05) + sw, 35);
    } else if (pose === 'bike') {
      drawArm(-1, 0.25, 38); drawArm(1, isSide ? -0.10 : -0.25, 38);
    } else if (pose === 'kite' || pose === 'umbrella') {
      drawArm(-1, -1.05, 35); drawArm(1, -0.15, 38);
    } else {
      drawArm(-1, -1.14, 35); drawArm(1, 1.06, 35);
    }

    // Save the exact hand position after torso lean, pose and squash.
    if(opts.contact) {
      const pt = c.getTransform().transformPoint(new DOMPoint(handRX, handRY));
      opts.contact.x = pt.x - OX; opts.contact.y = pt.y - OY;
    }
    const activeProp = prop || (pose === 'umbrella' ? 'umbrella' : null);
    if (activeProp) {
      c.save(); c.translate(handRX, handRY); drawProp(c, activeProp, t); c.restore();
    }

    if (scarf) {
      const sw = Math.sin(t * 3.2 + scarfWave) * 5.5;
      c.fillStyle = scarfCol; c.strokeStyle = INK; c.lineWidth = 3;
      const sxDir = isSide ? -1 : (isGirl ? 1 : -1);
      c.beginPath();
      c.moveTo(sxDir * 10, 4); c.quadraticCurveTo(sxDir * 24 + sw, 22, sxDir * 20 + sw * 1.4, 38);
      c.lineTo(sxDir * 9 + sw * 1.1, 36); c.quadraticCurveTo(sxDir * 11 + sw * 0.5, 20, sxDir * 3, 6); c.closePath();
      c.fill(); c.stroke();
      c.beginPath(); c.roundRect(-23 * torsoW, -8, 46 * torsoW, 15, 7.5); c.fill(); c.stroke();
    }
    c.restore();

    // 5. Head, Hair, Face (4 Drawn Views!) & Hat
    c.save();
    c.translate(0, -47 + bob + sitDrop);
    if (lookUp) c.rotate(-0.08);
    c.rotate(opts.nod || 0);
    const headRx = isSide ? 35 : 40;

    if (isBack) {
      c.fillStyle = hairCol; c.strokeStyle = INK; c.lineWidth = 3.2;
      c.beginPath(); c.ellipse(0, 1, headRx + 2, 39, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      if (hairStyle === 'short' || hairStyle === 'spiky') {
        c.strokeStyle = INK; c.lineWidth = 3.4;
        c.beginPath(); c.moveTo(2, -39); c.quadraticCurveTo(10, -55, 20, -47); c.stroke();
      } else {
        c.strokeStyle = 'rgba(255,245,235,0.16)'; c.lineWidth = 4;
        c.beginPath(); c.arc(0, 2, 28, Math.PI * 1.15, Math.PI * 1.55); c.stroke();
      }
    } else {
      c.fillStyle = skinCol; c.strokeStyle = INK; c.lineWidth = 3;
      if (!isSide) {
        c.beginPath(); c.arc(-headRx, 4, 7.2, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.arc(headRx, 4, 7.2, 0, Math.PI * 2); c.fill(); c.stroke();
      } else {
        c.beginPath(); c.arc(-10, 6, 7.0, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      c.beginPath(); c.ellipse(0, 2, headRx, 37, 0, 0, Math.PI * 2); c.fill(); c.stroke();

      // Hair cap & bangs
      c.fillStyle = hairCol; c.strokeStyle = INK; c.lineWidth = 3.2;
      if (hairStyle === 'short' || hairStyle === 'spiky') {
        c.beginPath();
        c.arc(0, -3, headRx + 1.5, Math.PI * 0.96, Math.PI * 2.04);
        c.quadraticCurveTo(headRx * 0.78, -16, headRx * 0.48, -8); c.lineTo(headRx * 0.28, -17);
        c.lineTo(2, -6); c.lineTo(-headRx * 0.25, -16); c.lineTo(-headRx * 0.55, -7);
        c.quadraticCurveTo(-headRx * 0.85, -14, -(headRx + 1.5), -3);
        c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(0, -44); c.quadraticCurveTo(8, -59, 19, -51); c.stroke();
        if (hairStyle === 'spiky') {
          c.beginPath(); c.moveTo(-12, -42); c.quadraticCurveTo(-22, -56, -30, -46); c.stroke();
        }
      } else {
        c.beginPath();
        c.arc(0, -1, headRx + 1, Math.PI * 0.95, Math.PI * 2.05);
        c.quadraticCurveTo(headRx * 0.65, -12, headRx * 0.2, -12); c.quadraticCurveTo(2, -16, -2, -22);
        c.quadraticCurveTo(-headRx * 0.22, -12, -headRx * 0.7, -9); c.quadraticCurveTo(-headRx * 0.92, -7, -(headRx + 1), -1);
        c.closePath(); c.fill(); c.stroke();
      }

      drawFace(c, emotion, t, { view, lookX, lookY, squint, seed });
    }

    c.lineCap='round';
    c.strokeStyle='rgba(255,208,158,0.42)'; c.lineWidth=2.5;
    c.beginPath(); c.arc(0, -1, headRx-6, 3.78, 4.19); c.stroke();
    c.strokeStyle='rgba(255,224,204,0.56)';
    c.beginPath(); c.arc(0, -1, headRx-10, 3.87, 4.09); c.stroke();
    drawHat(c, hat, view);
    c.restore();
    c.restore();
  }

  function drawBoyRaw(c, opts = {}) { return drawChibiRaw(c, { gender: 'boy', ...opts }); }
  function drawGirlRaw(c, opts = {}) { return drawChibiRaw(c, { gender: 'girl', ...opts }); }
  function drawChibiSticker(targetCtx, x, y, scale, opts = {}) {
    drawAsSticker(targetCtx, x, y, scale, opts.borderPx, (sc) => drawChibiRaw(sc, opts), {
      flip: opts.flip, sq: opts.sq, rot: opts.rot, dy: opts.dy, alpha: opts.alpha,
      shadow: opts.shadow ?? true, depth: opts.depth ?? 'mg', tone: opts.tone ?? null,
      borderCol: opts.borderCol ?? '#f8f5ee', shadowY: opts.shadowY ?? 102,
    });
  }

  /** World-space anchor query for accurate prop/contact binding and QA checks. */
  function anchors(x, y, scale = 1, opts = {}) {
    const flip = opts.flip ? -1 : 1;
    const sq = opts.sq || 0, dy = opts.dy || 0, rot = opts.rot || 0;
    const sx = flip * scale * (1 + sq * 0.42);
    const sy = scale * (1 - sq * 0.62);
    const cr = Math.cos(rot), sr = Math.sin(rot);
    const sitDrop = opts.pose === 'sit' ? ((opts.seatY ?? 62) - 56) : (opts.pose === 'kneel' ? 12 : 0);
    const pt = (lx, ly) => {
      const tx = lx * sx, ty = ly * sy;
      return { x: x + tx * cr - ty * sr, y: y + dy + tx * sr + ty * cr };
    };
    const torsoW = opts.view === 'side' ? 0.72 : (opts.view === 'q' ? 0.90 : 1.0);
    return {
      head: pt(0, -47 + sitDrop),
      top: pt(0, -86 + sitDrop),
      hip: pt(0, 56 + sitDrop),
      bottom: pt(0, 98 + sitDrop),
      footL: pt(-14 * torsoW, 96 + sitDrop),
      footR: pt(14 * torsoW, 96 + sitDrop),
      handL: pt(-34 * torsoW, 38 + sitDrop),
      handR: opts.contact && opts.contact.x!=null ? pt(opts.contact.x,opts.contact.y) : pt(38 * torsoW, opts.pose === 'reach' ? 4 + sitDrop : 38 + sitDrop),
    };
  }

  function drawCharacterSheet(ctx, W, H) {
    ctx.fillStyle = '#f4eee2';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#332b27';
    ctx.font = '700 26px "Songti SC", "STSong", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Storybook Chibi Rig v3 · 4 Key Views (front / q / side / back) · 13 Emotions · 14 Poses · Custom Outfits', W / 2, 42);

    // Row 1: 4 Drawn Key Views (Boy & Girl turning)
    const viewsRow = [
      { label: 'front', opts: { gender: 'boy', view: 'front', emotion: 'happy', outfit: 'jacket', outfitCol: '#69a2d4', hat: 'cap', scarf: false } },
      { label: 'q (3/4 view)', opts: { gender: 'boy', view: 'q', emotion: 'excited', pose: 'walk', outfit: 'jacket', outfitCol: '#69a2d4', hat: 'cap', scarf: false, t: 0.4 } },
      { label: 'side (profile run)', opts: { gender: 'girl', view: 'side', emotion: 'happy', pose: 'run', outfit: 'summer_dress', outfitCol: '#f8d578', hairStyle: 'ponytail', hat: 'sunhat', scarf: false, t: 0.35 } },
      { label: 'back', opts: { gender: 'girl', view: 'back', emotion: 'smile', outfit: 'summer_dress', outfitCol: '#f8d578', hairStyle: 'ponytail', hat: 'bow', scarf: false } },
    ];
    viewsRow.forEach((card, i) => {
      const cx = 175 + i * 310, cy = 205;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.beginPath(); ctx.roundRect(cx - 135, cy - 122, 270, 244, 18); ctx.fill();
      drawChibiSticker(ctx, cx, cy - 10, 0.80, card.opts);
      ctx.fillStyle = '#3f3631'; ctx.font = '600 16px "Songti SC", Georgia, sans-serif';
      ctx.fillText(card.label, cx, cy + 106);
    });

    // Row 2: Grounded Poses, Depth Tiers & Props
    const emoRow = [
      { label: 'Sit (q · fg)', opts: { gender: 'girl', view: 'q', pose: 'sit', emotion: 'smile', outfit: 'summer_dress', outfitCol: '#f8d578', hairStyle: 'ponytail', hat: 'bow', scarf: false, depth: 'fg', t: 0.5 } },
      { label: 'Sing · Guitar (mg)', opts: { gender: 'boy', view: 'q', pose: 'stand', emotion: 'sing', outfit: 'school', outfitCol: '#4c5f7c', accentCol: '#d9695f', prop: 'guitar', scarf: false, depth: 'mg', t: 0.8 } },
      { label: 'Kneel (q · mg)', opts: { gender: 'boy', view: 'q', pose: 'kneel', emotion: 'cry', outfit: 'hoodie', outfitCol: '#7b8fa8', scarf: false, depth: 'mg', t: 0.5 } },
      { label: 'Reach (q · bg + tone)', opts: { gender: 'girl', view: 'q', pose: 'reach', emotion: 'surprised', outfit: 'coat', outfitCol: '#efe8da', scarf: true, hairStyle: 'bob', depth: 'bg', tone: 'rgba(120,140,175,0.16)', t: 0.7 } },
    ];
    emoRow.forEach((card, i) => {
      const cx = 175 + i * 310, cy = 505;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.beginPath(); ctx.roundRect(cx - 135, cy - 135, 270, 270, 18); ctx.fill();
      drawChibiSticker(ctx, cx, cy - 10, 0.80, card.opts);
      ctx.fillStyle = '#3f3631'; ctx.font = '600 16px "Songti SC", Georgia, sans-serif';
      ctx.fillText(card.label, cx, cy + 120);
    });
  }

  return {
    drawAsSticker, drawBoyRaw, drawGirlRaw, drawChibiRaw, drawChibiSticker, drawCharacterSheet,
    spinView, turn, jump, take, stroll, emotions, anchors, gesture, actAfter,
  };
})();
