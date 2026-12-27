# Single-Frame Illustration, Depth & Lighting Standard (`clawd-watercolor-mv`)

Every paused frame must hold up as a hand-painted watercolor illustration with unmistakable silhouette clarity at 360px mobile width.

---

## 1. Anti-Procedural Craft & Organic Variation
- Never ship bare rectangles, perfect circles, copy-pasted grids, or uniform mechanical outlines. Break silhouettes into functional sub-parts and use `organicPoly()`, `wobbleLine()`, `through()`, and jittered vertices (`rrPts()`, `ellPts()`).

## 2. Disciplined 3-Role Color Script & Readability Floor
- Lock per-chapter **Primary Field (60–70%)**, **Secondary Structure (20–30%)**, and **Accent (5–15%)** without muddy grey soup.
- **Silhouette & Partner Separation Floor** (genre-agnostic — never force a fixed dark/bright curve across songs):
  - Every foreground hero and key prop must remain separable from its background under `--silhouette` (a solid black/white silhouette means contrast failed).
  - In dark or saturated scenes, give characters and partners crisp local illumination (`drawLightPool`, `applyLightResponse`, `drawRimLight`) or clear value/hue separation so secondary characters never vanish into the background.

## 3. Multi-Plane Depth & Stroke Hierarchy
- Every shot should contain at least **2 spatial depth layers** (subject + parallax background or foreground occluder via `parallaxX()` / `drawForegroundPass()`).
- **Depth-Tiered Stroke Weight**:
  - **Foreground (`fg`)**: bold `'ink'` (`sw: 1.5–2.2`), sharpest contrast.
  - **Midground (`mg`)**: medium `'ink'` / `'inkfine'` (`sw: 0.7–1.2`), moderate detail.
  - **Background (`bg`)**: delicate `'inkfine'` (`sw: 0.4–0.65`) or omitted outlines (`ink: null`) + soft bleeding washes (`bleed: 0.25–0.38`) and atmospheric tint.
- Preserve **25–40% uncluttered negative space** so faces, gestures, and world text read immediately.

## 4. Localized Light & Grounded Physical Unity
- Prefer **localized event-driven light pools** (`drawLightPool`, `applyLightResponse`, `envelope`) over flat screen-wide tints alone so lamps, stage lights, sunlight, or bursts physically illuminate nearby faces and architecture.
- Obey gravity, inertia, true foreground occlusion (`clipWindow`), and grounded contacts (`contactShadow`, `clawdAnchors`, `anchorTo`).

## 5. Anti-Wallpaper Backdrop Architecture & Framing
- **Never write one fixed frontal `drawMainBackdrop()` helper in `shared_world.js` and stamp it across most acts with only a sky tint swap.** Decompose recurring locations into modular components (sky washes, horizons, landmark silhouettes, foreground occluders, close-up surface textures) and recompose them per shot angle (`Plate ID` in `directing-core.md`).
- Mix extreme wides (`u = 10–16`), mediums (`u = 20–28`), and close-ups (`u = 40–70`), plus top-down / low-angle / over-the-shoulder perspectives; avoid consecutive centered eye-level front shots.
- Prefer spatial, lighting, and material metaphors over floating stock emoji icons.
- Full pixel QA acceptance gates live in [lyric-sync-qa.md](lyric-sync-qa.md).
