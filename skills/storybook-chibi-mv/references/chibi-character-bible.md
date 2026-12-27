# 2.5-Head Chibi Character Rig v4: Grounded Poses, Depth Borders & Acting (`storybook-chibi-mv`)

Read `STORYBOOK_GUIDE.md` and this reference before authoring scenes.

## 1. Depth-Tiered White Sticker Borders & Atmospheric Tone
- Every character renders onto a `560×560` offscreen canvas (sharp even at `2.5x` extreme close-up) with a seamless 20-angle die-cut rim and optional `tone` tint glaze (`source-atop` onto the sticker buffer).
- Assign `depth` explicitly by spatial plane so scenes have real aerial perspective instead of flat stickers:
  - `depth: 'fg'` — `borderPx: 5.6`, shadow `blur 12 / offsetY 5 / alpha 0.28` (max 1 foreground hero group per frame).
  - `depth: 'mg'` (default) — `borderPx: 3.6`, shadow `blur 8 / offsetY 4 / alpha 0.20`.
  - `depth: 'bg'` — `borderPx: 2.2` (or pass `borderPx: 0`), shadow `blur 4 / offsetY 2 / alpha 0.10`; pair with `tone: 'rgba(r,g,b,0.12)'` so distant characters absorb sky/room atmosphere.

## 2. Support-Pivot Grounding & 14 Grounded Poses
- **Foot-Pivot Rotation**: `lean` rotates around the feet `(0, 96)` rather than torso center, keeping `run`, `reach`, and `dance` weight-grounded.
- **Support-Aware Poses**:
  - `sit` (pass optional `seatY`, default `62`): torso drops to seat, thighs extend forward horizontally to knees, shins drop to staggered grounded feet, hands rest on lap/seat edge (set `shadow: false` and place `drawContactShadow` under seat when seated on furniture).
  - `kneel`: thighs drop to grounded knees, shins fold back with angled shoes behind, torso lowered.
  - `hug` (pass `hugReach` in `[0..1]`): two-segment reaching arms wrap forward with subtle torso lean toward partner.
  - `reach` (pass `reachAmt` in `[-0.5..1.2]`): forward foot step, lifted rear heel, extended arm & foot-pivoted lean; drive with `gesture(t, t0, t1, { miss })`.
  - All other poses (`stand`, `walk`, `run`, `jump`, `dance`, `wave`, `point`, `bike`, `kite`, `umbrella`) obey grounded contact and asymmetric arm phrasing.
- **Silhouette Check**: `sit`, `stand`, `kneel`, `reach`, `hug`, `run`, and `dance` must remain distinguishable under `--silhouette`.

## 3. Anchors, Views, Emotions & Delayed Partner Acting
- **4 Key Views**: `front`, `q` (pair `q` + `q, flip: true` for face-to-face duets), `side` (mandatory for horizontal travel), `back`/`qback`; smooth turns via `turn(t, t0, t1, a0, a1)`.
- **World Anchors**: `StorybookChars.anchors(x, y, scale, opts)` returns `{ head, handL, handR, hip, footL, footR, top, bottom }` in canvas coordinates for exact `anchorTo()` prop/contact alignment.
- **Acted Timing**: `emotions(t, keys)` (auto blink with unique `seed`, anticipation squint, reaction `take()`, damped settle), `jump()`, `stroll()`, `gesture(t, t0, t1, opts)`, and `actAfter(cueT, lag)` (default `0.25s` delayed partner reaction).
- **Vocabulary**: 13 emotions (`smile`, `happy`, `excited`, `love`, `shy`, `dot`, `sad`, `teary`, `cry`, `surprised`, `sing`, `pout`, `closed`), 6 outfits (`coat`, `summer_dress`, `hoodie`, `school`, `jacket`, `tee`), 6 hairstyles (`short`, `spiky`, `long`, `ponytail`, `bob`, `twin_tails`), 7 hats (`bow`, `flower`, `sunhat`, `cap`, `headphones`, `crown`, `beanie`), 10 props (`guitar`, `balloon`, `bouquet`, `postcard`, `umbrella`, `lantern`, `mic`, `phone`, `suitcase`, `shell`).
