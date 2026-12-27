// Act 4 (9–12s) — warm lamplit room, space-grey aluminium MacBook, pixel hero hops out of the screen.
(() => {
  const D = window.DESKTOP_WORLD, OS = window.OSChrome, FX = window.DesktopFX, DT = window.DesktopType;
  const { clamp, lerp, seg, ease, hero, partner, hash } = D;
  const screenRect = { x: 88, y: 248, w: 520, h: 288 };

  function room(c, t) {
    // warm dark wall
    const wall = c.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, '#17111D'); wall.addColorStop(0.55, '#241826'); wall.addColorStop(1, '#36222B');
    c.fillStyle = wall; c.fillRect(0, 0, 1280, 720);
    for (let x = 0; x < 1280; x += 48) { c.fillStyle = 'rgba(255,240,220,0.018)'; c.fillRect(x, 0, 24, 560); }
    FX.drawLightPool(c, 760, 420, 480, '#F2A85C', 0.24);

    // night window
    const wx = 842, wy = 40, ww = 398, wh = 316;
    c.fillStyle = '#231820'; c.beginPath(); c.roundRect(wx - 10, wy - 10, ww + 20, wh + 20, 10); c.fill();
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
    FX.drawPixelSky(c, ww, wh, { colors: ['#0A0F22', '#121A38', '#1E274E', '#2A3560'], bands: 20, y1: wh, dither: true });
    c.save(); c.translate(wx, wy);
    FX.drawPixelStars(c, t, { w: ww, maxY: wh * 0.7, count: 44, yMin: 8, seed: 11 });
    FX.drawPixelMoon(c, ww * 0.76, wh * 0.26, 26, { holeCol: '#0F1630', t });
    for (let i = 0; i < 11; i++) {
      const bh = 40 + hash(i * 7.3 + 2) * 120, bx = i * (ww / 11) + 2, bw2 = ww / 11 - 4;
      c.fillStyle = i % 2 ? '#0F1530' : '#141B38'; c.fillRect(bx, wh - bh, bw2, bh);
      for (let j = 0; j < 9; j++) if (hash(i * 13 + j * 3.1) > 0.42) {
        c.fillStyle = hash(i + j * 1.7) > 0.5 ? 'rgba(242,190,110,0.78)' : 'rgba(232,160,96,0.55)';
        c.fillRect(bx + 6 + (j % 3) * (bw2 / 3.4), wh - bh + 10 + Math.floor(j / 3) * 22, 6, 8);
      }
    }
    c.restore();
    c.restore();
    c.fillStyle = '#1E141B'; c.fillRect(wx + ww / 2 - 4, wy, 8, wh); c.fillRect(wx, wy + wh * 0.52 - 3, ww, 6);
    c.strokeStyle = 'rgba(255,220,180,0.12)'; c.lineWidth = 1; c.strokeRect(wx + 0.5, wy + 0.5, ww - 1, wh - 1);
    c.fillStyle = '#2A1B24'; c.beginPath(); c.roundRect(wx - 34, wy - 24, 34, wh + 56, 6); c.fill();

    // wooden desk
    const dg = c.createLinearGradient(0, 560, 0, 720);
    dg.addColorStop(0, '#5A3C2C'); dg.addColorStop(0.12, '#3E2A21'); dg.addColorStop(1, '#1F1512');
    c.fillStyle = dg; c.fillRect(0, 560, 1280, 160);
    c.fillStyle = 'rgba(255,206,150,0.26)'; c.fillRect(0, 560, 1280, 2);
    for (let j = 0; j < 5; j++) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, 584 + j * 28, 1280, 1); }

    // ---- MacBook: space-grey aluminium lid, bezel, hinge, base with thumb notch ----
    const lidG = c.createLinearGradient(0, 212, 0, 586);
    lidG.addColorStop(0, '#4E4E57'); lidG.addColorStop(0.5, '#33333A'); lidG.addColorStop(1, '#24242A');
    c.save(); c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
    c.fillStyle = lidG; c.beginPath(); c.roundRect(58, 214, 580, 368, 16); c.fill(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(58.6, 214.6, 578.8, 366.8, 16); c.stroke();
    c.fillStyle = '#0D0D12'; c.beginPath(); c.roundRect(80, 238, 536, 308, 6); c.fill();
    c.fillStyle = '#1A1A1F'; c.fillRect(120, 578, 456, 8);
    const baseG = c.createLinearGradient(0, 584, 0, 610);
    baseG.addColorStop(0, '#5A5A63'); baseG.addColorStop(0.5, '#3A3A42'); baseG.addColorStop(1, '#1F1F24');
    c.save(); c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 8;
    c.fillStyle = baseG; c.beginPath(); c.roundRect(26, 584, 644, 24, 9); c.fill(); c.restore();
    c.fillStyle = '#141418'; c.beginPath(); c.roundRect(300, 584, 96, 7, 3.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(40, 586, 616, 1.5);
    FX.drawLightPool(c, 348, 604, 340, '#7FB0E8', 0.16);

    // ---- desk lamp + warm cone ----
    const lx = 760;
    c.strokeStyle = '#2A2026'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(lx, 560); c.lineTo(lx - 26, 420); c.lineTo(lx + 56, 318); c.stroke();
    c.fillStyle = '#2E2329'; c.beginPath(); c.ellipse(lx, 562, 42, 9, 0, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(lx + 70, 330); c.rotate(0.46);
    c.fillStyle = '#C0784C'; c.beginPath(); c.roundRect(-34, -24, 68, 40, 10); c.fill();
    c.fillStyle = '#FFE2AE'; c.beginPath(); c.roundRect(-30, 10, 60, 10, 5); c.fill();
    c.restore();
    if (!window.NO_DECOR) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const cone = c.createLinearGradient(0, 340, 0, 640); cone.addColorStop(0, 'rgba(255,196,120,0.30)'); cone.addColorStop(1, 'rgba(255,170,90,0)');
      c.fillStyle = cone; c.beginPath(); c.moveTo(lx + 58, 344); c.lineTo(lx + 104, 352); c.lineTo(lx + 340, 640); c.lineTo(lx - 120, 640); c.closePath(); c.fill();
      c.restore();
    }
    FX.drawLightPool(c, lx + 140, 520, 300, '#FFB066', 0.32);

    // ---- books, mug, steam ----
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ['#4A3A5A', '#7A4038', '#3F4A5C'][k];
      c.beginPath(); c.roundRect(1034, 572 - k * 22, 168 - k * 14, 18, 4); c.fill();
      c.fillStyle = 'rgba(255,238,206,0.45)'; c.fillRect(1040, 576 - k * 22, 148 - k * 14, 2);
    }
    c.fillStyle = '#D8CCB8'; c.beginPath(); c.roundRect(1006, 524, 42, 52, 8); c.fill();
    c.strokeStyle = '#D8CCB8'; c.lineWidth = 6; c.beginPath(); c.arc(1054, 548, 13, -Math.PI / 2, Math.PI / 2); c.stroke();
    c.fillStyle = '#3A2A22'; c.beginPath(); c.ellipse(1027, 528, 19, 5, 0, 0, Math.PI * 2); c.fill();
    if (!window.NO_DECOR) for (let k = 0; k < 2; k++) {
      c.strokeStyle = 'rgba(255,240,220,0.18)'; c.lineWidth = 3; c.beginPath();
      for (let yy = 0; yy < 34; yy += 4) c.lineTo(1020 + k * 14 + Math.sin(t * 2 + yy * 0.16 + k) * 5, 516 - yy);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,214,150,0.32)'; c.fillRect(0, 559, 1280, 2);

    // waiting slate partner on the desk (calm, happy)
    partner(c, 956, 646, t, { px: 7, pose: 'idle', emotion: 'happy', bob: false, shadow: true });
  }

  function finale(c, t) {
    const p = 1 - ease(seg(t, 9.0, 10.45));
    FX.drawLaptopRoomZoom(c, 1280, 720, p, cc => room(cc, t), cc => D.drawScreenContent(cc, t), {
      linear: true, screenRect,
      foregroundDraw(cc, e) {
        if (e < 0.985) {
          // hero leaves the screen's centre and hops onto the desk
          const loc = FX.handoffPoint({ x: 640, y: 548 }, { x: 884, y: 642 }, e, screenRect);
          const lift = 150 * Math.sin(Math.PI * e);
          const x = loc.x, y = loc.y - lift;
          const pose = e > 0.05 ? 'march' : (t > 10.9 ? 'idle' : 'hold');
          const emotion = e > 0.25 && e < 0.9 ? 'happy' : (t > 11.0 ? 'happy' : 'deadpan');
          if (e > 0.12 && e < 0.94) D.gift(cc, x + 10, y - 122, 0.55, t);
          D.hero(cc, x, y, t, { px: lerp(5.2, 7.2, 1 - e), pose, emotion, bob: false, shadow: e < 0.6 });
          if (e < 0.2) D.gift(cc, 884 + 96, 642 - 96, 1 - e * 4, t);
        }
        // Line 5 — "留一盏灯给夜晚"
        if (t >= 10.45) {
          DT.drawLyricRuns(cc, {
            t, x: 352, y: 120, maxWidth: 600, carrier: 'lamp', beat: { bpm: 120, amp: 0.025 },
            runs: [
              { text: '留一盏灯', style: 'editorial_serif', font: 'serif', size: 62, weight: 600, fill: '#F6EEDC', at: 10.45, enter: 'slideUp' },
              { text: '给夜晚', style: 'accent_highlight', font: 'display', size: 68, weight: 800, fill: '#E8B25C', at: 10.64, enter: 'slideUp' },
            ],
          });
        }
      },
    });
  }
  window.DesktopOSTimeline.shots([[9, finale, { plate: 'room', focus: 'handoff', shotSize: 'pullback' }]]);
})();
