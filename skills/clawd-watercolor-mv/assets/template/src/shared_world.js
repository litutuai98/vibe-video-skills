/**
 * shared_world.js — Showrunner / Art Director Shared Asset Bible (Phase 2).
 *
 * Owned exclusively by the Showrunner Agent so parallel Scene Animator Agents (act1..act4.js)
 * share identical cast presets, 3-role color scripts, recurring landmarks, and reusable props.
 */
(() => {
  window.MV_WORLD = {
    // Define per-act 3-role palettes (Primary 60-70%, Secondary 20-30%, Accent 5-15%)
    palettes: {
      act1: { primary: '#273156', secondary: '#7C7E8C', accent: '#FFD27A' },
      act2: { primary: '#8EC3E6', secondary: '#7CA866', accent: '#F5C452' },
      act3: { primary: '#1E254D', secondary: '#31454E', accent: '#FFE38E' },
    },

    // Define consistent cast presets shared across all acts
    cast: {
      lead: (extra = {}) => ({ color: 'clay', seed: 7, ...extra }),
    },

    // Reusable landmarks / props can be attached here by the Showrunner Agent
    drawVillageRow(boilKey = 'houses1') {
      boilSeed(boilKey);
      for (const [hx, hy, hw] of [[240, 620, 180], [520, 635, 150], [1420, 625, 175], [1690, 635, 160]]) {
        paint(rectPts(hx - hw / 2, hy, hw, 150), { wash: '#3A436B', sw: 1.0 });
        paint([[hx - hw * 0.62, hy], [hx, hy - 86], [hx + hw * 0.62, hy]], { wash: '#6B4E5E', sw: 1.0 });
        paint(rectPts(hx - 22, hy + 42, 44, 52), { wash: '#F2CA78', sw: 0.7 });
        glow(hx, hy + 68, 95, '#FFC766', 0.45);
      }
    },
  };
})();
