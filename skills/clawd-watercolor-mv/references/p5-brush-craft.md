# Hand-Painted Watercolor, Universal Primitives & Boil Craft Guide (`clawd-watercolor-mv`)

Inspect `ANIMATION_GUIDE.md` and `docs/emotions.jpg`, `docs/views.jpg`, `docs/variants.jpg` before coding scenes.

## 1. Crisp Foreground vs. Soft Watercolor Atmosphere
- **Foreground characters & focal props**: Opaque `wash` + crisp `'ink'` outline (`paint(pts, { wash, sw })`).
- **Skies, clouds, haze, shadows**: Translucent bleeding watercolor `fill` (`bleed: 0.25–0.38`, `ink: null`) or `StoryFX.drawSoftBlob(x, y, r, col, opts)`.
- **Paper grain**: `core.js` automatically composites cotton paper (`paperG`) and `multiply` grain (`grainC`).

## 2. Independent 12 fps Boil & `--no-decor` Auditability
- Always call a unique `boilSeed('unique_key')` before each static layer or prop so moving elements never jitter static backgrounds.
- Under `--no-decor` (`window.NO_DECOR` / `window.FREEZE_BOIL`), `BOILN` freezes at `0` and decorative `glow()` / `flash()` / `shakeXY()` / `emitBurst()` early-return so motion audits measure true acting and camera work.

## 3. Universal Engine Primitives (`core.js`, `clawd.js`, `story_fx.js`)
- **Depth & Camera**: `parallaxX(x, factor, camX)` (far `~0.35`, mid `~0.7`, hero `1.0`, fg `~1.4`), `drawForegroundPass(fn, dx)` for fast passing occluders.
- **Localized Light & Contrast**: `envelope(t, t0, { attack, hold, decay, power })`, `drawLightPool(x, y, r, col, intensity, opts)`, `applyLightResponse(x, y, r, col, intensity)` (lights already-painted characters/surfaces via additive 2D composite), `drawSoftBlob(x, y, r, col, opts)`.
- **Character Anchors & Acting**: `clawdAnchors(x, y, u, o)` returns `{ head, handL, handR, hip, footL, footR, top, bottom }` in world coordinates; `gesture(t, t0, t1, { anticipation, extend, overshoot, settle, miss })`; `actAfter(cueT, lag)` for staggered partner replies.
- **Continuity, Emitters & Mirrors**: `sampleTrajectory(P, opts)` (`pts`, `at(k)`, `tangent(k)`, `speed(k)`), `handoff(state, dt, { gravity, drag })` for velocity-preserving breaks/throws/splits, `emitBurst(spec, t)` (generic particle burst supporting `'dot'|'petal'|'confetti'|'spark'|'custom'`, delay, gravity, flip, glow), `drawMirror(surfaceY, drawFn, opts)` (generic water/glass/floor mirror).
- **Colorways & Views**: `color` (`clay`, `pink`, `peach`, `gold`, `mint`, `sky`, `lavender`, `cream`, `berry`, `charcoal`, or hex), `cast(...)`, 5 drawn key views (`front`, `q`, `side`, `qback`, `back`), 31 acted emotions via `emotions(t, keys)`. Keep flat 2D (no 3D perspective projections).

## 4. Unified Typography (`SubtitleBus` + `drawWorldText`)
- See [text-system.md](text-system.md). Bottom subtitles (`q_sticker`, `ink_ribbon`, `poetry_float`) coordinate automatically with `CLIMAX_EVENTS` and `StoryFX.drawWorldText(txt, x, y, size, col, opts)` via `window.SubtitleBus` (no duplicate ZH lines).
- `waveWashWipe` / `bubbleWallWipe` are optional helpers for liquid motifs only — default to story-motivated `brushWipe`, `iris`, or match-cuts.
