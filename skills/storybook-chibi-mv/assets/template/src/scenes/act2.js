/**
 * act2.js — TECHNICAL PIPELINE FIXTURE ONLY (DO NOT COPY THIS STORY OR FRAMING).
 * Demonstrates: off-center clipped window close-up (`clipOpening`), surreal custom drawing
 * (floating origami whale gliding past a coastal viaduct), and true foreground occlusion.
 */
(() => {
  const { W, H, INK, lerp, seg, easeInOut, drawSky, cast } = window.SB_WORLD;
  const FX = window.StorybookFX;
  const { drawChibiSticker } = window.StorybookChars;

  function drawOrigamiWhale(c, x, y, s, t) {
    c.save(); c.translate(x, y + Math.sin(t * 2.5) * 10); c.scale(s, s);
    c.fillStyle = '#7bb8e0'; c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-90, 0); c.lineTo(-30, -44); c.lineTo(68, -24); c.lineTo(105, 8);
    c.lineTo(42, 34); c.lineTo(-54, 28); c.closePath(); c.fill(); c.stroke();
    // Tail fluke
    c.fillStyle = '#62a0cb';
    c.beginPath(); c.moveTo(-88, 2); c.lineTo(-132, -28); c.lineTo(-118, 6); c.lineTo(-134, 34); c.closePath(); c.fill(); c.stroke();
    // Paper fold crease
    FX.drawHandLine(c, -30, -44, 42, 34, { strokeStyle: 'rgba(255,250,238,0.65)', lineWidth: 2, seed: 88 });
    c.restore();
  }

  function shotAct2(c, t, lt, dur) {
    // Warm timber interior carriage wall (asymmetric left third solid wall, right 2/3 clipped window!)
    c.fillStyle = '#8b634b'; c.fillRect(0, 0, W, H);
    FX.drawHandLine(c, 360, 0, 360, H, { strokeStyle: 'rgba(59,51,47,0.35)', lineWidth: 3, seed: 201 });

    FX.clipOpening(c, 410, 82, 795, 510, 34, (ic) => {
      drawSky(ic, [[0, '#58b0e4'], [0.55, '#b6e2f8'], [1, '#fce6be']]);
      const pan = lt * 140;
      FX.drawPaperCloud(ic, 1180 - pan * 0.45, 195, 0.85, '#fbf7ee');
      // Surreal floating origami whale gliding across the sunlit viaduct outside!
      drawOrigamiWhale(ic, lerp(1160, 560, easeInOut(lt / dur)), 245, 0.92, t);
      FX.drawTornLayer(ic, W, H, x => 448 + Math.sin((x + pan) * 0.012) * 10, '#5ea6cc', { seed: 210 });
      // Tight close-up character leaning inside the carriage window looking out in awe!
      drawChibiSticker(ic, 565, 520, 1.62, cast.girl({
        view: 'q', pose: 'stand', emotion: lt > 0.9 ? 'excited' : 'surprised', shadow: false, t,
      }));
    }, { interiorCol: '#88c8ec', frameCol: INK, frameW: 6, glassGlare: true });

    FX.drawSceneLighting(c, W, H, {
      ambientCol: 'rgba(42, 28, 22, 0.14)',
      lightX: 840, lightY: 260, lightR: 460, lightCol: 'rgba(255, 232, 168, 0.22)',
    });
  }

  window.StorybookTimeline.shots([[2.67, shotAct2]]);
})();
