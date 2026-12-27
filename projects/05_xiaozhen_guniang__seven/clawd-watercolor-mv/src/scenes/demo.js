/**
 * demo.js: Showcase 9-second 3-act MV built on the full ClaudeAnimationBase + painted-animation
 * engine, demonstrating:
 *   Act 1 (0–3s): Gentle rainy-night station (soft watercolor wash, streetlamp glow, sad raincloud Clawd, poetic bilingual subtitle)
 *   Act 2 (3–6s): High-energy sunburst climax (jumping excited Clawd, radial manga burst, beat-synced center-screen lyric pop "奔→向→晴→空", Q-sticker bilingual subtitle)
 *   Act 3 (6–9s): Dreamy starry healing finale (floating starlight, hopeful->love Clawd with hearts, breathing poetic centerpiece, iris close)
 */
(() => {
  window.BILINGUAL_LYRICS = [
    {
      start: 0.25, end: 2.80,
      zh: '细雨落进旧车站的夜色里',
      en: 'Soft rain drifts across the old station night',
      style: 'poetry_float',
    },
    {
      start: 3.20, end: 5.80,
      zh: '心跳撞碎乌云奔向金色晴空',
      en: 'Heartbeats smash the clouds into a golden sky!',
      style: 'q_sticker',
    },
    {
      start: 6.20, end: 8.70,
      zh: '抬头看那颗星正为你亮起',
      en: 'Look up — that bright star is shining for you',
      style: 'ink_ribbon',
    },
  ];

  window.CLIMAX_EVENTS = [
    {
      type: 'impact',
      items: [
        { ch: '奔', at: 3.28, col: '#F4B63A', rot: -0.12 },
        { ch: '向', at: 3.60, col: '#EF7B5A', rot: 0.10 },
        { ch: '晴', at: 3.92, col: '#F4B63A', rot: -0.09 },
        { ch: '空', at: 4.24, col: '#EF7B5A', rot: 0.11 },
      ],
      end: 5.55,
      en: 'INTO THE GOLDEN SKY!',
      y: 350,
      size: 152,
      speedLines: true,
    },
    {
      type: 'poetry',
      start: 6.50,
      end: 8.50,
      zh: '星 光 为 你 亮 起',
      en: 'Every Star Lights Up For You',
      y: 250,
      col: '#FFF5E2',
    },
  ];

  // Act 1 (0–3s): Gentle Rainy Night Station (low arousal, cool palette)
  function shotRainStation(t, lt, dur) {
    camBegin(960 + 18 * Math.sin(lt * 0.7), 540, 1 + 0.03 * lt);
    boilSeed('sky1');
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: '#273156', ink: null });
    paint(ellPts(960, 260, 1400, 520, 32, 30), { fill: '#4B5580', fillOp: 130, bleed: 0.35, ink: null });

    // Distant village silhouettes
    boilSeed('houses1');
    for (const [hx, hy, hw] of [[240, 620, 180], [520, 635, 150], [1420, 625, 175], [1690, 635, 160]]) {
      paint(rectPts(hx - hw / 2, hy, hw, 150), { wash: '#3A436B', sw: 1.0 });
      paint([[hx - hw * 0.62, hy], [hx, hy - 86], [hx + hw * 0.62, hy]], { wash: '#6B4E5E', sw: 1.0 });
      paint(rectPts(hx - 22, hy + 42, 44, 52), { wash: '#F2CA78', sw: 0.7 });
      glow(hx, hy + 68, 95, '#FFC766', 0.45);
    }

    // Platform & bench
    boilSeed('plat1');
    paint(rectPts(-160, 760, W + 320, 420), { wash: '#7C7E8C', sw: 1.1 });
    paint(rectPts(-160, 760, W + 320, 22), { wash: '#D4B662', ink: null });

    // Streetlamp + warm glow cone
    boilSeed('lamp1');
    inkLine([[470, 785], [472, 290], [555, 292]], 2.0, PAL.ink);
    paint(rectPts(535, 292, 42, 54), { wash: '#FFF1B8', sw: 1.0 });
    glow(556, 330, 260, '#FFD27A', 0.85);

    // Bench
    boilSeed('bench1');
    paint(rectPts(760, 690, 400, 34), { wash: '#A37B5C', sw: 1.1 });
    paint(rectPts(760, 738, 400, 32), { wash: '#8E684B', sw: 1.1 });
    inkLine([[800, 690], [800, 845]], 1.8, PAL.ink);
    inkLine([[1120, 690], [1120, 845]], 1.8, PAL.ink);

    // Clawd sitting / turning with personal sad raincloud!
    const mood = emotions(lt, [[0, 'sad'], [1.9, 'thinking']]);
    const tr = turn(lt, 1.8, 2.35, 0, 0.125);
    clawd(960, 792, 26, { ...mood, ...tr });

    // Hand-drawn slanted rain lines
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

  // Act 2 (3–6s): Sunburst Climax with Beat-Synced Impact Shake on "奔→向→晴→空"!
  function shotSunClimax(t, lt, dur) {
    // Micro camera shake right on each lyric impact beat (3.28, 3.60, 3.92, 4.24)!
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

    // Rolling sunlit green hills
    boilSeed('hill2');
    paint(ellPts(960, 1140, 1550, 440, 40, 14), { wash: '#7CA866', sw: 1.3 });
    paint(ellPts(420, 1160, 920, 340, 32, 12), { wash: '#658F52', sw: 1.1 });

    // Big energetic Clawd jumping right on the beats!
    const mood = emotions(lt, [[0, 'surprised'], [0.45, 'excited'], [1.3, 'laugh']]);
    const h1 = jump(lt, 0.30, 0.72, 3.2);
    const h2 = jump(lt, 1.14, 1.65, 3.8);
    const hopDy = h1.dy + h2.dy;
    const hopSq = h1.sq + h2.sq;
    clawd(960 + Math.sin(lt * 1.6) * 65, 845, 29, {
      ...mood,
      dy: (mood.dy || 0) + hopDy,
      sq: (mood.sq || 0) + hopSq,
      hat: 'crown',
    });

    camEnd();

    if (lt < 0.30) brushWipe(0.5 + lt / 0.60, ['#2F3C7A', '#E8AA38']);
    if (lt > dur - 0.32) brushWipe((lt - (dur - 0.32)) / 0.64, ['#E8AA38', '#1F2550']);
  }

  // Act 3 (6–9s): Starry Twilight Healing Finale
  function shotStarFinale(t, lt, dur) {
    camBegin(960, 540, 1 + 0.03 * lt);
    boilSeed('sky3');
    paint(rectPts(-200, -200, W + 400, H + 400), { wash: '#1E254D', ink: null });
    paint(ellPts(960, 720, 1500, 520, 32, 35), { fill: '#57457A', fillOp: 135, bleed: 0.4, ink: null });

    // Glowing hero star + twinkling night stars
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

    // Hill & Clawd glowing warmly in love / hopeful
    boilSeed('hill3');
    paint(ellPts(960, 1140, 1500, 390, 36, 12), { wash: '#31454E', sw: 1.2 });

    const mood = emotions(lt, [[0, 'hopeful'], [1.1, 'love']]);
    clawd(960, 840, 28, { ...mood, hat: 'flower' });

    const at = toScreen(960, 680);
    camEnd();

    if (lt < 0.32) brushWipe(0.5 + lt / 0.64, ['#E8AA38', '#1F2550']);
    if (lt > dur - 0.50) iris(...at, lerp(1600, 0, ease((lt - (dur - 0.50)) / 0.50)));
  }

  shots([
    [0.0, shotRainStation],
    [3.0, shotSunClimax],
    [6.0, shotStarFinale],
  ]);
})();
