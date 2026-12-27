/**
 * shared_world.js — Showrunner / Art Director Shared Asset Bible (Phase 2).
 *
 * Owned exclusively by the Showrunner Agent so parallel Scene Animator Agents (`act1..act4.js`)
 * share identical cast presets, math/easing utilities, 3-role palettes, and recurring landmarks.
 */
(() => {
  const W = 1280, H = 720;
  window.PROJECT = window.PROJECT || { duration: 8.0, bpm: 120, offset: 0 };

  const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
  const easeIn = t => { t = clamp(t); return t * t * t; };
  const easeInOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const backOut = t => { t = clamp(t); const s = 1.65; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
  const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  function drawSky(c, stops) {
    const g = c.createLinearGradient(0, 0, 0, H);
    for (const [o, col] of stops) g.addColorStop(o, col);
    c.fillStyle = g;
    c.fillRect(-160, -120, W + 320, H + 240);
  }

  // Default cast presets (customize per song in Phase 2!)
  const cast = {
    boy: (extra = {}) => ({
      gender: 'boy', hairStyle: 'short', hairCol: '#3d3430',
      outfit: 'coat', outfitCol: '#8496a9', accentCol: '#d56d5c',
      scarf: true, scarfCol: '#cc6b5c', seed: 11, ...extra,
    }),
    girl: (extra = {}) => ({
      gender: 'girl', hairStyle: 'long', hairCol: '#3b302c',
      outfit: 'coat', outfitCol: '#efe8da', accentCol: '#e58882',
      scarf: true, scarfCol: '#d16d5e', seed: 23, ...extra,
    }),
  };

  window.SB_WORLD = { W, H, INK: '#3b332f', clamp, lerp, seg, easeOut, easeIn, easeInOut, backOut, hash, drawSky, cast };

  window.renderCharacterSheet = function() {
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    window.StorybookChars.drawCharacterSheet(ctx, W, H);
  };
})();
