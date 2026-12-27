# Genre-Adaptive Music & Emotion Mapping

Derive each MV's visual strategy directly from the song's own audio (`analysis/mood_timeline.json`), lyrics, and structure. Never copy one genre's mood curve onto another, and never equate high volume with anger (`furious`).

---

## 1. Five Reference Genre Archetypes (Starting Points, Not Rigid Templates)

| Archetype | 0–3s Attractor | Set-Piece Peak Strategy | Energy & Contrast Profile |
| --- | --- | --- | --- |
| **A1 · Upbeat Pop / Dance** | `C5` Rhythm & chromatic groove | Groove tease → Beat-drop peak → Varied sustain → Break | High `BEAT-GROOVE` density + crisp rests for contrast; bright/high-saturation pops |
| **A2 · Absurd Comedy / Fast Rap** | `C3` Instant visual absurdity/gag | Setup → Escalation → Punchline peak → Delayed reaction → Tag | Snappy timing + deadpan `BEAT-STILL` holds before/after punchlines |
| **A3 · Narrative R&B / Folk** | `C2` Mystery or unfinished gesture | Verse journey → Chorus hook image → Bridge turn → Callback | Balanced medium pace; spatial/lighting shift across time |
| **A4 · Warm Healing / Duet** | `C4` Close interpersonal gesture | Intimate setup → Quiet decision → Peak = warmest/closest stillness → Warm aftermath | High `BEAT-STILL` (micro-acting) is a strength; avoid gratuitous particles |
| **A5 · High-Contrast Electronic Ballad** | `C1` Conflict/tension or `C2` absence | Vacuum/restraint → Trigger → Full-frame drop peak → Reaction → Residue | Widest dynamic range across motion, light pools, and shot scale |

If a song blends genres, combine rows freely — every decision must match the actual track.

---

## 2. Emotion Fidelity Matrix (Arousal × Valence)

| Region | Clawd Acting Register | Camera & Light Strategy | Text Mode (`SubtitleBus`) |
| --- | --- | --- | --- |
| **Bright / Joyful / Dance** | Asymmetric hops, spins, staggered partner timing (`happy`, `excited`, `laugh`, `playful`, `starstruck`) | Energetic scale jumps, beat-synced `drawLightPool`, multi-plane motion | `q_sticker` + optional `drawWorldText` signs/chorus words |
| **Comedic / Satirical / Fierce** | Sharp anticipation, exaggerated takes, `smug`, `mischief`, `cool`, `confused`, `angry`/`furious` (only if truly angry) | Crisp cuts, foreground occluder gags, comic freeze-holds | `ink_ribbon` (optional pun gag) + kinetic `drawWorldText` |
| **Urgent Heartbreak / Longing** | Pursuit, hesitation, stumbling, silence after momentum (`surprised`, `scared`, `cry`, `sad`, `hopeful` — NOT `furious`) | Strong warm-vs-cool contrast, silhouette-clear rim light (`applyLightResponse`) | `poetry_float` or `ink_ribbon` + 1 selective peak `CLIMAX_EVENTS` |
| **Tender / Nostalgic / Healing** | Quiet turns, gaze shifts, pauses (`shy`, `thinking`, `relieved`, `love`, `proud`) | Locked-off stillness or slow drift; let local light and reflection speak | `poetry_float` + minimal `drawWorldText` only when organic |

---

## 3. Energy & Rhythm Ledger Discipline

Label every 1–2s window in `STORYBOARD.md` as `BEAT-STILL`, `BEAT-GROOVE`, `BEAT-BURST`, or `DEAD` (redesign any `DEAD` stretch). Low motion is valid whenever micro-acting or anticipation is visibly alive under `--no-decor`.
