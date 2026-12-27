---
name: clawd-watercolor-mv
description: Generate hand-painted Clawd watercolor & boiling-ink MVs (p5.js + p5.brush, 10 colorways, 31 emotions, 5 views, genre-agnostic directing core, unified typography, pixel QA) from original audio and lyrics. Use for Clawd watercolor MVs; not for storybook chibi or diffusion video.
---

# clawd-watercolor-mv: Hand-Painted Watercolor & Boiling-Ink MV

Builds original-audio hand-painted watercolor & boiling-ink MVs using `p5.js` + `p5.brush` (opaque `wash` + boiling `'ink'` outlines + `multiply` cotton paper grain + 31 acted emotions + 5 key views + 10 colorways + `story_fx.js` universal physics, depth, lighting & world text) guided by the **genre-agnostic directing core**, **Clawd artistic identity**, and **pixel-falsifiable QA**.

## Core Invariants (4 + 1)

1. **Original Audio & Verified Lyrics/SFX Gate**: Confirm the exact song and official lyrics; final MVs must mux the local original audio (never substitute synthetic music). Log non-vocal cues (drops, impacts, pauses) before storyboarding.
2. **R1/R2 · Genre-Agnostic Directing Core & Clawd Identity**: Read [references/directing-core.md](references/directing-core.md) and [references/identity.md](references/identity.md). Each section can use its own scene, guided by the lyrics and music. Before coding, include three planning tables in `STORYBOARD.md` covering `0–3s Attention Contract` (5 genre-adaptive attractors), `SET-PIECE SCORE` (Setup → Trigger → Peak → Reaction → Aftermath), and `ENERGY LEDGER` + audio-derived `Dynamic Range Profile`.
3. **R3 · Single Reading Focus & World Text**: Read [references/text-system.md](references/text-system.md). At most ONE active text-reading task at any instant. Use `SubtitleBus` (`LYRICS_CONFIG.autoDedupe = true`) so bottom bilingual subtitles never duplicate top `CLIMAX_EVENTS` or world text (`StoryFX.drawWorldText`). Note: this skill's bilingual subtitle & world-text system supersedes the upstream "No text" note in `ANIMATION_GUIDE.md`.
4. **R4 · Watercolor Craft, Depth, Local Light & Grounded Physics**: Read [references/art-direction.md](references/art-direction.md) and [references/p5-brush-craft.md](references/p5-brush-craft.md). Use organic shapes (`organicPoly`, `wobbleLine`), multi-plane parallax (`parallaxX`, `drawForegroundPass`), localized light (`drawLightPool`, `applyLightResponse`), silhouette-separable contrast, anchored contacts (`clawdAnchors`, `anchorTo`), and continuity handoffs (`sampleTrajectory`, `handoff`).
5. **Pixel-Falsifiable QA Gate**: Read [references/lyric-sync-qa.md](references/lyric-sync-qa.md). Audit continuous playback plus `--mobile-360 --feed-card`, `--silhouette`, `--no-decor`, `--sub-boxes`, and `--metrics --audio-map`. Fix root causes and re-verify before shipping.

## Standard Workflow

### 1. Audit Song & Scaffold Project

```bash
bash scripts/new_project.sh <target-project-dir>
python3 scripts/analyze_media.py --audio <original-audio> --lyrics <verified-lyrics> --out <target-project-dir>/analysis
```

Inspect `<target-project-dir>/ANIMATION_GUIDE.md` (engine API reference) and `docs/emotions.jpg`, `docs/views.jpg`, `docs/variants.jpg`.

### 2. Author `STORYBOARD.md` & Lock Shared Contracts

Read [references/directing-core.md](references/directing-core.md), [references/identity.md](references/identity.md), and [references/emotion-mapping.md](references/emotion-mapping.md). Author `<project>/STORYBOARD.md` with all three mandatory tables + Causal Shot Table, then lock `src/config.js`, `src/shared_world.js`, and `src/lyrics.js`.

> **Multi-Agent Mode (`>= 30s` MVs)**: Read [references/multi-agent-workflow.md](references/multi-agent-workflow.md) for the 5-role pipeline (Auditor → Showrunner → Parallel `act1..act4.js` Animators → Parallel Critics → `--workers 4` Renderer).

### 3. Implement Modular Watercolor Scenes (`src/scenes/act1..act4.js`)

Author stateless `fn(t, lt, dur)` scenes registered via `shots([...])` using `paint()`, `inkLine()`, `clawd()`, `cast()`, `camBegin/camEnd`, `StoryFX` (`parallaxX`, `drawForegroundPass`, `drawLightPool`, `applyLightResponse`, `drawSoftBlob`, `emitBurst`, `drawMirror`, `drawWorldText`, `clipWindow`, `contactShadow`, `anchorTo`), and `envelope()` / `sampleTrajectory()` / `handoff()` / `gesture()` / `actAfter()`. Call a unique `boilSeed(key)` before every static layer and keep hero feet clear of bottom subtitles (`y < 890`).

### 4. Run Pixel-Falsifiable QA & Render Final Video

```bash
node scripts/render.mjs --project <dir> --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration <sec>
node scripts/render.mjs --project <dir> --auto-shots --duration <sec>
node scripts/render.mjs --project <dir> --auto-shots --silhouette --nosub --duration <sec> --out <dir>/audit_silhouette.jpg
node scripts/render.mjs --project <dir> --auto-shots --nosub --nochar --duration <sec> --out <dir>/audit_world.jpg
node scripts/render.mjs --project <dir> --times=<key-times> --mobile-360 --sub-boxes --duration <sec> --out <dir>/audit_subboxes.jpg
node scripts/render.mjs --project <dir> --strip=<a:b> --fps 10 --no-decor --nosub --out <dir>/strip_nodecor.jpg
node scripts/render.mjs --project <dir> --metrics --audio-map --fps 4 --duration <sec>
node scripts/render.mjs --project <dir> --video --workers 4 --duration <sec> --fps 24 --audio <original-audio>
```

Inspect every audit sheet, metrics summary, and continuous `out/final.mp4` playback; fix defects and re-verify before delivering `out/final.mp4` and `contact_sheet.jpg`.

## Stop & Authorization Boundaries

- Never substitute synthetic music for a real song's missing original audio.
- Stop and report if Chrome/Chromium, Node.js (`>= 22`), or FFmpeg is missing.
- Never splice third-party reference frames into generated outputs.
