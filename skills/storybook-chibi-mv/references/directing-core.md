# Universal MV Directing Core (Genre-Agnostic)

Shared directing backbone for `vibe-video-skills`. Every rule here is written as a **conditional strategy with falsifiable checks** and must hold across contrasting genres (upbeat dance-pop, absurd comedy/rap, narrative R&B, warm healing duet, high-contrast electronic ballad, etc.). Never force one genre's mood curve or prop onto another song.

---

## 1. Four Viewer Priorities

Plan each section around its lyrics, rhythm and mood. Independent scenes and montages are valid. Keep movement and screen direction consistent when an action continues across a cut.

Check these four priorities in order:
1. **R1 · 0–3s Attention**: Within 3s on a silent 360px phone screen, viewers instantly see *who/what is here* and *what is happening or about to happen*.
2. **R2 · Set-Piece Peak**: At least one unmistakable peak (chorus, drop, punchline, dance break, or quietest intimate turn) structured with visible cause, peak contrast, delayed character/world reaction, and aftermath.
3. **R3 · Single Reading Focus**: At most ONE active text-reading task on screen at any instant; zero duplicate ZH lines between bottom subtitles and top/world text; zero text covering faces, hands, or key props.
4. **R4 · Small-Screen Clarity**: Silhouette-separable subjects, genuine FG/MG/BG depth, grounded contact/weight, and dynamic contrast matched to the song's own audio curve.

---

## 2. Three Mandatory Pre-Code Tables (`STORYBOARD.md`)

Author these three compact tables before writing scene code (after auditing original audio + verified lyrics + `analysis/mood_timeline.json`):

### A. 0–3s Attention Contract
Choose **1 Attractor** fitting the song's genre:
- **C1 · Conflict / Danger** (threat + subject co-framed, or visible "almost" gap)
- **C2 · Question / Mystery** (unfinished action, notable absence, pointed curiosity)
- **C3 · Surprise / Absurdity** (instantly readable visual incongruity or physical gag)
- **C4 · Warmth / Intimacy** (close interpersonal gesture, shared micro-moment)
- **C5 · Rhythm / Chromatic Groove** (beat-locked graphic/body motion that evolves, not a flat loop)

**Banned Openings**: Empty slow scenic fades, standalone title cards, or tiny distant dot subjects (first frame hero height should be clearly legible at 360px, and the first 1.5s should deliver ≥2 readable posture/position/state changes).

### B. Set-Piece Score (`SET-PIECE SCORE`)
For each peak section (chorus, drop, punchline, dance break, or emotional bridge), plan 5 sequential beats:
1. **Setup** (baseline expectation/contrast)
2. **Trigger** (visible physical or character cause — never an unmotivated white flash)
3. **Peak** (maximum contrast for this genre: brightest, fastest, funniest, wildest, OR quietest/closest)
4. **Reaction** (character or environment visibly responds `0.15–0.40s` AFTER Peak via `actAfter()`)
5. **Aftermath** (physical or emotional residue carried into the next section — never cut to zero energy early)

### C. Energy & Rhythm Ledger (`ENERGY LEDGER`) + Dynamic Range Profile
- Derive the MV's **Dynamic Range Profile** from `analysis/mood_timeline.json` (`arousal`, `valence`, `sections`). Pick 1–2 primary contrast axes per song (motion density, light/dark contrast, color saturation, shot scale, text density). **Never hardcode one brightness curve** (e.g., do not force dark-then-bright onto sunny pop or comedy).
- Label every 1–2s window as:
  - `BEAT-STILL`: purposeful hold with micro-acting (eyes, breath, hand, light shift) or anticipation;
  - `BEAT-GROOVE`: beat-locked evolving motion (never an unchanging loop);
  - `BEAT-BURST`: peak transformation with Trigger + Reaction;
  - `DEAD`: no micro-acting, no anticipation, no state change → **must redesign**.

---

## 3. Universal Craft & Physics Invariants

1. **Multi-Layer Lyric Meaning**: Act literal imagery, observable behavior, emotion, subtext, and arc together — reject mechanical noun-to-icon pasting.
2. **5-Stage Causal Shots & Continuity**: `Initial State → Trigger → Reaction → Environmental Feedback → State Change`. On any break, throw, shatter, or handoff, preserve position, tangent, and velocity via `sampleTrajectory()` + `handoff()` — objects never vanish without a visible exit or transformation.
3. **Relative Camera, Depth & Anti-Wallpaper Visual Plates (`Plate ID`)**:
   - Separate **Story Location** from **Visual Plate** (camera angle + shot scale + spatial geometry). A single-location MV is totally valid, but an identical untransformed frontal wide plate must NOT persist across >2 consecutive phrases (~6–8s).
   - Tag every shot in `STORYBOARD.md`'s Causal Shot Table with a **`Plate ID`** (e.g., `P1-wide`, `P2-topdown`, `P3-closeup`). Adjacent shots must never share the same `Plate ID`; advance either by changing camera angle/scale (wide → top-down → low-angle → close-up texture) or by transforming/switching space.
   - When intentionally returning to an earlier location (callback/chorus/ending), change **at least 2** of: camera angle/scale, lighting/time-of-day, spatial geometry/occupancy, or subject scale.
   - Adapt cadence by genre: upbeat/comedy tracks (`A1`/`A2`) favor distinct visual plate shifts every 3–5s; slow/intimate holds (`A4`) may stay longer on one location only when internal composition evolves via zoom, foreground occluders, moving light pools, or spatial deformation.
   - Include at least 2 depth layers (`parallaxX()` / `drawForegroundPass()`). Moving a character's X across a static backdrop is not a tracking shot.
4. **Grounding, Weight & Partner Timing**: Apply the 8 classic animation principles (anticipation, squash/stretch, slow in/out, arcs, follow-through, overlap, secondary action, timing). Anchor held objects and contacts via `anchors()` / `anchorTo()`, rotate lean from the support pivot (feet/seat), and stagger partner reactions by `0.15–0.40s` (`actAfter()`).
5. **Derived State Rule**: Any readable number, dial, counter, calendar, or score on screen MUST be computed from the exact same state variable as its graphic representation. If there is no shared state variable, omit the numeric label.
6. **Idea-First, Components-Second**: Design concepts before picking helpers; write custom drawing code whenever built-ins fall short. Never copy starter demo layouts.

---

## 4. Generalization Contract

- **Conditional, Never Absolute**: Every metric (`--metrics --audio-map`) is compared against *this song's own audio and other sections*, never a cross-song target number.
- **No Prop Hardcoding**: Examples in skill docs are illustrative only — never mandatory.
- **Same-Song Divergence**: When both skills animate the same song, their storyboards must differ on at least 3 of 5 axes (0–3s attractor, Set-Piece peak form, primary space/material, ending gesture, text carrier & placement) AND avoid converging on identical framing/banners within any 4–8s window per `references/identity.md`.
