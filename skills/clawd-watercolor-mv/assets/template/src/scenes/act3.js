/**
 * act3.js — Modular Act 3 Scene Unit (owned independently by Act 3 Animator Agent).
 */
(() => {
  function shotStarFinale(t, lt, dur) {
    camBegin(960, 540, 1 + 0.03 * lt);
    boilSeed('sky3');
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: '#1E254D', ink: null });
    paint(ellPts(960, 720, 1500, 520, 32, 35), { fill: '#57457A', fillOp: 135, bleed: 0.4, ink: null });

    const stY = 420 + Math.sin(lt * 2.2) * 14;
    glow(960, stY, 260, '#FFE38E', 0.92);
    boilSeed('heroStar');
    const sp = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2;
      const r = i % 2 === 0 ? 64 : 28;
      sp.push([960 + Math.cos(a) * r, stY + Math.sin(a) * r]);
    }
    paint(sp, { wash: '#F9D66B', sw: 1.4 });

    for (let i = 0; i < 24; i++) {
      const sx = hash(i * 41) * W, sy = hash(i * 67) * 580;
      const a = 0.35 + 0.65 * Math.sin(t * (2.5 + hash(i) * 3) + i);
      glow(sx, sy, 20, '#FFF2C2', a * 0.65);
    }

    boilSeed('hill3');
    paint(ellPts(960, 1140, 1500, 390, 36, 12), { wash: '#31454E', sw: 1.2 });

    const mood = emotions(lt, [[0, 'hopeful'], [1.1, 'love']]);
    clawd(960, 840, 28, window.MV_WORLD.cast.lead({ ...mood, hat: 'flower' }));

    const at = toScreen(960, 680);
    camEnd();

    if (lt < 0.32) brushWipe(0.5 + lt / 0.64, ['#E8AA38', '#1F2550']);
    if (lt > dur - 0.50) iris(...at, lerp(1600, 0, ease((lt - (dur - 0.50)) / 0.50)));
  }

  shots([[6.0, shotStarFinale]]);
})();
