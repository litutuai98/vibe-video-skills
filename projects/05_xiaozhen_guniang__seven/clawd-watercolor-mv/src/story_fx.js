/**
 * story_fx.js: Reusable Environment-Interaction, Reflection, Comic-Bubble & Diegetic-Transition
 * Toolkit for clawd-watercolor-mv (WEBGL p5.brush + Canvas 2D compositor bridge).
 *
 * Uses a dedicated offscreen 2D buffer (`_fxG`) flushed into the WebGL p5.brush stage with
 * automatic camera (`CAM`) projection, so 2D effects (ripples, tinted glass reflections, comic
 * thought bubbles, footprints, wave wipes, bubble walls) layer cleanly at the exact paint order
 * UNDER paper grain and subtitles!
 */
(() => {
  let _fxG = null;
  function getFxG() {
    if (!_fxG) { _fxG = createGraphics(W, H); _fxG.pixelDensity(1); }
    return _fxG;
  }

  /**
   * Draw crisp Canvas 2D art at the exact current Z-order of the p5.brush WebGL scene.
   * Respects the active `camBegin(...)` camera transform unless `screen = true`.
   * Set `additive = true` to composite with WebGL `blendMode(ADD)` (for localized light pools).
   */
  function draw2D(fn, screen = false, additive = false) {
    if(Pigment.ctx) {
      const c=Pigment.ctx; c.save();
      if(screen)c.resetTransform(); if(additive)c.globalCompositeOperation="lighter";
      fn(c); c.restore(); return;
    }
    const g = getFxG();
    g.clear();
    const c = g.drawingContext;
    c.save();
    if (CAM && !screen) {
      c.translate(W / 2, H / 2);
      if (CAM.rot) c.rotate(CAM.rot);
      c.scale(CAM.zoom, CAM.zoom);
      c.translate(-CAM.cx, -CAM.cy);
    }
    fn(c);
    c.restore();
    flushBrush();
    push();
    resetMatrix();
    translate(-W / 2, -H / 2);
    if (additive) blendMode(ADD);
    image(g, 0, 0);
    if (additive) blendMode(BLEND);
    pop();
  }

  /**
   * Draws a hand-painted watercolor reflection below `yShore` by vertically mirroring `drawFn()`
   * in p5.brush space, clipping cleanly below `yShore`, then glazing a translucent veil over it.
   */
  function drawWaterReflection(yShore, drawFn, opts = {}) {
    const {
      veilCol = 'rgba(200, 165, 146, 0.56)',
      shimmerCol = 'rgba(255, 232, 186, 0.34)',
      squash = 0.80,
      fade = 1.0,
    } = opts;
    push();
    translate(0, yShore * (1 + squash));
    scale(1, -squash);
    drawFn();
    pop();
    draw2D((c) => {
      c.fillStyle = veilCol;
      c.globalAlpha = clamp(1 - fade * 0.45, 0.25, 0.92);
      c.fillRect(-300, yShore, W + 600, H - yShore + 300);
      c.globalAlpha = 1;
      c.fillStyle = shimmerCol;
      for (let i = 0; i < 8; i++) {
        const ry = yShore + 16 + i * 32;
        const rw = 240 + (i % 3) * 160;
        const rx = W * 0.5 - rw * 0.5 + Math.sin(T * 2.4 + i * 1.1) * 32;
        c.fillRect(rx, ry, rw, 5);
      }
    });
  }

  /**
   * Draws a rising tinted glass window pane at world rectangle (x, y, w, h), optionally
   * reflecting a custom 2D silhouette inside the glass plus crisp diagonal glare streaks.
   */
  function drawGlassReflection(x, y, w, h, drawInner2D, opts = {}) {
    const { glassCol = 'rgba(22, 30, 48, 0.78)', glareAlpha = 0.24 } = opts;
    draw2D((c) => {
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      c.fillStyle = glassCol;
      c.fillRect(x, y, w, h);
      if (drawInner2D) drawInner2D(c, x, y, w, h);
      c.globalAlpha = glareAlpha;
      c.strokeStyle = '#EAF3FF';
      c.lineWidth = 10;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + w * 0.22, y + h * 0.12); c.lineTo(x + w * 0.08, y + h * 0.52);
      c.moveTo(x + w * 0.34, y + h * 0.12); c.lineTo(x + w * 0.24, y + h * 0.40);
      c.stroke();
      c.restore();
    });
  }

  function drawRipple(x, y, age, maxR = 220, col = '#FFF4D8') {
    if (age <= 0 || age >= 2.4) return;
    draw2D((c) => {
      c.strokeStyle = col;
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const p = clamp((age - k * 0.22) / 1.45);
        if (p <= 0 || p >= 1) continue;
        c.globalAlpha = (1 - p) * 0.78;
        c.lineWidth = lerp(6, 1.8, p);
        c.beginPath();
        c.ellipse(x, y, lerp(18, maxR, easeOut(p)), lerp(7, maxR * 0.24, easeOut(p)), 0, 0, Math.PI * 2);
        c.stroke();
      }
    });
  }

  function drawFootprints(pts, eraseBeforeX = -9999, col = 'rgba(116, 82, 66, 0.62)') {
    draw2D((c) => {
      c.fillStyle = col;
      for (const [fx, fy, appearAt] of pts) {
        if (T < (appearAt || 0)) continue;
        if (fx < eraseBeforeX) continue;
        c.beginPath(); c.ellipse(fx - 9, fy, 10, 5, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(fx + 9, fy + 6, 10, 5, 0, 0, Math.PI * 2); c.fill();
      }
    });
  }

  function drawSpeechBubble(x, y, kind = 'question', opts = {}) {
    const { scale = 1, alpha = 1, drawInner = null } = opts;
    if (alpha <= 0.02 || scale <= 0.02) return;
    draw2D((c) => {
      c.globalAlpha = alpha;
      c.translate(x, y);
      c.scale(scale, scale);

      if (kind === 'question') {
        c.font = '900 84px "Shantell Sans", "Comic Sans MS", cursive';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = PAL.ink;
        c.strokeText('?', 0, 0);
        c.fillStyle = '#7DC4F2';
        c.fillText('?', 0, 0);
      } else if (kind === 'memory') {
        c.fillStyle = '#FFF6DF'; c.strokeStyle = PAL.ink; c.lineWidth = 4.5;
        c.beginPath(); c.arc(-22, 88, 12, 0, Math.PI * 2); c.fill(); c.stroke();
        c.beginPath(); c.arc(-10, 62, 17, 0, Math.PI * 2); c.fill(); c.stroke();
        c.save();
        c.shadowColor = 'rgba(255, 224, 138, 0.78)'; c.shadowBlur = 24;
        c.beginPath(); c.arc(0, -18, 92, 0, Math.PI * 2); c.fill(); c.stroke();
        c.restore();
        if (drawInner) {
          c.save();
          c.beginPath(); c.arc(0, -18, 84, 0, Math.PI * 2); c.clip();
          drawInner(c);
          c.restore();
        }
      } else {
        c.fillStyle = '#FFF7E8'; c.strokeStyle = PAL.ink; c.lineWidth = 4.2;
        c.beginPath(); c.roundRect(-54, -40, 108, 72, 22); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-12, 30); c.lineTo(-28, 54); c.lineTo(10, 30); c.closePath(); c.fill(); c.stroke();
        if (kind === 'heart') {
          c.fillStyle = '#EC6880';
          c.beginPath();
          c.moveTo(0, 12); c.bezierCurveTo(-24, -4, -18, -24, 0, -10);
          c.bezierCurveTo(18, -24, 24, -4, 0, 12); c.fill();
        } else if (kind === 'rejected') {
          c.strokeStyle = '#9C94A2'; c.lineWidth = 5; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-24, -4); c.lineTo(24, -4); c.stroke();
        }
      }
    });
  }

  function drawDizzyStars(x, y, t, r = 74) {
    if (window.NO_DECOR) return;
    draw2D((c) => {
      c.translate(x, y);
      for (let i = 0; i < 3; i++) {
        const a = t * 5.2 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * r, sy = Math.sin(a) * (r * 0.34);
        c.save(); c.translate(sx, sy); c.rotate(t * 4 + i);
        c.fillStyle = '#FAD456'; c.strokeStyle = PAL.ink; c.lineWidth = 3;
        c.beginPath();
        for (let k = 0; k < 10; k++) {
          const ra = (k / 10) * Math.PI * 2;
          const rr = k % 2 === 0 ? 15 : 7;
          if (k === 0) c.moveTo(Math.cos(ra) * rr, Math.sin(ra) * rr);
          else c.lineTo(Math.cos(ra) * rr, Math.sin(ra) * rr);
        }
        c.closePath(); c.fill(); c.stroke();
        c.restore();
      }
    });
  }

  /** Diegetic crashing ocean wave foam wiping across the screen (p in [0..1]). */
  function waveWashWipe(p, col = '#EBF5FA') {
    p = clamp(p);
    if (p <= 0.01 || p >= 0.99) return;
    const cov = Math.sin(p * Math.PI);
    const topY = lerp(H + 140, -160, easeOut(cov));
    draw2D((c) => {
      c.fillStyle = col;
      c.strokeStyle = PAL.ink;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(-80, H + 120);
      c.lineTo(-80, topY);
      for (let x = -80; x <= W + 120; x += 130) {
        c.quadraticCurveTo(x + 65, topY - 80 - Math.sin(x * 0.02 + p * 8) * 24, x + 130, topY);
      }
      c.lineTo(W + 120, H + 120);
      c.closePath();
      c.fill(); c.stroke();
    }, true);
  }

  /** Diegetic underwater wall of rising giant bubbles wiping the screen (p in [0..1]). */
  function bubbleWallWipe(p, col = '#D2EEF8') {
    p = clamp(p);
    if (p <= 0.01 || p >= 0.99) return;
    const baseY = lerp(H + 380, -440, ease(p));
    draw2D((c) => {
      for (let i = 0; i < 20; i++) {
        const bx = (i % 5) * 440 + (Math.floor(i / 5) % 2) * 200 + 60;
        const by = baseY + Math.floor(i / 5) * 210 + Math.sin(i * 3.1) * 45;
        const r = 170 + (i % 3) * 42;
        c.fillStyle = col;
        c.strokeStyle = '#31425C';
        c.lineWidth = 4.5;
        c.beginPath(); c.arc(bx, by, r, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255, 255, 255, 0.54)';
        c.beginPath(); c.ellipse(bx - r * 0.32, by - r * 0.34, r * 0.22, r * 0.12, -0.5, 0, Math.PI * 2); c.fill();
      }
    }, true);
  }

  /**
   * Parent-Child Spatial Anchor (Pillar 7): computes exact world { x, y, rot } for a prop, rider,
   * or bubble bound to a moving/rotating parent { x, y, rot, scale, flip }.
   */
  function anchorTo(parent, ox = 0, oy = 0, rotOffset = 0) {
    const px = parent.x || 0, py = parent.y || 0;
    const sc = parent.scale ?? 1, flip = parent.flip ? -1 : 1, r = parent.rot || 0;
    const lx = ox * sc * flip, ly = oy * sc;
    const cr = Math.cos(r), sr = Math.sin(r);
    return { x: px + lx * cr - ly * sr, y: py + lx * sr + ly * cr, rot: r + rotOffset * flip };
  }

  /** Damped Follow-Through / Secondary Action spring helper (Pillar 6). */
  function followSpring(t, t0, amp = 1, k = 6, w = 16) {
    return t < t0 ? 0 : amp * Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
  }

  /** Curved arc trajectory between p0=[x0,y0] and p1=[x1,y1] peaking h px upward (Pillar 6). */
  function arcMove(p0, p1, h, k, easeFn = ease) {
    const e = easeFn(clamp(k));
    return [lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e) - h * 4 * e * (1 - e)];
  }

  /** Height-aware grounded contact shadow that shrinks and softens as liftH increases (Pillar 7). */
  function contactShadow(x, y, rx, ry, liftH = 0, col = PAL.ink) {
    const f = clamp(1 - Math.max(0, liftH) * 0.0032, 0.35, 1);
    paint(ellPts(x, y, rx * f, ry * f, 20), {
      fill: col, fillOp: Math.round(92 * f), bleed: 0.22, tex: 0.28, border: 0.1, ink: null,
    });
  }

  /**
   * True Physical Window / Doorway Occlusion for p5.brush (Art Direction Rule 5):
   * Paints interior fill + full hand-painted `drawInside()` (e.g., clawd + interior details),
   * masks any overflow cleanly with the surrounding exterior wall panels (`wallCol`), overlays
   * diagonal glass reflections, and strokes a bold hand-inked rounded frame (`rrPts`).
   */
  function clipWindow(x, y, w, h, r, drawInside, opts = {}) {
    const {
      interiorCol = '#7A6752',
      wallCol = '#856046',
      wallBounds = [-200, -200, W + 400, H + 400],
      frameCol = PAL.ink,
      frameSw = 2.0,
      glassGlare = true,
      boilKey = 'win',
    } = opts;
    boilSeed(boilKey + '_in');
    paint(rrPts(x, y, w, h, r, 1), { wash: interiorCol, ink: null });
    if (drawInside) drawInside();

    // Mask overflow outside (x, y, w, h) cleanly using 4 seamless exterior wall bands
    const [bx, by, bw, bh] = wallBounds;
    boilSeed(boilKey + '_mask');
    if (y > by) paint(rectPts(bx, by, bw, y - by + 2), { wash: wallCol, ink: null });
    if (y + h < by + bh) paint(rectPts(bx, y + h - 2, bw, (by + bh) - (y + h) + 2), { wash: wallCol, ink: null });
    if (x > bx) paint(rectPts(bx, y - 2, x - bx + 2, h + 4), { wash: wallCol, ink: null });
    if (x + w < bx + bw) paint(rectPts(x + w - 2, y - 2, (bx + bw) - (x + w) + 2, h + 4), { wash: wallCol, ink: null });

    // Subtle glass reflection streaks inside opening
    if (glassGlare) {
      draw2D((c) => {
        c.save();
        c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
        c.fillStyle = 'rgba(255, 248, 232, 0.14)';
        c.beginPath();
        c.moveTo(x + w * 0.12, y); c.lineTo(x + w * 0.30, y);
        c.lineTo(x + w * 0.06, y + h); c.lineTo(x - w * 0.06, y + h);
        c.closePath(); c.fill();
        c.beginPath();
        c.moveTo(x + w * 0.36, y); c.lineTo(x + w * 0.42, y);
        c.lineTo(x + w * 0.18, y + h); c.lineTo(x + w * 0.12, y + h);
        c.closePath(); c.fill();
        c.restore();
      });
    }

    // Crisp hand-drawn outer window frame
    boilSeed(boilKey + '_fr');
    paint(rrPts(x, y, w, h, r, 1.5), { ink: frameCol, sw: frameSw });
  }

  /** Perspective floor slab joints / deck planks using delicate `inkfine` strokes (Art Direction Rule 3). */
  function drawFloorPerspective(yTop, yBot, count = 9, col = '#4A3F3B', sw = 0.65, key = 'flr') {
    boilSeed('flr_' + key);
    const vpX = W * 0.5;
    for (let i = 0; i <= count; i++) {
      const f = i / count;
      const xTop = lerp(-120, W + 120, f);
      const xBot = vpX + (xTop - vpX) * 1.48;
      inkLine([[xTop, yTop], [xBot, yBot]], sw, col, 'inkfine', 0);
    }
  }

  /** Layered translucent bleeding watercolor cloud bank across horizon/night sky (Art Direction Rule 4). */
  function drawCloudBank(yBase, col = '#464F84', opts = {}) {
    const { count = 7, amp = 95, fillOp = 95, seed = 'cb' } = opts;
    boilSeed('cb_' + seed);
    for (let i = 0; i < count; i++) {
      const cx = lerp(-80, W + 80, i / Math.max(1, count - 1)) + Math.sin(i * 2.3) * 45;
      const rx = 185 + (i % 3) * 75;
      const ry = amp + (i % 2) * 38;
      paint(ellPts(cx, yBase + (i % 2) * 24, rx, ry, 20, 8), {
        fill: col, fillOp, bleed: 0.35, tex: 0.45, border: 0.25, ink: null,
      });
    }
  }

  /** Subtle vertical vintage sepia film-grain scratch lines for memory chapters. */
  function drawFilmScratches(t, alpha = 0.16) {
    if (window.NO_DECOR) return;
    draw2D((c) => {
      const f = Math.floor(t * 12);
      c.strokeStyle = `rgba(110, 82, 54, ${alpha})`;
      c.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const sx = hash(f * 7 + i * 31) * W;
        c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx + (hash(f + i) - 0.5) * 6, H); c.stroke();
      }
      c.fillStyle = `rgba(92, 68, 44, ${alpha * 1.2})`;
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.arc(hash(f * 13 + i * 19) * W, hash(f * 23 + i * 11) * H, 2 + (i % 3), 0, Math.PI * 2);
        c.fill();
      }
    }, true);
  }

  /**
   * Subdivides polygon edges and adds subtle boil-stable organic hand-drawn wobble so walls, roofs,
   * and props avoid sterile vector rectangles (Art Direction Rule 1).
   */
  function organicPoly(pts, amp = 4.5, seed = 'op', subdiv = 2) {
    if (!pts || pts.length < 3) return pts || [];
    let s = 0;
    for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) | 0;
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      for (let k = 0; k < subdiv; k++) {
        const f = k / subdiv;
        const n = (hash(s * 0.13 + i * 19.7 + k * 7.3) - 0.5) * 2 * amp;
        const edgeFade = k === 0 ? 0.55 : 1.0;
        out.push([lerp(a[0], b[0], f) + nx * n * edgeFade, lerp(a[1], b[1], f) + ny * n * edgeFade]);
      }
    }
    return out;
  }

  /**
   * Hand-drawn subtly bowed organic stroke replacing ruler-straight lines, with optional pressure
   * variation or delicate mid-stroke break (Art Direction Rules 1 & 4).
   */
  function wobbleLine(x0, y0, x1, y1, sw = 1.1, col = PAL.ink, opts = {}) {
    const { bow = 3.5, steps = 5, brush = 'inkfine', seed = 'wl', gapAt = -1 } = opts;
    boilSeed('wl_' + seed);
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const segPts = [];
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const arc = Math.sin(f * Math.PI) * bow;
      const jitter = (i === 0 || i === steps) ? 0 : (hash(i * 17.3 + seed.length * 11) - 0.5) * bow * 0.85;
      segPts.push([lerp(x0, x1, f) + nx * (arc + jitter), lerp(y0, y1, f) + ny * (arc + jitter)]);
    }
    if (gapAt > 0 && gapAt < steps) {
      inkLine(segPts.slice(0, gapAt + 1), sw, col, brush, 0.3);
      inkLine(segPts.slice(gapAt + 1), sw * 0.85, col, brush, 0.3);
    } else {
      inkLine(segPts, sw, col, brush, 0.3);
    }
  }

  /**
   * Unifies characters and environment under a cohesive spatial atmosphere glaze (e.g., cool twilight
   * shadow cast or warm sunset tint), with an optional clear cutout around a warm lamp/sun light source
   * so characters visibly receive the space's actual light (Art Direction Rule 5).
   */
  function applyAmbientLight(tintCol = 'rgba(26, 32, 68, 0.22)', opts = {}) {
    const {
      lightX = null, lightY = null, lightR = 420,
      lightCol = 'rgba(255, 224, 150, 0.22)',
      screen = false,
    } = opts;
    draw2D((c) => {
      if (lightX != null && lightY != null) {
        const g = c.createRadialGradient(lightX, lightY, lightR * 0.12, lightX, lightY, lightR * 1.65);
        g.addColorStop(0, lightCol);
        g.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
        g.addColorStop(1, tintCol);
        c.fillStyle = g;
        c.fillRect(-300, -300, W + 600, H + 600);
      } else {
        c.fillStyle = tintCol;
        c.fillRect(-300, -300, W + 600, H + 600);
      }
    }, screen);
  }

  /**
   * Soft directional rim/side-light bloom uniting characters and foreground props with nearby lamps,
   * windows, sunsets, or moonlight (Art Direction Rule 5).
   */
  function drawRimLight(x, y, r = 190, col = '#FFE08A', alpha = 0.42) {
    if (window.NO_DECOR || alpha <= 0.01 || r < 2) return;
    glow(x, y, r, col, alpha);
  }

  /** Parallax horizontal mapping for multi-plane depth (far ~0.35, mid ~0.7, hero 1.0, fg ~1.4). */
  function parallaxX(x, factor = 0.5, camX = null) {
    const cx = camX ?? (CAM ? CAM.cx : (LAST_CAM ? LAST_CAM.cx : W * 0.5));
    return W * 0.5 + (x - W * 0.5) - (cx - W * 0.5) * factor;
  }

  /** Fast foreground occluder pass (trees, pillars, railings) scrolling across camera for depth. */
  function drawForegroundPass(fn, dx = 0, opts = {}) {
    if (!fn) return;
    draw2D((c) => {
      c.save();
      if (opts.alpha != null) c.globalAlpha *= opts.alpha;
      c.translate(dx, 0);
      fn(c, dx);
      c.restore();
    }, Boolean(opts.screen));
  }

  /** Localized event-driven light pool in world space (stage light, lamp, sunbeam, burst). */
  function drawLightPool(x, y, r, col = '#FFE29A', intensity = 0.65, opts = {}) {
    if (window.NO_DECOR || intensity <= 0.01 || r < 2) return;
    const { falloff = 2 } = opts;
    glow(x, y, r, col, clamp(intensity));
    if (opts.core !== false) {
      draw2D((c) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col);
        g.addColorStop(clamp(1 / (falloff + 1), 0.15, 0.7), 'rgba(255,255,255,0.14)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalAlpha = clamp(intensity * 0.48);
        c.fillStyle = g;
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      }, false, true);
    }
  }

  /** Additive light spill composited ON TOP of already-painted characters/surfaces so light touches them. */
  function applyLightResponse(x, y, r, col = '#FFE29A', intensity = 0.45) {
    if (window.NO_DECOR || intensity <= 0.01 || r < 2) return;
    draw2D((c) => {
      const g = c.createRadialGradient(x, y, r * 0.06, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(0.5, 'rgba(255,244,210,0.20)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalAlpha = clamp(intensity);
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }, false, true);
  }

  /** Soft watercolor/atmosphere blob (mist, wash bloom, soft light mass — prop-agnostic). */
  function drawSoftBlob(x, y, r, col = '#FFE4A0', opts = {}) {
    const { opacity = 0.5, lobes = 4, seed = 'blob' } = opts;
    if (opacity <= 0.01 || r < 2) return;
    boilSeed('sb_' + seed);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * TAU + hash(i * 17 + seed.length) * 1.1;
      const dist = r * (0.14 + hash(i * 29 + 3) * 0.24);
      const rx = r * (0.58 + hash(i * 11 + 7) * 0.34);
      const ry = r * (0.48 + hash(i * 19 + 5) * 0.32);
      paint(ellPts(x + Math.cos(a) * dist, y + Math.sin(a) * dist, rx, ry, 18, r * 0.06, a), {
        fill: col, fillOp: Math.round(clamp(opacity) * 200), bleed: 0.38, tex: 0.45, border: 0.2, ink: null,
      });
    }
  }

  /**
   * Generic physics-driven burst emitter (confetti, petals, splashes, sparks, dust, etc.).
   * Disabled automatically under `--no-decor` so motion audits measure true acting.
   */
  function emitBurst(spec, t = T) {
    if (window.NO_DECOR || !spec) return;
    const {
      at = 0, x = W / 2, y = H / 2, count = 24, shape = 'dot',
      spread = TAU, baseAngle = -Math.PI / 2, speed = 260, gravity = 320,
      delay = 0.35, life = 1.6, size = 12, rotSpeed = 3.5,
      colors = ['#FFE28A', '#F48FB1', '#8EC3E6', '#FFF5E2'],
      fade = 1.4, flip = false, glowAmt = 0, seed = 17, drawParticle = null,
    } = spec;
    if (t < at || t > at + delay + life + 0.5) return;
    const n = Math.min(60, Math.max(1, count));
    draw2D((c) => {
      for (let i = 0; i < n; i++) {
        const d0 = hash(seed * 31 + i * 7.1) * delay;
        const age = t - (at + d0);
        if (age < 0 || age > life) continue;
        const p = age / life;
        const a = baseAngle + (hash(seed * 13 + i * 19.3) - 0.5) * spread;
        const sp = speed * (0.45 + hash(seed * 23 + i * 11.7) * 0.85);
        const px = x + Math.cos(a) * sp * age;
        const py = y + Math.sin(a) * sp * age + 0.5 * gravity * age * age;
        const sz = size * (0.65 + hash(seed * 7 + i * 29.1) * 0.7) * (1 - p * 0.35);
        const alpha = Math.pow(clamp(1 - p), fade);
        const col = colors[i % colors.length];
        c.save();
        c.globalAlpha = alpha;
        c.translate(px, py);
        c.rotate(age * rotSpeed * (i % 2 ? 1 : -1) + i);
        if (flip) c.scale(Math.cos(age * 6 + i * 1.7), 1);
        if (drawParticle) {
          drawParticle(c, { i, age, p, sz, col, alpha });
        } else if (shape === 'petal') {
          c.fillStyle = col;
          c.beginPath(); c.ellipse(0, 0, sz, sz * 0.52, 0, 0, Math.PI * 2); c.fill();
        } else if (shape === 'confetti') {
          c.fillStyle = col;
          c.fillRect(-sz * 0.65, -sz * 0.35, sz * 1.3, sz * 0.7);
        } else if (shape === 'spark') {
          c.strokeStyle = col; c.lineWidth = Math.max(2, sz * 0.28); c.lineCap = 'round';
          c.beginPath(); c.moveTo(-sz, 0); c.lineTo(sz, 0); c.stroke();
        } else {
          c.fillStyle = col;
          c.beginPath(); c.arc(0, 0, sz * 0.5, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
    });
    if (glowAmt > 0.02) {
      const env = envelope(t, at, { attack: 0.14, hold: 0.18, decay: life * 0.85 });
      if (env > 0.02) glow(x, y, speed * 0.95, colors[0] || '#FFE28A', env * glowAmt);
    }
  }

  /** Generic planar mirror reflection (water, wet street, glass, polished floor). */
  function drawMirror(surfaceY, drawFn, opts = {}) {
    const {
      squash = 0.78, fade = 0.58, tint = 'rgba(180, 170, 180, 0.45)',
      shimmerCol = 'rgba(255, 240, 200, 0.24)', ripple = 0.5,
    } = opts;
    drawWaterReflection(surfaceY, drawFn, {
      squash,
      veilCol: tint,
      shimmerCol: ripple > 0.05 ? shimmerCol : 'rgba(0,0,0,0)',
      fade,
    });
  }

  /**
   * Universal world-space diegetic text API (signs, notes, sky typography, comic beats).
   * Uses real proportional `measureText()` advances + optional `maxWidth` auto-shrink so Latin,
   * CJK, and mixed text never overflow their container, and registers its screen bbox with SubtitleBus.
   */
  function drawWorldText(txt, x, y, size = 56, col = PAL.cream, opts = {}) {
    if (!txt) return { x, y, w: 0, h: 0 };
    const {
      font = '"Hannotate SC", "Ma Shan Zheng", "Kaiti SC", "Shantell Sans", cursive, sans-serif',
      weight = '800', stroke = PAL.ink, strokeW = size * 0.14, shadow = true,
      glowCol = null, glowR = size * 1.4, glowA = 0.45,
      rot = 0, vertical = false, spacing = vertical ? 1.08 : 1.04, maxWidth = null,
      align = 'center', wobble = 0.03, perChar = null, alpha = 1, screen = false,
    } = opts;
    const chars = [...String(txt)];
    let measuredW = size * chars.length;
    let measuredH = size * 1.25;
    if (glowCol && !window.NO_DECOR) glow(x, y, glowR, glowCol, glowA * alpha);
    draw2D((c) => {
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
      measuredW = vertical ? fitSize * 1.2 : totalSpan;
      measuredH = vertical ? totalSpan : fitSize * 1.25;
      const fitStrokeW = strokeW * (fitSize / Math.max(1, size));
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const stepV = fitSize * spacing;
      let cursorX = align === 'left' ? 0 : (align === 'right' ? -totalSpan : -totalSpan * 0.5);
      const startY = -totalSpan * 0.5 + stepV * 0.5;
      for (let i = 0; i < chars.length; i++) {
        const adv = advances[i];
        const mod = perChar ? (perChar(i, T) || {}) : {};
        const aC = mod.alpha ?? 1;
        const baseCx = vertical ? 0 : (cursorX + adv * 0.5);
        cursorX += adv;
        if (aC <= 0.01) continue;
        const cx = baseCx + (mod.dx || 0);
        const cy = (vertical ? startY + i * stepV : 0) + (mod.dy || 0);
        const wRot = (hash(BOILN * 19 + i * 7) - 0.5) * 2 * wobble + (mod.rot || 0);
        const sc = mod.scale ?? 1;
        c.save();
        c.globalAlpha *= aC;
        c.translate(cx, cy);
        if (wRot) c.rotate(wRot);
        if (sc !== 1) c.scale(sc, sc);
        if (shadow) { c.shadowColor = 'rgba(20, 18, 30, 0.36)'; c.shadowBlur = 10; c.shadowOffsetY = 4; }
        if (stroke && fitStrokeW > 0) { c.lineWidth = fitStrokeW; c.strokeStyle = stroke; c.strokeText(chars[i], 0, 0); }
        c.shadowColor = 'transparent';
        c.fillStyle = mod.col || col;
        c.fillText(chars[i], 0, 0);
        c.restore();
      }
      c.restore();
    }, screen);

    const [sx, sy] = screen ? [x, y] : toScreen(x, y, CAM);
    const z = screen || !CAM ? 1 : CAM.zoom;
    const ox = align === 'left' ? 0 : (align === 'right' ? -measuredW * z : -(measuredW * z) / 2);
    const screenBox = { x: sx + ox, y: sy - (measuredH * z) / 2, w: measuredW * z, h: measuredH * z, kind: 'world', text: String(txt) };
    if (window.SubtitleBus) window.SubtitleBus.push(screenBox);
    return screenBox;
  }

  window.StoryFX = {
    draw2D, anchorTo, followSpring, arcMove, contactShadow,
    clipWindow, drawFloorPerspective, drawCloudBank, drawFilmScratches,
    organicPoly, wobbleLine, applyAmbientLight, drawRimLight,
    parallaxX, drawForegroundPass, drawLightPool, applyLightResponse,
    drawSoftBlob, emitBurst, drawMirror, drawWorldText,
    drawWaterReflection, drawGlassReflection, drawRipple, drawFootprints,
    drawSpeechBubble, drawDizzyStars, waveWashWipe, bubbleWallWipe,
  };
  Object.assign(window, window.StoryFX);
})();
