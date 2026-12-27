/**
 * climax_fx.js: Emotion-aware climax centerpiece typography & visual bursts.
 *
 * - climaxImpact(c, t, cfg): High-energy / upbeat / comedic-dramatic climax!
 *   Slams the song's own climax lyric keywords onto center-screen one-by-one on the beat
 *   with elastic bounce, chunky cartoon ink outline + white sticker halo, comic speed
 *   burst, and optional English punchline. (Always pick real words from the song!)
 * - climaxPoetry(c, t, cfg): Gentle / healing / lyrical climax!
 *   Warm watercolor-bloom centerpiece where poetic Chinese & English lines drift
 *   and breathe softly without jarring impact shakes.
 * - radialSpeedLines(c, cx, cy, t, col, alpha): Manga focus lines for high arousal.
 */
(() => {
  const CJK_QFONT = '"Hannotate SC", "Wawati SC", "Yuanti SC", "Ma Shan Zheng", "Kaiti SC", "PingFang SC", cursive, sans-serif';
  const CJK_POET = '"Kaiti SC", "STKaiti", "Songti SC", "STSong", serif';
  const EN_QFONT = '"Shantell Sans", "Permanent Marker", "Comic Sans MS", cursive';

  function radialSpeedLines(c, cx, cy, t, col = '#2B2233', alpha = 0.22, innerR = 320, count = 34) {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = col;
    const boil = Math.floor(t * 12);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (hash(i * 19 + boil) - 0.5) * 0.04;
      const r0 = innerR + hash(i * 31 + boil) * 90;
      const r1 = 1400;
      const w0 = 2 + hash(i * 7) * 5;
      const w1 = 14 + hash(i * 11) * 18;
      const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      c.beginPath();
      c.moveTo(cx + ca * r0 - px * w0, cy + sa * r0 - py * w0);
      c.lineTo(cx + ca * r1 - px * w1, cy + sa * r1 - py * w1);
      c.lineTo(cx + ca * r1 + px * w1, cy + sa * r1 + py * w1);
      c.lineTo(cx + ca * r0 + px * w0, cy + sa * r0 + py * w0);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  /**
   * High-energy center-screen one-by-one beat-synced character slam.
   * Always populate `items` from the target song's own climax lyrics/keywords!
   * cfg = {
   *   items: [{ ch: '奔', at: 3.25, col: '#F4B63A' }, { ch: '向', at: 3.58 }, ...],
   *   end: 5.10,
   *   en: 'INTO THE GOLDEN SKY!',
   *   y: 430,
   *   size: 168,
   *   speedLines: true,
   * }
   */
  function climaxImpact(c, t, cfg) {
    if (!cfg || !cfg.items || !cfg.items.length) return;
    const firstAt = cfg.items[0].at;
    const endAt = cfg.end;
    if (t < firstAt || t > endAt) return;

    const fadeOut = 1 - ease(seg(t, endAt - 0.24, endAt));
    if (fadeOut <= 0.01) return;

    const cx = cfg.x ?? W / 2;
    const cy = cfg.y ?? 360;
    const size = cfg.size ?? 138;
    const stepX = cfg.gap ?? size * 1.08;
    const n = cfg.items.length;
    const startX = cx - ((n - 1) * stepX) / 2;

    // Optional radial comic speed lines (disabled by default; enable explicitly for comic/fierce accents)
    if (cfg.speedLines === true && !window.NO_DECOR) {
      radialSpeedLines(c, cx, cy, t, cfg.lineCol || PAL.ink, 0.14 * fadeOut, 300, 28);
    }

    // Check recent hit for micro-impact burst sparkles
    c.save();
    c.globalAlpha = fadeOut;
    for (let i = 0; i < n; i++) {
      const it = cfg.items[i];
      if (t < it.at) continue;
      const age = t - it.at;
      const pop = age < 0.28 ? backOut(age / 0.28) : 1 + Math.sin(age * 16) * 0.03 * Math.exp(-age * 3);
      const tilt = (it.rot ?? ((i % 2 === 0 ? -1 : 1) * 0.12)) + Math.sin(age * 18) * 0.05 * Math.exp(-age * 3.5);
      const x = startX + i * stepX;
      const y = cy + (i % 2 === 0 ? -10 : 12);

      // Burst rays right on slam (first 0.35s; disabled under --no-decor)
      if (age < 0.35 && !window.NO_DECOR) {
        const bp = age / 0.35;
        c.save();
        c.translate(x, y);
        c.globalAlpha = (1 - bp) * 0.85 * fadeOut;
        c.strokeStyle = it.burstCol || '#FFF5E2';
        c.lineWidth = 7 * (1 - bp * 0.5);
        c.lineCap = 'round';
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + i * 0.4;
          const r0 = 60 + bp * 55;
          const r1 = 92 + bp * 95;
          c.beginPath();
          c.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          c.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          c.stroke();
        }
        c.restore();
      }

      // Chunky Q-sticker character: soft shadow -> wide cream die-cut sticker halo -> thick dark ink stroke -> vivid fill
      c.save();
      c.translate(x, y);
      c.rotate(tilt);
      c.scale(pop, pop);
      c.font = `900 ${size}px ${CJK_QFONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineCap = 'round';

      // Sticker drop shadow
      c.save();
      c.shadowColor = 'rgba(32, 24, 42, 0.38)';
      c.shadowBlur = 18;
      c.shadowOffsetY = 10;
      c.lineWidth = size * 0.24;
      c.strokeStyle = PAL.cream;
      c.strokeText(it.ch, 0, 0);
      c.restore();

      // Thick cartoon ink border
      c.lineWidth = size * 0.13;
      c.strokeStyle = PAL.ink;
      c.strokeText(it.ch, 0, 0);

      // Vibrant warm fill
      c.fillStyle = it.col || (i % 2 === 0 ? '#F4B63A' : '#EF7B5A');
      c.fillText(it.ch, 0, 0);

      // Cute top-left glossy highlight dot
      c.fillStyle = 'rgba(255, 255, 255, 0.45)';
      c.beginPath();
      c.ellipse(-size * 0.18, -size * 0.24, size * 0.08, size * 0.045, -0.5, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // English punchline sticker ribbon underneath once all items have popped
    const lastAt = cfg.items[n - 1].at;
    if (cfg.en && t >= lastAt + 0.08) {
      const eAge = t - (lastAt + 0.08);
      const ePop = backOut(clamp(eAge / 0.26));
      const ey = cy + size * 0.72;
      c.save();
      c.translate(cx, ey);
      c.rotate(-0.025);
      c.scale(ePop, ePop);
      c.font = `800 40px ${EN_QFONT}`;
      const tw = c.measureText(cfg.en).width + 64;
      c.fillStyle = PAL.ink;
      c.strokeStyle = PAL.cream;
      c.lineWidth = 6;
      c.beginPath();
      c.roundRect(-tw / 2, -30, tw, 60, 18);
      c.fill();
      c.stroke();
      c.fillStyle = PAL.ochre;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(cfg.en, 0, 2);
      c.restore();
    }
    c.restore();
    if (window.SubtitleBus) {
      const boxW = n * stepX;
      window.SubtitleBus.push({ x: cx - boxW / 2, y: cy - size * 0.65, w: boxW, h: cfg.en ? size * 1.65 : size * 1.3, kind: 'climax', text: cfg.items.map(i => i.ch).join('') });
    }
  }

  /**
   * Gentle / healing / lyrical climax centerpiece (breathing poetic reveal).
   * cfg = { start, end, zh, en, y, col }
   */
  function climaxPoetry(c, t, cfg) {
    if (!cfg || t < cfg.start || t > cfg.end) return;
    const fi = easeOut(seg(t, cfg.start, cfg.start + 0.55));
    const fo = 1 - ease(seg(t, cfg.end - 0.55, cfg.end));
    const a = clamp(Math.min(fi, fo));
    if (a <= 0.01) return;

    const cy = cfg.y ?? 340;
    const driftY = lerp(20, -6, easeOut(seg(t, cfg.start, cfg.end)));

    c.save();
    c.globalAlpha = a;
    c.translate(W / 2, cy + driftY);

    // Soft warm breathing aura behind poetic text
    const aura = c.createRadialGradient(0, 0, 20, 0, 0, 420);
    aura.addColorStop(0, 'rgba(255, 244, 212, 0.28)');
    aura.addColorStop(1, 'rgba(255, 244, 212, 0)');
    c.fillStyle = aura;
    c.beginPath(); c.ellipse(0, 0, 420, 120, 0, 0, Math.PI * 2); c.fill();

    // Chinese poetic line with gentle ink shadow
    c.font = `700 84px ${CJK_POET}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineWidth = 10;
    c.strokeStyle = 'rgba(34, 28, 48, 0.55)';
    c.strokeText(cfg.zh, 0, -18);
    c.fillStyle = cfg.col || PAL.cream;
    c.fillText(cfg.zh, 0, -18);

    if (cfg.en) {
      c.font = `italic 600 34px ${EN_QFONT}`;
      c.lineWidth = 6;
      c.strokeStyle = 'rgba(34, 28, 48, 0.52)';
      c.strokeText(cfg.en, 0, 48);
      c.fillStyle = '#F7DFB2';
      c.fillText(cfg.en, 0, 48);
    }
    c.restore();
    if (window.SubtitleBus) {
      window.SubtitleBus.push({ x: W / 2 - 420, y: cy + driftY - 72, w: 840, h: cfg.en ? 156 : 110, kind: 'climax', text: cfg.zh });
    }
  }

  window.ClimaxFX = { radialSpeedLines, climaxImpact, climaxPoetry };
})();
