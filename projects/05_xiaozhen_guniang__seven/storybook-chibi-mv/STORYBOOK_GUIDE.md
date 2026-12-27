# STORYBOOK_GUIDE.md — Cut-Paper Engine Quickstart

Read with `references/directing-core.md`, `references/identity.md`, and `references/text-system.md` before coding scenes.

## Five Hard Engine Rules

1. **Depth-Tiered Cut-Paper Layers**: Always pass `depth: 'fg' | 'mg' | 'bg'` on `drawChibiSticker` and `drawTornLayer` (max 1 `fg` focus group per shot; add `tone` on `bg` characters). Pair with `parallaxX()` and `drawForegroundPass()` so every shot has ≥2 depth planes.
2. **Grounded Support-Pivot Acting**: Use `front`/`q`/`side`/`back` (`side` for horizontal travel, `q`+`flip` for duets), grounded poses (`sit` with `seatY`, `kneel`, `hug` with `hugReach`, `reach` with `reachAmt`), `StorybookChars.anchors()` + `anchorTo()`, `gesture()`, and `actAfter()` for delayed partner responses.
3. **Localized Light & Generic Physics**: Light characters with `drawLightPool()` + `applyLightResponse()` + `envelope()`. Use `sampleTrajectory()` + `handoff()` for breaks/throws, `emitBurst(c, spec, t)` for any particle/petal/confetti/spark burst, and `drawMirror(c, W, H, surfaceY, drawFn, opts)` for water/glass/floor reflections.
4. **Single Reading Focus & World Text**: Keep `LYRICS_CONFIG.autoDedupe = true` in `src/lyrics.js` so `SubtitleBus` prevents duplicate ZH subtitles. Embed punchy world text via `StorybookFX.drawWorldText(ctx, txt, x, y, size, col, opts)`.
5. **Pixel-Falsifiable QA**: Verify with the 5 render modes below before final export; never copy starter `act1..act4.js` fixture layouts.

## Render & Audit Quickstart

```bash
node scripts/render.mjs --project <dir> --character-sheet
node scripts/render.mjs --project <dir> --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration <sec>
node scripts/render.mjs --project <dir> --auto-shots --silhouette --nosub --duration <sec>
node scripts/render.mjs --project <dir> --times=<t1,t2,...> --mobile-360 --sub-boxes --duration <sec>
node scripts/render.mjs --project <dir> --strip=<a>:<b> --fps 10 --no-decor --nosub
node scripts/render.mjs --project <dir> --metrics --audio-map --fps 4 --duration <sec>
node scripts/render.mjs --project <dir> --video --workers 4 --duration <sec> --fps 30 --audio <audio>
```
