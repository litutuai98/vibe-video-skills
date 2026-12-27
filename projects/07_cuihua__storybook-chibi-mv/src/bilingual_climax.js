/**
 * bilingual_climax.js (v2 — Single Reading Focus + SubtitleBus Deduplication):
 * Storybook Stylized Bilingual Subtitles + Selective Climax Centerpiece FX.
 * Coordinates bottom subtitles, CLIMAX_EVENTS, and StorybookFX.drawWorldText via `window.SubtitleBus`.
 */
window.StorybookClimax = (() => {
  const CJK_SERIF = '"Songti SC", "STSong", "Noto Serif SC", serif';
  const CJK_QFONT = '"Hannotate SC", "Wawati SC", "Yuanti SC", "PingFang SC", cursive, sans-serif';
  const EN_HAND = '"Marker Felt", "Bradley Hand", "Comic Sans MS", "Georgia", cursive';

  function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }
  function easeOutCubic(t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { t = clamp(t); const c1 = 1.65, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }

  const NO_SUB = new URLSearchParams(location.search).has('nosub');

  window.LYRICS_CONFIG = window.LYRICS_CONFIG || {};
  window.SubtitleBus = {
    boxes: [],
    avoidRects: [],
    SUB_Y: 720 - 88,
    SUB_BOTTOM: 720 - 28,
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
      const autoDedupe = Boolean(window.LYRICS_CONFIG && window.LYRICS_CONFIG.autoDedupe);
      if (!activeLine) return 'hidden';
      if (activeLine.carrier) return 'hidden';
      const evs = (climaxEvents || []).filter((e) => {
        const st = e.start ?? (e.items && e.items[0] ? e.items[0].at : 0);
        return t >= st - 0.10 && t <= (e.end ?? 0) + 0.10;
      });
      for (const ev of evs) {
        if (ev.suppressBottom === true || ev.type === 'world') return 'hidden';
        if (autoDedupe) {
          const txt = ev.zh ?? (ev.items ? ev.items.map((i) => i.ch).join('') : '');
          if (txt && this.overlap(txt, activeLine.zh) >= 0.6) return 'en_only';
        }
      }
      if (autoDedupe) {
        for (const b of this.boxes) {
          if (b.kind === 'world' && b.text && this.overlap(b.text, activeLine.zh) >= 0.6) return 'en_only';
        }
      }
      return 'full';
    },
  };

  function drawEnglishWashi(c, W, H, text, alpha) {
    if (!text) return;
    const ey = H - 30;
    c.save();
    c.globalAlpha = alpha;
    c.translate(W / 2, ey);
    c.font = `600 16px ${EN_HAND}`;
    const ew = Math.min(W - 140, c.measureText(text).width + 32);
    c.shadowColor = 'rgba(24, 26, 40, 0.22)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
    c.fillStyle = 'rgba(248, 241, 228, 0.90)';
    c.strokeStyle = 'rgba(255, 255, 255, 0.90)'; c.lineWidth = 1.4;
    c.beginPath(); c.roundRect(-ew / 2, -13, ew, 26, 7); c.fill(); c.stroke();
    c.shadowColor = 'transparent';
    c.fillStyle = '#4a3d36';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, 0, 1);
    c.restore();
    window.SubtitleBus.push({ x: W / 2 - ew / 2, y: ey - 13, w: ew, h: 26, kind: 'bottom', text });
  }

  function drawBilingualSubtitles(c, W, H, t, lyrics, climaxEvents = null) {
    if (NO_SUB || window.NO_SUBTITLES) return;
    const active = lyrics.find((l) => t >= l.start - 0.03 && t <= l.end + 0.13);
    if (!active) return;

    const mode = window.SubtitleBus.bottomMode(t, active, climaxEvents || window.CLIMAX_EVENTS || []);
    if (mode === 'hidden') return;

    const alpha = clamp(Math.min(
      easeOutCubic((t - (active.start - 0.03)) / 0.09),
      1 - easeOutCubic((t - active.end) / 0.13),
    ));
    if (alpha <= 0.01) return;

    if (mode === 'en_only') {
      drawEnglishWashi(c, W, H, active.en, alpha);
      return;
    }

    const style = active.style || 'q_tiles';
    c.save();
    c.globalAlpha = alpha;

    if (style === 'poetry_washi') {
      const y = H - 72;
      c.save();
      c.translate(W / 2, y);
      c.font = `600 32px ${CJK_SERIF}`;
      const zw = c.measureText(active.zh).width;
      c.font = `italic 500 17px ${EN_HAND}`;
      const ew = active.en ? c.measureText(active.en).width : 0;
      const rw = Math.max(zw, ew) + 84;
      const rh = active.en ? 68 : 48;
      const g = c.createLinearGradient(-rw / 2, 0, rw / 2, 0);
      g.addColorStop(0, 'rgba(248, 242, 230, 0)');
      g.addColorStop(0.16, 'rgba(248, 242, 230, 0.86)');
      g.addColorStop(0.84, 'rgba(248, 242, 230, 0.86)');
      g.addColorStop(1, 'rgba(248, 242, 230, 0)');
      c.fillStyle = g;
      c.beginPath(); c.roundRect(-rw / 2, -32, rw, rh, 14); c.fill();

      c.fillStyle = '#332a26';
      c.font = `600 32px ${CJK_SERIF}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(active.zh, 0, active.en ? -8 : 1);

      if (active.en) {
        c.fillStyle = '#6c5a50';
        c.font = `italic 600 17px ${EN_HAND}`;
        c.fillText(active.en, 0, 20);
      }
      c.restore();
      window.SubtitleBus.push({ x: W / 2 - rw / 2, y: y - 32, w: rw, h: rh, kind: 'bottom', text: active.zh });
    } else {
      const chars = [...active.zh.replace(/\s+/g, ' ')];
      const n = chars.length;
      const tile = n > 13 ? 48 : 52;
      const gap = n > 13 ? 4 : 6;
      const totalW = n * tile + (n - 1) * gap;
      const x0 = (W - totalW) / 2;
      const baseY = H - 104;
      const cur = Math.min(n - 1, Math.floor(clamp((t - active.start) / (active.end - active.start)) * n));

      for (let i = 0; i < n; i++) {
        if (chars[i] === ' ') continue;
        const isCur = t >= active.start && i === cur;
        const cx = x0 + i * (tile + gap) + tile / 2;
        const cy = baseY + tile / 2 + (isCur ? -4 : 0);
        c.save();
        c.translate(cx, cy);
        c.rotate((i % 2 === 0 ? -1 : 1) * 0.028 + Math.sin(i * 2.1) * 0.012);
        c.scale(isCur ? 1.07 : 1.0, isCur ? 1.07 : 1.0);
        c.shadowColor = 'rgba(24, 26, 40, 0.30)'; c.shadowBlur = 9; c.shadowOffsetY = 4;
        c.fillStyle = isCur ? '#c43934' : '#f6f0e4';
        c.strokeStyle = 'rgba(255, 255, 255, 0.90)'; c.lineWidth = 1.6;
        c.beginPath(); c.roundRect(-tile / 2, -tile / 2, tile, tile, 7); c.fill(); c.stroke();
        c.shadowColor = 'transparent';
        c.fillStyle = isCur ? '#fff9e5' : '#332b27';
        c.font = `600 ${Math.round(tile * 0.72)}px ${CJK_SERIF}`;
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(chars[i], 0, 1);
        c.restore();
      }

      if (active.en) {
        const ey = H - 28;
        c.save();
        c.translate(W / 2, ey);
        c.rotate(-0.006);
        c.font = `600 22px ${EN_HAND}`;
        const ew = Math.min(W - 140, c.measureText(active.en).width + 30);
        c.shadowColor = 'rgba(24, 26, 40, 0.22)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
        c.fillStyle = 'rgba(248, 241, 228, 0.88)';
        c.strokeStyle = 'rgba(255, 255, 255, 0.90)'; c.lineWidth = 1.4;
        c.beginPath(); c.roundRect(-ew / 2, -15, ew, 30, 7); c.fill(); c.stroke();
        c.shadowColor = 'transparent';
        c.fillStyle = '#4a3d36';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(active.en, 0, 1);
        c.restore();
      }
      window.SubtitleBus.push({ x: x0, y: baseY - 4, w: totalW, h: active.en ? (H - 14 - (baseY - 4)) : tile + 8, kind: 'bottom', text: active.zh });
    }
    c.restore();
  }

  function drawClimaxImpact(c, W, H, t, cfg) {
    if (NO_SUB || window.NO_SUBTITLES) return;
    if (!cfg || !cfg.items || !cfg.items.length) return;
    const firstAt = cfg.items[0].at, endAt = cfg.end;
    if (t < firstAt || t > endAt) return;
    const fadeOut = 1 - easeOutCubic(seg(t, endAt - 0.24, endAt));
    if (fadeOut <= 0.01) return;

    const cx = cfg.x ?? W / 2;
    const cy = cfg.y ?? H * 0.34;
    const size = cfg.size ?? 92;
    const gap = cfg.gap ?? size * 1.08;
    const n = cfg.items.length;
    const startX = cx - ((n - 1) * gap) / 2;

    c.save();
    c.globalAlpha = fadeOut;
    for (let i = 0; i < n; i++) {
      const it = cfg.items[i];
      if (t < it.at) continue;
      const age = t - it.at;
      const pop = age < 0.26 ? easeOutBack(age / 0.26) : 1 + Math.sin(age * 16) * 0.025 * Math.exp(-age * 3);
      const tilt = (it.rot ?? ((i % 2 === 0 ? -1 : 1) * 0.11));
      const x = startX + i * gap, y = cy + (i % 2 === 0 ? -8 : 8);

      if (age < 0.32 && !window.NO_DECOR) {
        const bp = age / 0.32;
        c.save(); c.translate(x, y); c.globalAlpha = (1 - bp) * 0.9 * fadeOut;
        c.strokeStyle = '#fff6e0'; c.lineWidth = 5 * (1 - bp * 0.5); c.lineCap = 'round';
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2 + i * 0.3;
          c.beginPath();
          c.moveTo(Math.cos(ang) * (42 + bp * 38), Math.sin(ang) * (42 + bp * 38));
          c.lineTo(Math.cos(ang) * (64 + bp * 62), Math.sin(ang) * (64 + bp * 62));
          c.stroke();
        }
        c.restore();
      }

      c.save();
      c.translate(x, y); c.rotate(tilt); c.scale(pop, pop);
      c.font = `900 ${size}px ${CJK_QFONT}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.save();
      c.shadowColor = 'rgba(26, 24, 40, 0.35)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
      c.lineWidth = size * 0.24; c.strokeStyle = '#faf5ea'; c.strokeText(it.ch, 0, 0);
      c.restore();
      c.lineWidth = size * 0.12; c.strokeStyle = '#3a312c'; c.strokeText(it.ch, 0, 0);
      c.fillStyle = it.col || (i % 2 === 0 ? '#f0a85c' : '#e6786b');
      c.fillText(it.ch, 0, 0);
      c.restore();
    }

    const lastAt = cfg.items[n - 1].at;
    if (cfg.en && t >= lastAt + 0.08) {
      const ePop = easeOutBack(clamp((t - (lastAt + 0.08)) / 0.25));
      c.save();
      c.translate(cx, cy + size * 0.72); c.rotate(-0.02); c.scale(ePop, ePop);
      c.font = `700 26px ${EN_HAND}`;
      const tw = c.measureText(cfg.en).width + 44;
      c.fillStyle = '#3a312c'; c.strokeStyle = '#faf5ea'; c.lineWidth = 4;
      c.beginPath(); c.roundRect(-tw / 2, -20, tw, 40, 12); c.fill(); c.stroke();
      c.fillStyle = '#fae09e'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cfg.en, 0, 1);
      c.restore();
    }
    c.restore();
    const boxW = n * gap;
    window.SubtitleBus.push({ x: cx - boxW / 2, y: cy - size * 0.65, w: boxW, h: cfg.en ? size * 1.65 : size * 1.3, kind: 'climax', text: cfg.items.map((i) => i.ch).join('') });
  }

  function drawClimaxPoetry(c, W, H, t, cfg) {
    if (NO_SUB || window.NO_SUBTITLES) return;
    if (!cfg || t < cfg.start || t > cfg.end) return;
    const a = clamp(Math.min(easeOutCubic(seg(t, cfg.start, cfg.start + 0.55)), 1 - easeOutCubic(seg(t, cfg.end - 0.55, cfg.end))));
    if (a <= 0.01) return;
    const cy = cfg.y ?? H * 0.26;
    const drift = (1 - easeOutCubic(seg(t, cfg.start, cfg.end))) * 14;

    c.save();
    c.globalAlpha = a;
    c.translate(W / 2, cy + drift);
    const aura = c.createRadialGradient(0, 0, 10, 0, 0, 280);
    aura.addColorStop(0, 'rgba(255, 242, 206, 0.26)'); aura.addColorStop(1, 'rgba(255, 242, 206, 0)');
    c.fillStyle = aura; c.beginPath(); c.ellipse(0, 0, 280, 80, 0, 0, Math.PI * 2); c.fill();

    c.font = `600 50px ${CJK_SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(28, 30, 48, 0.52)';
    c.strokeText(cfg.zh, 0, -10);
    c.fillStyle = cfg.col || '#fff6e4';
    c.fillText(cfg.zh, 0, -10);

    if (cfg.en) {
      c.font = `italic 600 22px ${EN_HAND}`;
      c.lineWidth = 4; c.strokeStyle = 'rgba(28, 30, 48, 0.50)';
      c.strokeText(cfg.en, 0, 30);
      c.fillStyle = '#fae1b0';
      c.fillText(cfg.en, 0, 30);
    }
    c.restore();
    window.SubtitleBus.push({ x: W / 2 - 280, y: cy + drift - 46, w: 560, h: cfg.en ? 96 : 64, kind: 'climax', text: cfg.zh });
  }

  return { drawBilingualSubtitles, drawClimaxImpact, drawClimaxPoetry };
})();
