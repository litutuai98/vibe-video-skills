/**
 * act1.js — Modular Act 1 Scene Unit (owned independently by Act 1 Animator Agent).
 * Calls `shots([[startT, fn], ...])`; `timeline.js` automatically merges and sorts all acts!
 */
(() => {
  function shotRainStation(t, lt, dur) {
    camBegin(960 + 18 * Math.sin(lt * 0.7), 540, 1 + 0.03 * lt);
    boilSeed('sky1');
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: '#273156', ink: null });
    paint(ellPts(960, 260, 1400, 520, 32, 30), { fill: '#4B5580', fillOp: 130, bleed: 0.35, ink: null });

    window.MV_WORLD.drawVillageRow('houses1');

    boilSeed('plat1');
    paint(rectPts(-160, 760, W + 320, 420), { wash: '#7C7E8C', sw: 1.1 });
    paint(rectPts(-160, 760, W + 320, 22), { wash: '#D4B662', ink: null });

    boilSeed('lamp1');
    inkLine([[470, 785], [472, 290], [555, 292]], 2.0, PAL.ink);
    paint(rectPts(535, 292, 42, 54), { wash: '#FFF1B8', sw: 1.0 });
    glow(556, 330, 260, '#FFD27A', 0.85);

    boilSeed('bench1');
    paint(rectPts(760, 690, 400, 34), { wash: '#A37B5C', sw: 1.1 });
    paint(rectPts(760, 738, 400, 32), { wash: '#8E684B', sw: 1.1 });
    inkLine([[800, 690], [800, 845]], 1.8, PAL.ink);
    inkLine([[1120, 690], [1120, 845]], 1.8, PAL.ink);

    const mood = emotions(lt, [[0, 'sad'], [1.9, 'thinking']]);
    const tr = turn(lt, 1.8, 2.35, 0, 0.125);
    clawd(960, 792, 26, window.MV_WORLD.cast.lead({ ...mood, ...tr }));

    boilSeed('rain1');
    for (let i = 0; i < 24; i++) {
      const rx = ((hash(i * 13) * W - t * 90) % W + W) % W;
      const ry = ((hash(i * 29) * H + t * 560) % H);
      inkLine([[rx, ry], [rx - 12, ry + 48]], 0.55, '#C8D8EA', 'inkfine');
    }
    camEnd();

    if (lt < 0.45) iris(960, 620, lerp(0, 1600, easeOut(lt / 0.45)));
    if (lt > dur - 0.30) brushWipe((lt - (dur - 0.30)) / 0.60, ['#2F3C7A', '#E8AA38']);
  }

  shots([[0.0, shotRainStation]]);
})();
