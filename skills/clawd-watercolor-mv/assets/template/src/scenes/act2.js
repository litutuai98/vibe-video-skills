/**
 * act2.js — Modular Act 2 Scene Unit (owned independently by Act 2 Animator Agent).
 */
(() => {
  function shotSunClimax(t, lt, dur) {
    const hitShake =
      (lt > 0.28 && lt < 0.48 ? 15 * (1 - (lt - 0.28) / 0.20) : 0) +
      (lt > 0.60 && lt < 0.80 ? 16 * (1 - (lt - 0.60) / 0.20) : 0) +
      (lt > 0.92 && lt < 1.12 ? 18 * (1 - (lt - 0.92) / 0.20) : 0) +
      (lt > 1.24 && lt < 1.48 ? 22 * (1 - (lt - 1.24) / 0.24) : 0);
    const [sx, sy] = hitShake > 0.2 ? shakeXY(t, hitShake) : [0, 0];

    camBegin(960 + sx, 540 + sy, 1 + 0.04 * lt);
    boilSeed('sky2');
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: '#F7EBD5', ink: null });
    paint(rectPts(-200, -200, W + 400, 760), { fill: '#8EC3E6', fillOp: 155, bleed: 0.35, ink: null });
    paint(ellPts(1560, 210, 190, 190, 28, 12), { wash: '#F5C452', fill: '#FFE28A', fillOp: 130, bleed: 0.35, ink: null });
    glow(1560, 210, 320, '#FFE082', 0.65);

    boilSeed('hill2');
    paint(ellPts(960, 1140, 1550, 440, 40, 14), { wash: '#7CA866', sw: 1.3 });
    paint(ellPts(420, 1160, 920, 340, 32, 12), { wash: '#658F52', sw: 1.1 });

    const mood = emotions(lt, [[0, 'surprised'], [0.45, 'excited'], [1.3, 'laugh']]);
    const h1 = jump(lt, 0.30, 0.72, 3.2);
    const h2 = jump(lt, 1.14, 1.65, 3.8);
    clawd(960 + Math.sin(lt * 1.6) * 65, 845, 29, window.MV_WORLD.cast.lead({
      ...mood,
      dy: (mood.dy || 0) + h1.dy + h2.dy,
      sq: (mood.sq || 0) + h1.sq + h2.sq,
      hat: 'crown',
    }));

    camEnd();
    if (lt < 0.30) brushWipe(0.5 + lt / 0.60, ['#2F3C7A', '#E8AA38']);
    if (lt > dur - 0.32) brushWipe((lt - (dur - 0.32)) / 0.64, ['#E8AA38', '#1F2550']);
  }

  shots([[3.0, shotSunClimax]]);
})();
