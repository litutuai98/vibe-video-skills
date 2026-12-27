/**
 * act3.js — TECHNICAL PIPELINE FIXTURE ONLY (DO NOT COPY THIS STORY OR FRAMING).
 * Demonstrates: wide pull-out camera, spatial morphing (flat horizon curving into a luminous
 * crescent bridge), and profile (`side`) travel leaving glowing world traces.
 */
(() => {
  const { W, H, lerp, seg, easeInOut, easeIn, drawSky, cast } = window.SB_WORLD;
  const FX = window.StorybookFX;
  const { drawChibiSticker } = window.StorybookChars;

  function shotAct3(c, t, lt, dur) {
    const p = easeInOut(lt / dur);
    // Pull-out (opposite of push-in!) revealing a curving glowing moon-bridge over twilight water
    FX.camBegin(c, W, H, W / 2, H / 2, lerp(1.08, 0.86, p));
    drawSky(c, [[0, '#18244c'], [0.50, '#36487a'], [0.85, '#cc8872'], [1, '#f4c88c']]);

    // Horizon line dynamically bends into an arched luminous bridge over the shot!
    const archH = lerp(0, 135, p);
    c.save();
    c.translate(-180, 0);
    FX.drawTornLayer(c, W + 360, H + 180, x => 520 - Math.sin(clamp01((x - 180) / W) * Math.PI) * archH, '#2e3c5e', {
      edgeCol: '#fae2a6', edgeW: 5, seed: 301,
    });
    c.restore();
    function clamp01(v) { return Math.max(0, Math.min(1, v)); }

    // Profile (`side`) walk traversing the bending horizon leaving glowing golden step-marks!
    const walkX = lerp(240, 940, p);
    for (let sx = 280; sx < walkX - 24; sx += 95) {
      const sy = 520 - Math.sin(clamp01(sx / W) * Math.PI) * archH;
      c.fillStyle = 'rgba(255, 224, 136, 0.85)';
      c.beginPath(); c.arc(sx, sy + 6, 7, 0, Math.PI * 2); c.fill();
    }
    const charY = 520 - Math.sin(clamp01(walkX / W) * Math.PI) * archH - 84;
    drawChibiSticker(c, walkX, charY, 0.84, cast.boy({
      view: 'side', pose: 'walk', emotion: 'happy', t,
    }));

    FX.drawParticles(c, W, H, t, 'sparkles', { count: 22, alpha: 0.78 });
    FX.camEnd(c);

    if (lt > dur - 0.50) FX.drawTransition(c, W, H, 'iris', easeIn(seg(lt, dur - 0.50, dur)), { cx: W / 2, cy: H / 2, col: '#1c2032' });
  }

  window.StorybookTimeline.shots([[5.25, shotAct3]]);
})();
