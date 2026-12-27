/**
 * bilingual_karaoke.js (v3 — Single Reading Focus + SubtitleBus Deduplication):
 * Stylized Bilingual (ZH + EN) Subtitle Engine hooked into `window.overlayHook(c, t)`.
 * Coordinates bottom subtitles, CLIMAX_EVENTS, and world text via `window.SubtitleBus` so
 * the same Chinese line never duplicates on screen and `--sub-boxes` can audit text clearance.
 */
(() => {
  const CJK_QFONT = '"Hannotate SC", "Wawati SC", "Yuanti SC", "Ma Shan Zheng", "Kaiti SC", "PingFang SC", cursive, sans-serif';
  const CJK_BRUSH = '"Ma Shan Zheng", "Kaiti SC", "STKaiti", "Songti SC", serif';
  const EN_HAND = '"Shantell Sans", "Permanent Marker", "Marker Felt", "Comic Sans MS", cursive';

  window.BILINGUAL_LYRICS = window.BILINGUAL_LYRICS || [];
  window.CLIMAX_EVENTS = window.CLIMAX_EVENTS || [];
  window.LYRICS_CONFIG = window.LYRICS_CONFIG || {};

  window.SubtitleBus = {
    boxes: [],
    avoidRects: [],
    SUB_Y: H - 108,
    SUB_SAFE_H: 118,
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
        return t >= st - 0.08 && t <= (e.end ?? 0) + 0.08;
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

  function drawEnglishSubline(c, L, alpha) {
    if (!L.en) return;
    const ey = H - 46;
    c.save();
    c.globalAlpha = alpha;
    c.translate(W / 2, ey);
    c.font = `600 22px ${EN_HAND}`;
    const ew = Math.min(W - 180, c.measureText(L.en).width + 44);
    c.fillStyle = 'rgba(30, 24, 40, 0.74)';
    c.strokeStyle = 'rgba(255, 248, 234, 0.80)';
    c.lineWidth = 2.2;
    c.beginPath(); c.roundRect(-ew / 2, -18, ew, 36, 12); c.fill(); c.stroke();
    c.fillStyle = PAL.cream;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(L.en, 0, 1);
    c.restore();
    window.SubtitleBus.push({ x: W / 2 - ew / 2, y: ey - 18, w: ew, h: 36, kind: 'bottom', text: L.en });
  }

  function drawQStickerLine(c, L, t, alpha) {
    const chars = [...L.zh];
    const n = chars.length;
    const tile = n > 13 ? 48 : 54;
    const gap = n > 13 ? 6 : 8;
    const totalW = n * tile + (n - 1) * gap;
    const x0 = (W - totalW) / 2;
    const baseY = H - 108;

    const singDur = L.sing ?? Math.max(0.6, (L.end - L.start) * 0.88);
    const prog = clamp((t - L.start) / singDur);
    const cur = Math.min(n - 1, Math.floor(prog * n));
    const boil = window.FREEZE_BOIL ? 0 : Math.floor(t * 10);

    c.save();
    c.globalAlpha = alpha;

    for (let i = 0; i < n; i++) {
      if (chars[i] === ' ') continue;
      const isCur = t >= L.start && i === cur;
      const isPast = t >= L.start && i < cur;
      const cx = x0 + i * (tile + gap) + tile / 2;
      const cy = baseY + (isCur ? -7 : 0) + (hash(boil * 17 + i * 3) - 0.5) * 1.8;
      const tilt = ((i % 2 === 0 ? -1 : 1) * 0.036) + (hash(boil * 11 + i) - 0.5) * 0.012;
      const sc = isCur ? 1.10 : 1.0;

      c.save();
      c.translate(cx, cy);
      c.rotate(tilt);
      c.scale(sc, sc);
      c.shadowColor = 'rgba(30, 22, 38, 0.30)';
      c.shadowBlur = 9;
      c.shadowOffsetY = 4;
      c.fillStyle = isCur ? '#F5B84C' : (isPast ? '#FFF6E4' : '#F6EEE0');
      c.strokeStyle = PAL.ink;
      c.lineWidth = 3.6;
      c.beginPath(); c.roundRect(-tile / 2, -tile / 2, tile, tile, 11); c.fill(); c.stroke();
      c.shadowColor = 'transparent';
      c.fillStyle = isCur ? '#3D1912' : PAL.ink;
      c.font = `800 ${Math.round(tile * 0.56)}px ${CJK_QFONT}`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(chars[i], 0, 2);
      c.restore();
    }

    if (L.en) {
      const ey = H - 44;
      c.save();
      c.translate(W / 2, ey);
      c.font = `600 22px ${EN_HAND}`;
      const ew = Math.min(W - 180, c.measureText(L.en).width + 40);
      c.fillStyle = 'rgba(36, 28, 44, 0.78)';
      c.strokeStyle = 'rgba(255, 248, 234, 0.85)';
      c.lineWidth = 2.4;
      c.beginPath(); c.roundRect(-ew / 2, -17, ew, 34, 11); c.fill(); c.stroke();
      c.fillStyle = PAL.cream;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(L.en, 0, 1);
      c.restore();
    }
    c.restore();
    window.SubtitleBus.push({ x: x0, y: baseY - tile / 2 - 8, w: totalW, h: L.en ? (H - 26 - (baseY - tile / 2 - 8)) : tile + 12, kind: 'bottom', text: L.zh });
  }

  function drawInkRibbonLine(c, L, t, alpha) {
    const grow = easeOut((t - L.start + 0.06) / 0.13) * (1 - ease((t - (L.end - 0.14)) / 0.14));
    if (grow < 0.02) return;
    const y = H - 107;
    const r = (k) => hash(BOILN * 13 + k) * 6 - 3;

    c.save();
    c.globalAlpha = alpha;
    c.font = `800 62px ${CJK_BRUSH}`;
    const zhW = c.measureText(L.zh).width;
    c.font = `600 27px ${EN_HAND}`;
    const enW = L.en ? c.measureText(L.en).width : 0;
    const boxW = (Math.max(zhW, enW) + 92) * grow;
    const x0 = W / 2 - boxW / 2;
    const y0 = y - 48;
    const bh = L.en ? 120 : 85;

    c.globalAlpha = 0.80 * alpha;
    c.fillStyle = PAL.ink;
    c.beginPath();
    c.moveTo(x0 + r(1), y0 + r(2));
    c.lineTo(W / 2, y0 - 4 + r(3));
    c.lineTo(x0 + boxW + r(4), y0 + r(5));
    c.lineTo(x0 + boxW + 12, y0 + bh * 0.5);
    c.lineTo(x0 + boxW + r(6), y0 + bh + r(7));
    c.lineTo(W / 2, y0 + bh + 4 + r(8));
    c.lineTo(x0 + r(9), y0 + bh + r(10));
    c.lineTo(x0 - 12, y0 + bh * 0.5);
    c.closePath();
    c.fill();

    c.globalAlpha = alpha;
    if (grow > 0.82) {
      const singDur = L.sing ?? Math.max(0.6, (L.end - L.start) * 0.86);
      const f = clamp((t - L.start) / singDur);
      const tx = W / 2 - zhW / 2;
      c.font = `800 62px ${CJK_BRUSH}`;
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = PAL.cream;
      c.fillText(L.zh, tx, y - 4);
      c.save();
      c.beginPath(); c.rect(tx - 4, y - 45, zhW * f + 8, 84); c.clip();
      c.fillStyle = PAL.ochre;
      c.fillText(L.zh, tx, y - 4);
      c.restore();

      if (L.en) {
        c.font = `600 27px ${EN_HAND}`;
        c.textAlign = 'center';
        c.fillStyle = 'rgba(255, 245, 226, 0.84)';
        c.fillText(L.en, W / 2, y + 46);
      }

      if (L.pun && t > L.pun.at) {
        const idx = L.zh.indexOf(L.pun.from);
        if (idx >= 0) {
          c.font = `800 62px ${CJK_BRUSH}`;
          const px = tx + c.measureText(L.zh.slice(0, idx)).width;
          const pw = c.measureText(L.pun.from).width;
          const age = t - L.pun.at;
          const k = easeOut(age / 0.22);
          c.save();
          c.strokeStyle = '#E04252'; c.lineWidth = 7; c.lineCap = 'round';
          c.beginPath(); c.moveTo(px - 6, y + 4); c.lineTo(px + pw * k + 6, y - 8); c.stroke();
          c.restore();
          const pop = backOut(clamp((age - 0.16) / 0.30));
          if (pop > 0.02) {
            c.save();
            c.translate(px + pw / 2 + 6, y - 70);
            c.rotate(-0.10); c.scale(pop, pop);
            c.font = `900 68px ${CJK_QFONT}`;
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = PAL.ink; c.strokeText(L.pun.to, 0, 0);
            c.fillStyle = '#F5B84C'; c.fillText(L.pun.to, 0, 0);
            c.restore();
          }
        }
      }
    }
    c.restore();
    window.SubtitleBus.push({ x: x0, y: y0, w: boxW, h: bh, kind: 'bottom', text: L.zh });
  }

  function drawPoetryFloatLine(c, L, t, alpha) {
    const y = H - 78;
    const floatY = lerp(8, 0, easeOut((t - L.start) / 0.38));
    c.save();
    c.globalAlpha = alpha;
    c.translate(W / 2, y + floatY);

    c.font = `700 46px ${CJK_BRUSH}`;
    const zhW = c.measureText(L.zh).width;
    c.font = `italic 600 27px ${EN_HAND}`;
    const enW = L.en ? c.measureText(L.en).width : 0;
    const rw = Math.max(zhW, enW) + 96;
    const rh = L.en ? 84 : 58;

    const g = c.createLinearGradient(-rw / 2, 0, rw / 2, 0);
    g.addColorStop(0, 'rgba(26, 28, 48, 0)');
    g.addColorStop(0.14, 'rgba(26, 28, 48, 0.56)');
    g.addColorStop(0.86, 'rgba(26, 28, 48, 0.56)');
    g.addColorStop(1, 'rgba(26, 28, 48, 0)');
    c.fillStyle = g;
    c.beginPath(); c.roundRect(-rw / 2, -36, rw, rh, 18); c.fill();

    c.font = `700 46px ${CJK_BRUSH}`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(26, 22, 38, 0.65)';
    c.strokeText(L.zh, 0, -8);
    c.fillStyle = PAL.cream;
    c.fillText(L.zh, 0, -8);

    if (L.en) {
      c.font = `italic 600 27px ${EN_HAND}`;
      c.lineWidth = 3.5; c.strokeStyle = 'rgba(26, 22, 38, 0.60)';
      c.strokeText(L.en, 0, 27);
      c.fillStyle = '#F5DCA8';
      c.fillText(L.en, 0, 27);
    }
    c.restore();
    window.SubtitleBus.push({ x: W / 2 - rw / 2, y: y + floatY - 36, w: rw, h: rh, kind: 'bottom', text: L.zh });
  }

  const NO_SUB = new URLSearchParams(location.search).has('nosub');

  window.overlayHook = (c, t) => {
    if (NO_SUB || window.NO_SUBTITLES) return;
    if (!window.LOOP && window.ClimaxFX) {
      for (const ev of window.CLIMAX_EVENTS) {
        if (ev.type === 'impact') window.ClimaxFX.climaxImpact(c, t, ev);
        else if (ev.type === 'poetry') window.ClimaxFX.climaxPoetry(c, t, ev);
      }
    }

    if (window.LOOP) return;
    const active = window.BILINGUAL_LYRICS.find((l) => t >= l.start - 0.08 && t <= l.end + 0.02);
    if (!active) return;

    const mode = window.SubtitleBus.bottomMode(t, active, window.CLIMAX_EVENTS);
    if (mode === 'hidden') return;

    const fi = easeOut(seg(t, active.start - 0.08, active.start + 0.16));
    const fo = 1 - ease(seg(t, active.end - 0.10, active.end + 0.12));
    const alpha = clamp(Math.min(fi, fo));
    if (alpha <= 0.01) return;

    if (mode === 'en_only') {
      drawEnglishSubline(c, active, alpha);
      return;
    }

    const style = active.style || 'q_sticker';
    if (style === 'ink_ribbon') drawInkRibbonLine(c, active, t, alpha);
    else if (style === 'poetry_float') drawPoetryFloatLine(c, active, t, alpha);
    else drawQStickerLine(c, active, t, alpha);
  };
})();
