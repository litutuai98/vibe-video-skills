// sheets.js: Clawd's model sheets, as standalone loops. They're reference for you (and the model), not part of a video,
// so they're the one place labels are fine. Scrub them at studio.html?loop=views or ?loop=emotions, or render:
//   node render.mjs --loop=emotions --sheet=1 --cols=1 --w=1920 --out=docs/emotions.jpg
(() => {
  const label = (txt, x, y, size = 20) => letter(txt, x, y, size, PAL.ink, { ink: false, alpha: .8 });
  const floor = (y, x0 = 0, x1 = W) => inkLine([[x0 + 40, y + 6], [W / 2, y + 4], [x1 - 40, y + 7]], .6, mixCol(PAL.paper, PAL.ink, .35), 'inkfine', .5);

  // Every emotion in EMO, alive. Order follows EMO.
  LOOPS.emotions = t => {
    const names = Object.keys(EMO), cols = 8, cw = W / cols, ch = H / 4;
    names.forEach((name, i) => {
      const cx = cw * (i % cols) + cw / 2, gy = ch * Math.floor(i / cols) + ch - 58;
      clawd(cx, gy, 11, feel(name, t, { seed: i }));
      label(name, cx, gy + 32);
    });
    for (let r = 0; r < 4; r++) floor(ch * r + ch - 58);
  };
  LOOPS.emotions.len = 4;

  // Views, motion helpers, hats.
  LOOPS.views = t => {
    // row 1: the five key views (flip any of them to face left)
    const views = ['front', 'q', 'side', 'qback', 'back'];
    views.forEach((v, i) => { const x = 240 + i * 360; clawd(x, 420, 19, { ...feel('neutral', t, { seed: i }), view: v }); label(v, x, 462, 24); });
    floor(420);
    // row 2: motion
    const y2 = 730, u2 = 13, row = [
      ['walk (side)', x => clawd(x, y2, u2, { ...move('walk', t), view: 'side' })],
      ['turn / spinView', x => clawd(x, y2, u2, { ...feel('happy', t), ...spinView(Math.floor(t * 2) / 8) })],
      ['smear', x => clawd(x, y2, u2, { ...feel('excited', t), view: 'side', smear: .8, smearDir: 1, dx: Math.sin(t * TAU / 2) * .3 })],
      ['jump', x => { const k = t % 1.5; clawd(x, y2, u2, { ...feel('happy', t), ...jump(k, .35, .95, 3) }); }],
      ['take', x => clawd(x, y2, u2, { ...feel('surprised', t), ...take(t % 2, .5, 1.2), emoteAge: (t % 2) - .5, emoteK: seg(t % 2, .5, .7) })],
      ['lid', x => clawd(x, y2, u2, { ...feel('laugh', t), mouth: null, lid: .35 + .3 * Math.abs(Math.sin(t * TAU * 1.5)) })],
    ];
    row.forEach(([name, f], i) => { const x = 180 + i * 312; f(x); label(name, x, y2 + 38); });
    floor(y2);
    // row 3: hats
    const hats = ['party', 'hard', 'crown', 'halo', 'wizard', 'top', 'fedora', 'band', 'beanie', 'bow', 'flower', 'headphones', 'cat', 'masq', 'bowtie'];
    hats.forEach((h, i) => { const x = 82 + i * 125.5; clawd(x, 985, 8, { ...feel('neutral', t, { seed: i }), hat: h }); label(h, x, 1015, 17); });
    floor(985);
  };
  LOOPS.views.len = 4;

  // Color palettes, styled character archetypes, and multi-character cast pairings.
  LOOPS.variants = t => {
    const heading = (txt, y) => letter(txt, W / 2, y, 22, mixCol(PAL.ink, PAL.clay, .25), { ink: false, alpha: .75 });
    // row 1: 10 watercolor body colorways
    heading('10 WATERCOLOR BODY COLORWAYS  (color: ...)', 62);
    const colors = [
      ['clay', 'happy'], ['pink', 'love'], ['peach', 'excited'], ['gold', 'proud'], ['mint', 'playful'],
      ['sky', 'hopeful'], ['lavender', 'idea'], ['cream', 'shy'], ['berry', 'laugh'], ['charcoal', 'cool'],
    ];
    colors.forEach(([colName, emo], i) => {
      const x = 116 + i * 187.5, y = 290;
      clawd(x, y, 10.8, { ...feel(emo, t, { seed: i, tint: null }), color: colName });
      label(colName, x, y + 32, 19);
    });
    floor(290);

    // row 2: 8 styled cast() archetypes
    heading('STYLED CAST ARCHETYPES  (cast("sakura"), cast("mint"), ...)', 395);
    const presets = [
      ['sakura', 'happy'], ['peach', 'hopeful'], ['sunny', 'starstruck'], ['mint', 'excited'],
      ['sky', 'love'], ['lavender', 'hopeful'], ['snow', 'happy'], ['noir', 'cool'],
    ];
    presets.forEach(([p, emo], i) => {
      const x = 148 + i * 232, y = 635;
      clawd(x, y, 12.2, { ...feel(emo, t, { seed: i + 20, tint: null }), ...cast(p) });
      label(p, x, y + 34, 20);
    });
    floor(635);

    // row 3: multi-character duets, colorful squad & proportion variants
    heading('DUETS, COLORFUL SQUADS & PROPORTION VARIANTS  (sx / sy)', 740);
    const y3 = 975;
    // Left: terracotta + pink duet
    clawd(245, y3, 13.2, { ...feel('happy', t, { seed: 41, tint: null }), color: 'clay', view: 'q' });
    clawd(455, y3, 13.2, { ...feel('love', t, { seed: 42, tint: null }), ...cast('sakura'), view: 'q', flip: true });
    label('duet (clay + sakura)', 350, y3 + 36, 20);

    // Center: colorful 4-member squad
    clawd(730, y3, 11.2, { ...feel('excited', t, { seed: 43, tint: null }), ...cast('mint') });
    clawd(890, y3, 11.5, { ...feel('laugh', t, { seed: 44, tint: null }), ...cast('sunny') });
    clawd(1050, y3, 11.5, { ...feel('playful', t, { seed: 45, tint: null }), ...cast('berry') });
    clawd(1210, y3, 11.2, { ...feel('hopeful', t, { seed: 46, tint: null }), ...cast('lavender') });
    label('colorful squad / band', 970, y3 + 36, 20);

    // Right: build & scale variants (tiny, classic, tall)
    clawd(1415, y3, 12.2, { ...feel('shy', t, { seed: 47, tint: null }), ...cast('tiny') });
    clawd(1590, y3, 12.2, { ...feel('happy', t, { seed: 48, tint: null }), color: 'clay' });
    clawd(1770, y3, 12.2, { ...feel('proud', t, { seed: 49, tint: null }), ...cast('tall') });
    label('builds (tiny / classic / tall)', 1592, y3 + 36, 20);
    floor(y3);
  };
  LOOPS.variants.len = 4;
})();
