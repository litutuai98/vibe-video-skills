# Genre-Adaptive Music & Emotion Mapping (Storybook Edition)

Derive each MV's visual strategy directly from the song's own audio (`analysis/mood_timeline.json`), lyrics, and structure. Never copy one genre's mood curve or optional layout (e.g., 2×2 split or Polaroid) onto a song that doesn't earn it.

---

## 1. Five Reference Genre Archetypes (Starting Points, Not Rigid Templates)

| Archetype | 0–3s Attractor | Set-Piece Peak Strategy | Paper & Energy Profile |
| --- | --- | --- | --- |
| **A1 · Upbeat Pop / Dance** | `C5` Rhythm & chromatic groove | Groove tease → Beat-drop peak → Dance variation → Break | Energetic `BEAT-GROOVE`, flipping/bouncing paper layers, crisp stops |
| **A2 · Absurd Comedy / Fast Rap** | `C3` Instant visual absurdity/gag | Setup → Escalation → Punchline peak → Delayed reaction → Tag | Snappy pose contrast, characters crumpling/tearing/folding gags, deadpan holds |
| **A3 · Narrative R&B / Folk** | `C2` Mystery or unfinished gesture | Verse journey → Chorus hook image → Bridge turn → Callback | Grounded slice-of-life poses (`sit`, `walk`, `bike`), clear spatial progression |
| **A4 · Warm Healing / Duet** | `C4` Close interpersonal gesture | Intimate setup → Quiet decision → Peak = closest micro-acting → Warm aftermath | High `BEAT-STILL` (eye/expression shifts, `actAfter()` partner replies); minimal prop clutter |
| **A5 · High-Contrast Electronic Ballad** | `C1` Conflict/tension or `C2` absence | Quiet restraint → Trigger → Peak contrast/tear/bloom → Reaction → Residue | Maximum dynamic range in scale, lighting (`drawLightPool`), and paper transformation |

If a song blends genres, combine rows freely — every decision must match the actual track.

---

## 2. Emotion & Wardrobe Mapping

| Region | Wardrobe & Acting Register | Atmosphere & Optional Paper Moves | Text Mode (`SubtitleBus`) |
| --- | --- | --- | --- |
| **Bright / Pop / Celebration** | `summer_dress`, `jacket`, `tee`; `jump()`, `dance`, `wave`, `happy`/`excited`/`sing` with staggered partner timing | Sunbeams, `emitBurst` confetti/petals, bold scale jumps, `drawLightPool` stage lights | `q_tiles` + punchy `drawWorldText` signs/beats |
| **Comedic / Playful / Fast** | Expressive `pout`/`surprised`/`excited`/`dot`; exaggerated `gesture()` timing and deadpan holds | Characters physically folding, crumpling, or sliding paper panels | `q_tiles` + graphic `drawWorldText` |
| **Urgent Heartbreak / Longing** | `side` runs, `reach`, `kneel`, `umbrella`, `cry`/`teary`/`surprised` | Warm-vs-cool lighting (`applyLightResponse`), character-triggered tears/peels | `poetry_washi` or `q_tiles` + 1 selective peak event |
| **Tender / Youth / Healing** | `school`, `hoodie`, `coat`; `q` + `flip` duets, grounded `sit`/`hug`, `smile`/`shy`/`love` | Soft depth tiers (`depth: 'fg'/'mg'/'bg'`), warm `drawLightPool`, gentle `BEAT-STILL` | `poetry_washi` + subtle `drawWorldText` on letters/notes |

---

## 3. Energy & Rhythm Ledger Discipline

Label every 1–2s window in `STORYBOARD.md` as `BEAT-STILL`, `BEAT-GROOVE`, `BEAT-BURST`, or `DEAD` (redesign any `DEAD` stretch). Low motion is a strength in intimate sections when facial/hand micro-acting is visibly alive under `--no-decor`.
