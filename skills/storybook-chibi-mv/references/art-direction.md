# Single-Frame Cut-Paper Craft, Depth & Lighting Standard (`storybook-chibi-mv`)

Every paused frame must hold up as a tactile cut-paper illustration with genuine spatial depth and instant silhouette clarity at 360px mobile width.

---

## 1. Anti-Procedural Cut-Paper Craft
- Break sterile vector geometry and repeated grids with `drawOrganicShape()`, `drawHandLine()`, and `drawTornLayer()` deckled edges. Never repeat identical radial spoke templates or identical window/cloud clones.

## 2. Disciplined 3-Role Color Script & Readability Floor
- Lock per-chapter **Primary Field (60–70%)**, **Secondary Structure (20–30%)**, and **Accent (5–15%)** without muddy grey soup.
- **Silhouette & Partner Separation Floor** (genre-agnostic — never force a fixed dark/bright curve across songs):
  - Every foreground hero and key prop must separate cleanly from its background under `--silhouette` (a solid black/white silhouette means contrast failed).
  - Reserve crisp contrast for active storytelling subjects; never let explanatory background props overpower characters.

## 3. Depth-Tiered Sticker Borders & Spatial Planes
- Every shot should include at least **2 spatial depth layers** (`parallaxX()`, `drawForegroundPass()`, layered `drawTornLayer(..., { depth })`).
- **Never give foreground and distant characters identical thick white borders**:
  - **`depth: 'fg'`**: `borderPx ~ 5.6`, bold shadow (`blur 12`), max 1 foreground focus group per shot.
  - **`depth: 'mg'` (default)**: `borderPx ~ 3.6`, balanced shadow (`blur 8`).
  - **`depth: 'bg'`**: `borderPx ~ 2.2` (or `0`), soft shadow (`blur 4`), plus subtle atmospheric `tone` glaze so distant figures recede naturally.
- Preserve **25–40% calm negative space** for faces, gestures, and legible typography.

## 4. Localized Light & Grounded Physical Unity
- Combine `drawSceneLighting()` with localized `drawLightPool()` + `applyLightResponse()` + `envelope()` so stage lights, windows, sunbeams, or bursts physically light characters and nearby paper surfaces.
- Enforce grounded contacts (`drawContactShadow`, `StorybookChars.anchors()`, `anchorTo()`), support-pivot posture (`sit`, `kneel`, `hug`, `reach`), and true foreground occlusion (`clipOpening`).

## 5. Anti-Wallpaper Backdrop Architecture & Micro-Acting Priority
- **Never write one fixed frontal `drawMainBackdrop()` helper in `shared_world.js` and stamp it across most acts with only a sky color swap.** Decompose recurring locations into modular cut-paper parts (sky, torn terrain layers, landmarks, foreground occluders, close-up tabletop/wall textures) and recompose them per shot angle (`Plate ID` in `directing-core.md`).
- Mix epic/tiny wides (`0.38–0.58x`), asymmetric mediums (`0.85–1.08x`), close duets (`1.18–1.38x`), and extreme close-ups (`1.95–2.65x`), plus top-down / low-angle perspectives. Always use `side` for travel, `q` + `flip` for duets, `back` for vistas.
- Prefer character facial/hand micro-acting over stacking explanatory diagram props (at most one explanatory prop on screen at once).
- Full pixel QA acceptance gates live in [lyric-sync-qa.md](lyric-sync-qa.md).
