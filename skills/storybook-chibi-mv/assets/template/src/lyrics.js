/**
 * lyrics.js — Verified Bilingual Subtitles & Selective Climax FX (Owned by Auditor / Showrunner).
 * Keep ONE cohesive style across the song ('q_tiles' or 'poetry_washi').
 * With `LYRICS_CONFIG.autoDedupe = true`, SubtitleBus automatically prevents duplicate ZH text
 * when a CLIMAX_EVENTS item or StorybookFX.drawWorldText(...) covers the same line.
 */
(() => {
  window.LYRICS_CONFIG = { autoDedupe: true };

  window.LYRICS = [
    { zh: '把回忆拼好给你', en: 'Piece every memory back for you', start: 0.25, end: 2.55, style: 'q_tiles' },
    { zh: '有你在的日子里', en: 'In every bright day spent with you', start: 2.80, end: 5.15, style: 'q_tiles' },
    { zh: '星光也为你亮起', en: 'Even the night stars light up for you', start: 5.45, end: 7.75, style: 'q_tiles' },
  ];

  window.CLIMAX_EVENTS = [
    { type: 'poetry', start: 5.70, end: 7.55, zh: '星 光 为 你 亮 起', en: 'Stars Shine Bright For You', y: 168 },
  ];
})();
