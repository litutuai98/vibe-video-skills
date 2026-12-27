# Universal Typography & Subtitle System (`SubtitleBus` + `drawWorldText`)

Shared text architecture for `vibe-video-skills`. Ensures crisp legibility on mobile feeds without stealing focus from animation.

---

## 1. Single Reading Focus Rule (R3)

At any timestamp `t`, the screen may have **at most ONE primary text-reading task**:
1. **`bottom`**: Standard bottom bilingual subtitles (compact safe-zone strip, one cohesive style per song).
2. **`highlight`**: Selective beat-synced centerpiece/poetic title (`CLIMAX_EVENTS`, at most 1–2 per song on true musical peaks).
3. **`world`**: Diegetic text embedded inside the scene (`drawWorldText`), owned by a physical object or space (signs, neon, notes, speech graphics, sky typography, paper strips — drawn by the scene, never hardcoded prop libraries).

## 2. Automatic Deduplication (`SubtitleBus`)

`window.SubtitleBus` tracks active text bounding boxes every frame and resolves conflicts automatically when `autoDedupe` is active (default `true` in new templates; backward-compatible with older projects):
- `bottomMode(t, activeLine, climaxEvents)` returns:
  - `'hidden'` when an active `CLIMAX_EVENTS` item sets `suppressBottom: true`, OR when `activeLine.carrier` hands the line to world text;
  - `'en_only'` when an active `highlight`/`world` text overlaps the bottom Chinese line by `>= 60%` (character containment / LCS after stripping spaces & punctuation) — bottom shows only the compact English translation so the same Chinese line NEVER appears twice simultaneously;
  - `'full'` otherwise.
- Every subtitle, climax, and world-text call pushes `{ x, y, w, h, kind, text }` to `SubtitleBus.boxes`.

## 3. World-Space Text API (`drawWorldText`)

One unified API in both engines (respects camera transform & scene Z-order so objects can occlude or light it):
- **Clawd**: `StoryFX.drawWorldText(txt, x, y, size, col, opts)`
- **Storybook**: `StorybookFX.drawWorldText(ctx, txt, x, y, size, col, opts)`

Common `opts`: `{ font, weight, stroke, strokeW, shadow, glow: { col, r, a }, rot, vertical, spacing, maxWidth, align, wobble, perChar: (i, t) => ({ dx, dy, scale, alpha, rot }), alpha, t }`. (In `storybook-chibi-mv`, pass current time via `opts.t` when using `perChar`.) Layout uses real proportional `measureText()` advances (so Latin & mixed text never overflows), auto-shrinks cleanly when `maxWidth` is exceeded, and returns `{ x, y, w, h }` registered with `SubtitleBus`. Size badges, stamps, or ribbons from `maxWidth` or the returned bbox so text never clips.

**Usage Guidelines**:
- Keep world text punchy (1–4 characters or short phrase) so it stays legible at `360px` mobile width.
- Tie world text to causal motion (lit on beat, carried by wind, revealed by an opening, reacted to by a character) — never float unmotivated labels. When setting `carrier` on a bottom lyric line, make sure the scene renders matching world text during that exact time window.
- Keep all text clear of character faces, active hands, and focal props (24px clearance verified via `--sub-boxes`).

## 4. `lyrics.js` Unified Schema

```js
window.LYRICS_CONFIG = { autoDedupe: true };
// Each bottom lyric line:
{ start, end, zh, en, style, carrier?: 'sign' | 'note' | 'sky' | ... }
// Optional selective climax/world events:
{ type: 'impact' | 'poetry' | 'world', start, end, zh?, en?, items?, suppressBottom?: true, x?, y?, size? }
```
