/**
 * act1.js — TECHNICAL PIPELINE FIXTURE ONLY (DO NOT COPY THIS STORY OR FRAMING).
 * Demonstrates: asymmetric tiny-wide establishing, custom animated architecture (ticking clock &
 * sweeping light cone), and an incoming off-screen object hook — NOT centered dual characters.
 */
(() => {
  const { W, H, INK, lerp, seg, easeOut, drawSky, cast } = window.SB_WORLD;
  const FX = window.StorybookFX;
  const { drawChibiSticker } = window.StorybookChars;

  function drawCustomPaperPlane(c, x, y, rot, s = 1) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = '#fcf6e8'; c.strokeStyle = INK; c.lineWidth = 2.4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(28, 0); c.lineTo(-22, -14); c.lineTo(-10, 2); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ebdec4';
    c.beginPath(); c.moveTo(28, 0); c.lineTo(-10, 2); c.lineTo(-18, 13); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  function shotAct1(c, t, lt, dur) {
    // Locked-off asymmetric wide stage — let the WORLD move instead of spamming camera push-in!
    drawSky(c, [[0, '#3e5478'], [0.55, '#869bb5'], [1, '#e8d4b8']]);
    FX.drawPaperCloud(c, 740 + lt * 18, 128, 0.92, '#f2eadc');

    // Giant left-third European station arch & custom ticking clock
    FX.drawOrganicShape(c, [[-30, 80], [420, 80], [430, 560], [-30, 560]], {
      fillStyle: '#c8b49c', strokeStyle: INK, lineWidth: 3, wobble: 1.5, seed: 101,
    });
    c.save(); c.translate(220, 235);
    c.fillStyle = '#fdf7e8'; c.strokeStyle = '#6b5644'; c.lineWidth = 5;
    c.beginPath(); c.arc(0, 0, 74, 0, Math.PI * 2); c.fill(); c.stroke();
    const minAng = lt * 1.4;
    c.strokeStyle = INK; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -40); c.moveTo(0, 0); c.lineTo(Math.sin(minAng) * 56, -Math.cos(minAng) * 56); c.stroke();
    c.restore();

    // Sweeping golden dawn light beam expanding across platform as time ticks
    c.save();
    const beamX = lerp(420, 1080, easeOut(lt / dur));
    const g = c.createLinearGradient(420, 140, beamX, 560);
    g.addColorStop(0, 'rgba(255, 232, 162, 0.34)'); g.addColorStop(1, 'rgba(255, 232, 162, 0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(420, 120); c.lineTo(beamX, 560); c.lineTo(420, 560); c.closePath(); c.fill();
    c.restore();

    FX.drawTornLayer(c, W, H, x => 520 + Math.sin(x * 0.008) * 3, '#dfd0b8', { seed: 105 });
    FX.drawGroundPlanks(c, W, 524, H + 30, 10);

    // Lone tiny figure on right-third reacting to a mysterious incoming paper plane
    const planeP = seg(lt, 0.35, 1.95);
    const [px, py] = FX.arcPt([1320, 120], [925, 515], 130, planeP);
    drawCustomPaperPlane(c, px, py, lerp(-0.35, 0.12, planeP), 1.05);

    drawChibiSticker(c, 985, 488, 0.62, cast.girl({
      view: 'q', flip: true, pose: planeP > 0.85 ? 'reach' : 'stand',
      emotion: planeP > 0.6 ? 'surprised' : 'dot', t,
    }));

    if (lt < 0.38) FX.drawTransition(c, W, H, 'iris', 1 - easeOut(lt / 0.38), { cx: 985, cy: 480, col: '#222634' });
  }

  window.StorybookTimeline.shots([[0.0, shotAct1]]);
})();
