/**
 * lyrics.js — Verified Bilingual Subtitles & Selective Climax FX (Owned by Auditor / Showrunner).
 * Keep ONE cohesive subtitle style ('q_sticker', 'ink_ribbon', or 'poetry_float').
 * With `LYRICS_CONFIG.autoDedupe = true`, SubtitleBus automatically prevents duplicate ZH text
 * when a CLIMAX_EVENTS item or StoryFX.drawWorldText(...) covers the same line.
 */
(() => {
  window.LYRICS_CONFIG = { autoDedupe: true };

  window.BILINGUAL_LYRICS = [
    {
      start: 0.25, end: 2.80,
      zh: '细雨落进旧车站的夜色里',
      en: 'Soft rain drifts across the old station night',
      style: 'q_sticker',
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
      style: 'q_sticker',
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
      y: 260,
      size: 136,
      speedLines: false,
    },
  ];
})();
