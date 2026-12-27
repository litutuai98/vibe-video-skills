// Original generic template lyrics (zero song / brand references).
// The same strings feed the integrated stage and the fallback captions (autoDedupe hides duplicates).
window.LYRICS_CONFIG = { mode: 'integrated', autoDedupe: true };
window.LYRICS = [
  [0, 2.7, 'opening', '凌晨的桌面'],
  [3, 4.44, 'fold', '把心事折进信里'],
  [4.44, 6, 'seal', '寄给明天的自己'],
  [6, 8.74, 'windows', '六扇窗一起亮'],
  [10.45, 12, 'lamp', '留一盏灯给夜晚'],
].map(([start, end, carrier, zh]) => ({ start, end, carrier, zh }));
window.CLIMAX_EVENTS = [];
