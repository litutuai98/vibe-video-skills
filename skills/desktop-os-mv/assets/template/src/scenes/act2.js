// Act 2 (3–6s) — warm violet dusk pixel sea, cream paper letter folded into a kraft envelope.
(() => {
  const D = window.DESKTOP_WORLD, OS = window.OSChrome, FX = window.DesktopFX;
  const { clamp, lerp, seg, ease, hero } = D;

  // Pixel sea: dithered dusk sky + soft sun + clouds + rim-lit hills mirrored in water.
  function duskSea(c, t, above) {
    const T = FX.THEMES.twilight_dusk;
    FX.drawPixelSky(c, 1280, 560, { colors: T.sky, bands: 30, y1: 560, dither: true });
    FX.drawPixelSun(c, 900, 250, 54, { t, col: '#F2C572', core: '#FFF1C4', soft: true });
    for (let i = 0; i < 4; i++) FX.drawPixelCloud(c, ((i * 0.29 + 0.1 + t * 0.014) % 1.3 - 0.15) * 1280, 110 + hash(i + 4) * 140, 1.1, '#E6C9C6', 0.5);
    FX.drawPixelHills(c, 1280, 560, {
      t, layers: [
        { baseY: 470, amp: 50, step: 14, col: '#2A2450', seed: 5, drift: 0.3, freq: 0.009, rim: 'rgba(215,154,152,0.22)' },
        { baseY: 540, amp: 36, step: 16, col: '#14122B', seed: 9, drift: 0.6, freq: 0.012, rim: 'rgba(215,154,152,0.14)' },
      ],
    });
  }
  function hash(i) { return D.hash(i); }

  function paper(c, t) {
    c.save(); c.beginPath(); c.rect(0, 0, 1280, 720); c.clip();
    FX.drawPixelWater(c, 1280, 720, 560, cc => duskSea(cc, t), { t, squash: 0.6, fade: 0.62, tint: 'rgba(12,14,40,0.5)', bars: 10, col: '#F2C8A0' });
    duskSea(c, t);
    // soft top scrim so the cream type stays legible
    const sc = c.createLinearGradient(0, 0, 0, 190);
    sc.addColorStop(0, 'rgba(14,12,28,0.5)'); sc.addColorStop(1, 'rgba(14,12,28,0)');
    c.fillStyle = sc; c.fillRect(0, 0, 1280, 190);
    c.restore();

    // Line 2 — "把心事折进信里" (cream serif + amber display + paper cut-out)
    if (t < 4.52) {
      window.DesktopType.drawLyricRuns(c, {
        t, x: 640, y: 104, maxWidth: 1100, carrier: 'fold',
        alpha: 1 - ease(seg(t, 4.30, 4.48)),
        runs: [
          { text: '把心事', style: 'editorial_serif', font: 'serif', size: 62, weight: 600, fill: '#F6EEDC', at: 2.86, enter: 'slideUp' },
          { text: '折进', style: 'accent_highlight', font: 'display', size: 70, weight: 800, fill: '#E8B25C', at: 3.04, enter: 'slideUp' },
          { text: '信里', style: 'cutout_paper', font: 'sans', size: 62, weight: 700, rot: -0.02, at: 3.22, enter: 'pop' },
        ],
      });
    }

    // Envelope + letter
    const writeP = seg(t, 4.42, 5.04);
    const insP = seg(t, 4.96, 5.40);
    const flapP = seg(t, 5.40, 5.62);
    const sealP = seg(t, 5.62, 5.82);
    if (t > 4.36) {
      OS.drawEnvelopeLetter(c, 380, 252, 520, 340, {
        heading: '给明天的自己', from: '22:48 · 书桌前', accent: '#B5533C', t,
        lines: ['夜深了，窗还亮着', '把没说完的话，折好放进来', '明天再打开，也不迟', { text: '今晚先好好睡一觉', hl: true }],
        progress: writeP, insertProgress: insP, flapProgress: flapP, sealProgress: sealP,
        drawOccupant(cc, p) {
          const tuck = ease(insP) * 74;
          hero(cc, p.x + p.w * 0.70, p.y + 58 + tuck, t, { px: 6, pose: 'peek', emotion: 'happy', shadow: false });
        },
      });
    }

    // Line 3 — "寄给明天的自己"
    if (t >= 4.44) {
      const a = clamp((t - 4.44) / 0.26) * (1 - ease(seg(t, 5.72, 5.9)));
      if (a > 0.01) {
        window.DesktopType.drawLyricRuns(c, {
          t, x: 640, y: 104, maxWidth: 1100, carrier: 'seal', alpha: a,
          runs: [
            { text: '寄给', style: 'cutout_paper', font: 'sans', size: 56, weight: 700, rot: -0.02, at: 4.44, enter: 'pop' },
            { text: '明天', style: 'accent_highlight', font: 'display', size: 72, weight: 800, fill: '#E8B25C', at: 4.58, enter: 'slideUp' },
            { text: '的自己', style: 'editorial_serif', font: 'serif', size: 58, weight: 600, fill: '#F6EEDC', at: 4.72, enter: 'slideUp' },
          ],
        });
      }
    }

    // iris-like morph into Act 3's clear-sky weather scene
    if (t > 5.68) {
      OS.drawCardMorph(c, { x: 874, y: 236, w: 182, h: 166 }, { x: 0, y: 0, w: 1280, h: 720 }, seg(t, 5.68, 6.0), (cc, r) => {
        cc.save(); cc.translate(r.x, r.y); OS.drawWeatherScene(cc, r.w, r.h, { cond: 'sunny', t }); cc.restore();
      }, { linear: true, radius: 16, endRadius: 0 });
    }
  }
  window.DesktopOSTimeline.shots([[3, paper, { plate: 'sea', focus: 'letter', shotSize: 'wide' }],
    [4.44, paper, { plate: 'mail', focus: 'seal', shotSize: 'close' }]]);
})();
