# Pixel-Falsifiable Automated & Audience Review Loop

Rendering is not the finish line — rendered pixels are authorized to veto storyboard prose. Audit every MV across **5 review angles**, **5 blind audience questions**, **5 hard gates**, and the **5 diagnostic render modes**.

---

## 1. Five Review Angles

| Angle | Command / Inspection | What to Verify |
| --- | --- | --- |
| **1. Mobile Feed & Continuous Playback** | `--times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub` + watch full `out/final.mp4` | 0–3s attention hook on a 360px phone card, emotional arc, pacing contrast, audio-visual flow |
| **2. Silent & World-Only Audit** | `--auto-shots --nosub` + `--auto-shots --nosub --nochar` | Story readability without text/audio; environment/prop/light participation without characters; **Anti-Wallpaper Plate check** (if ≥3 consecutive tiles or >50% of `audit_world` repeat the same untransformed frontal plate, reject as `F-BackdropReuse`) |
| **3. Silhouette & Grounding Audit** | `--auto-shots --silhouette --nosub` | Subject-background separation (a solid black/white silhouette means contrast budget failed!), readable postures (`sit/stand/reach/recoil/dance`), zero floating contacts |
| **4. No-Decor Motion & Sub-Box Audit** | `--strip=<a:b> --fps 10 --no-decor --nosub` + `--times=<t...> --mobile-360 --sub-boxes` | Real character/camera/physics motion with particles/glow/shake/boil turned off; zero duplicate ZH subtitles, zero text occluding faces/hands/key props (**sample every `world` text event at `start + 0.3s`** to catch overflow/clipping!) |
| **5. Audio-Mapped Metrics & Blind Audience** | `--metrics --audio-map --fps 4` + blind reviewer watching continuous video WITHOUT `STORYBOARD.md` | Visual motion & contrast aligned with *this song's* audio curve (no cross-song hard targets); 5 blind audience questions below |

---

## 2. Five Blind Audience Questions (Watch Continuous Video Without `STORYBOARD.md`)

1. **0–3s Read**: Without reading text, who/what did you see in the first 3 seconds, and what was happening or about to happen?
2. **Section timing** — Which gesture or cut landed most clearly on a lyric, beat or pause?
3. **Set-Piece Peak**: Which moment felt like the unmistakable peak, and what visible reaction/aftermath followed?
4. **Confusion / Scroll-Away**: Which exact timestamps felt confusing, cluttered, or made you want to scroll away?
5. **Ending** — Did the last shot suit the final sound or pause? Which moment would you watch again?

---

## 3. Five Hard Acceptance Gates

| Gate | Pass Criterion | Root-Cause Failure Codes |
| --- | --- | --- |
| **G1 · Instant Read & Single Text Focus** | 0–3s passes 360px silent card check; at most 1 active text-reading task at any instant; `--sub-boxes` shows zero duplicate ZH and zero face/hand/prop occlusion | `F-NoHook`, `F-TextDup`, `F-TextCollide` |
| **G2 · Set-Piece & Continuity** | The set-piece has Setup → Trigger → Peak → Reaction → Aftermath; breaks/throws inherit trajectory (`handoff`) | `F-PeakFlat`, `F-GeoJump` |
| **G3 · Depth, Visual Plate Variety & Silhouette Clarity** | Every shot has ≥2 depth layers + relative parallax motion; localized light touches characters; `audit_world` passes Anti-Wallpaper check (`Plate ID` variety); `--silhouette --nosub` separates foreground heroes cleanly | `F-LowContrast`, `F-DepthFlat`, `F-NoRelMotion`, `F-BackdropReuse` |
| **G4 · Grounded Physics, Acting & Derived State** | Support-pivot rotation, grounded contacts (`anchors()`), staggered partner reactions (`actAfter()`), derived numeric/graphic consistency | `F-Float`, `F-Derived` |
| **G5 · Genre-Matched Rhythm & Audience Payoff** | Every low-motion window is intentional `BEAT-STILL` (micro-acting/anticipation), never `DEAD`; `--no-decor` proves real motion; blind reviewer passes 5 questions | `F-DecorDiff`, `F-Static` |

---

## 4. Interpreting `--metrics --audio-map` (Diagnostic, Never Hard Quotas)

- `--metrics --audio-map` aligns 4fps visual curves (`lumaMean`, `lumaContrast`, `hiArea`, `frameDiff`, `lowMotionRatio`) against `analysis/mood_timeline.json` (`arousal`, `valence`, `sections`) and reports three diagnostic helpers:
  - `section_peak_ratio`: peak-section visual motion/contrast divided by baseline verse (for high-energy genres like `A1`/`A5`, aim for a clear visual lift on peaks rather than flatter motion than verses);
  - `hi_area_saturation`: flags when mean `hiArea > 0.60` (meaning highlight-area is saturated on bright canvases — evaluate dynamic contrast via `lumaContrast` or `satMean` instead);
  - `high_backdrop_reuse`: flags when >60% of 2s-separated frame pairs stay >0.92 visually similar (inspect `audit_world` for `F-BackdropReuse`; valid only for intentional single-frame intimate holds).
- **Never chase fixed brightness or highlight numbers across genres**: a healing ballad may have high `BEAT-STILL` and negative motion-arousal correlation (quietest = peak), whereas dance-pop needs high chorus motion.
- **Never pad metrics with fake motion**: if `--no-decor` exposes a static stretch, fix acting/staging/camera — never add camera shake or particles to inflate frame diff.
