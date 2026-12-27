// Act 3 (6–9s) — clear-sky weather desktop, six mini macOS windows lighting up one by one.
(() => {
  const D = window.DESKTOP_WORLD, OS = window.OSChrome, FX = window.DesktopFX, DT = window.DesktopType;
  const { clamp, lerp, seg, ease, rect, hero, gift, orbit } = D;

  function tileContent(cc, i, w, h, t, prog) {
    // base mini scene per cell
    if (i === 0) FX.drawDesktopWallpaper(cc, w, h, t, { theme: 'sunset_warm', minimal: true });
    else if (i === 1) {
      cc.fillStyle = '#15161D'; cc.fillRect(0, 0, w, h);
      OS.drawSpectrum(cc, 14, 14, w - 28, h - 26, { t, bpm: 120, count: 26, gap: 3, step: 6 });
    } else if (i === 2) {
      cc.fillStyle = '#17171B'; cc.fillRect(0, 0, w, h);
      cc.font = '11px ' + OS.FONT_MONO; cc.textBaseline = 'middle'; cc.textAlign = 'left';
      const rows = [['❯', 'workspace run --amber', '#DCD5C8'], ['●', 'Bash(desk glow)', '#E8B25C'], ['└─', '声音已就绪', '#9C9486'], ['●', 'Task(六扇窗)', '#E8B25C'], ['└─', '正在运行', '#777268']];
      rows.forEach((rw, k) => { cc.fillStyle = rw[2]; cc.fillText(rw[0], 12, 22 + k * 19); cc.fillStyle = k % 2 ? '#9C9486' : '#DCD5C8'; cc.fillText(rw[1], 30, 22 + k * 19); });
    } else if (i === 3) orbit(cc, w, h, t);
    else if (i === 4) {
      cc.fillStyle = '#1B191F'; cc.fillRect(0, 0, w, h);
      for (let k = 0; k < 12; k++) {
        const hh = 10 + Math.abs(Math.sin(t * 4 + k * 0.7)) * (h - 34) * 0.72;
        const bw = (w - 28) / 12;
        cc.fillStyle = k % 3 === 0 ? '#E8B25C' : '#C9964A';
        cc.fillRect(14 + k * bw + 2, h - hh - 8, bw - 4, hh);
      }
    } else FX.drawDesktopWallpaper(cc, w, h, t, { theme: 'clear_sky', minimal: true });

    // cold night scrim resolves to warm daylight as the cell's cascade progress reaches 1
    const dark = 1 - clamp(prog);
    if (dark > 0.01) { cc.fillStyle = 'rgba(10,12,26,' + (0.80 * dark).toFixed(3) + ')'; cc.fillRect(0, 0, w, h); }
    if (!window.NO_DECOR && prog > 0.01) { cc.fillStyle = 'rgba(255,214,150,' + (0.10 * clamp(prog)).toFixed(3) + ')'; cc.fillRect(0, 0, w, h); }
  }

  function rack(c, t) {
    // bright clear-sky desktop plate (high-key contrast after the dark Act 1)
    OS.drawWeatherScene(c, 1280, 720, { cond: 'sunny', t });
    const order = [0, 1, 2, 5, 4, 3], u = 5 * seg(t, 6.1, 8.5), f = u % 1, index = Math.min(5, Math.floor(u));
    const cells = OS.drawWindowGrid(c, 3, 2, {
      x: 96, y: 188, w: 1088, h: 456, gap: 16, t, titleH: 26, radius: 10, activeIdx: order[index],
      cascadeOrder: order, cascadeProgress: (index + clamp((t - 6.1 - index * 0.44) / 0.14)) / 6,
      accent: '#E8B25C',
      titles: ['01 桌面 · notes', '02 波形 · wave', '03 终端 · shell', '04 夜航 · orbit', '05 鼓点 · pulse', '06 日出 · dawn'],
    }, (cc, i, bx, by, bw, bh, tt, prog) => {
      cc.save(); cc.translate(bx, by); tileContent(cc, i, bw, bh, tt, prog); cc.restore();
    });

    // Line 4 — "六扇窗一起亮": 8-bit pixel block + ink serif + rust highlight
    DT.drawLyricRuns(c, {
      t, x: 640, y: 74, maxWidth: 960, carrier: 'windows', size: 62, beat: { bpm: 120, amp: 0.025 },
      alpha: 1 - ease(seg(t, 8.55, 8.76)),
      runs: [
        { text: '六扇窗', style: 'pixel_block', tone: 'charcoal', font: 'display', size: 60, weight: 800, at: 5.82, enter: 'flip' },
        { text: '一起', style: 'editorial_serif', font: 'serif', size: 58, weight: 600, fill: '#F5EFE6', at: 6.04, enter: 'slideUp' },
        { text: '亮', style: 'accent_highlight', font: 'display', size: 70, weight: 800, fill: '#C2593F', at: 6.22, enter: 'slideUp' },
      ],
    });

    // mascot hops across the live top edges of the grid
    const a = cells[order[index]].topEdge, b = cells[order[index + 1]]?.topEdge || a;
    const jump = clamp((f - 0.22) / 0.78);
    const k = ease(seg(t, 8.55, 8.98));
    if (t < 8.55) {
      hero(c, lerp(a.cx, b.cx, jump), lerp(a.y, b.y, jump) - 44 * Math.sin(Math.PI * jump), t, { px: 5, pose: 'march', emotion: jump > 0.2 && jump < 0.8 ? 'happy' : 'deadpan' });
    } else {
      const x = lerp(a.cx, 900, k), y = lerp(a.y, 520, k) - 120 * Math.sin(Math.PI * k);
      hero(c, x, y, t, { px: 5 + 3 * k, pose: 'hold', emotion: 'star' });
      gift(c, x + 78 * k, y - 56 * k, k, t);
    }
    // small beat dots like piano-roll steps
    for (let j = 0; j < 6; j++) {
      c.fillStyle = j <= index ? '#C2593F' : 'rgba(30,42,58,0.28)';
      c.beginPath(); c.roundRect(559 + j * 30, 672, 18, 5, 2.5); c.fill();
    }

    // final window (orbit) expands full-screen → Act 4 screen-to-room pullback
    if (k > 0) {
      OS.drawCardMorph(c, cells[3].screenRect, { x: 0, y: 0, w: 1280, h: 720 }, k, (cc, r) => {
        cc.save(); cc.translate(r.x, r.y); orbit(cc, r.w, r.h, t); cc.restore();
      }, { linear: true });
    }
  }
  window.DesktopOSTimeline.shots([[6, rack, { plate: 'windows', focus: 'lighting', shotSize: 'wide' }]]);
})();
