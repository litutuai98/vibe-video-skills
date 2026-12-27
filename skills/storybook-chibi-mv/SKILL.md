---
name: storybook-chibi-mv
description: Generate zero-dependency Canvas 2D cut-paper storybook sticker chibi MVs (4-view characters, grounded 14 poses, depth-tiered sticker rims, genre-agnostic directing core, unified typography, pixel QA) from original audio and lyrics. Use for storybook MVs; not for Clawd watercolor or diffusion video.
---

# storybook-chibi-mv: Cut-Paper Picture-Book Sticker Chibi MV

Builds original-audio tactile cut-paper animated MVs with zero npm dependencies using HTML5 Canvas 2D, depth-tiered die-cut white sticker borders, **4 drawn key views (`front`, `q`, `side`, `back`)**, **13 acted emotions & 14 grounded poses**, and `motion_fx.js` universal physics, depth, lighting & world text — guided by the **genre-agnostic directing core**, **Storybook artistic identity**, and **pixel-falsifiable QA**.

## Core Invariants (4 + 1)

1. **Original Audio & Verified Lyrics/SFX Gate**: Confirm the exact song and official lyrics; final MVs must mux the local original audio (never substitute synthetic music). Log non-vocal cues (drops, impacts, pauses) before storyboarding.
2. **R1/R2 · Genre-Agnostic Directing Core & Storybook Identity**: Read [references/directing-core.md](references/directing-core.md) and [references/identity.md](references/identity.md). Each section can use its own scene, guided by the lyrics and music. Before coding, include three planning tables in `STORYBOARD.md` covering `0–3s Attention Contract` (5 genre-adaptive attractors), `SET-PIECE SCORE` (Setup → Trigger → Peak → Reaction → Aftermath), and `ENERGY LEDGER` + audio-derived `Dynamic Range Profile`.
3. **R3 · Single Reading Focus & World Text**: Read [references/text-system.md](references/text-system.md). At most ONE active text-reading task at any instant. Use `SubtitleBus` (`LYRICS_CONFIG.autoDedupe = true`) so bottom bilingual subtitles never duplicate top `CLIMAX_EVENTS` or world text (`StorybookFX.drawWorldText`).
4. **R4 · Depth-Tiered Cut-Paper Craft, Local Light & Grounded Poses**: Read [references/art-direction.md](references/art-direction.md) and [references/chibi-character-bible.md](references/chibi-character-bible.md). Assign `depth: 'fg' | 'mg' | 'bg'` across stickers and `drawTornLayer`, use `parallaxX` / `drawForegroundPass` / `drawLightPool` / `applyLightResponse`, anchor contacts via `StorybookChars.anchors()` + `anchorTo()`, stagger partner responses via `actAfter()`, and preserve continuity via `sampleTrajectory()` / `handoff()`.
5. **Pixel-Falsifiable QA Gate**: Read [references/lyric-sync-qa.md](references/lyric-sync-qa.md). Verify `character_sheet.png`, then audit continuous playback plus `--mobile-360 --feed-card`, `--silhouette`, `--no-decor`, `--sub-boxes`, and `--metrics --audio-map`. Fix root causes and re-verify before shipping.

## Standard Workflow

### 1. Audit Song & Scaffold Project

```bash
bash scripts/new_project.sh <target-project-dir>
python3 scripts/analyze_media.py --audio <original-audio> --lyrics <verified-lyrics> --out <target-project-dir>/analysis
```

Read `<target-project-dir>/STORYBOOK_GUIDE.md` before storyboarding.

### 2. Author `STORYBOARD.md` & Lock Shared Contracts

Read [references/directing-core.md](references/directing-core.md), [references/identity.md](references/identity.md), [references/emotion-mapping.md](references/emotion-mapping.md), and [references/chibi-character-bible.md](references/chibi-character-bible.md). Author `<project>/STORYBOARD.md` with all three mandatory tables + Causal Shot Table, lock `src/shared_world.js` and `src/lyrics.js`, and verify `character_sheet.png`:

```bash
node scripts/render.mjs --project <target-project-dir> --character-sheet
```

> **Multi-Agent Mode (`>= 30s` MVs)**: Read [references/multi-agent-workflow.md](references/multi-agent-workflow.md) for the 5-role pipeline (Auditor → Showrunner → Parallel `act1..act4.js` Animators → Parallel Critics → `--workers 4` Renderer).

### 3. Implement Modular Cut-Paper Scenes (`src/scenes/act1..act4.js`)

Author stateless `fn(ctx, t, lt, dur)` scenes registered via `window.StorybookTimeline.shots([...])` using `StorybookChars` (`drawChibiSticker` with `depth`/`tone`/`seatY`/`hugReach`/`reachAmt`, `emotions`, `turn`, `jump`, `anchors`, `gesture`, `actAfter`) and `StorybookFX` (`drawTornLayer`, `drawOrganicShape`, `drawHandLine`, `parallaxX`, `drawForegroundPass`, `drawLightPool`, `applyLightResponse`, `drawSoftBlob`, `emitBurst`, `drawMirror`, `drawWorldText`, `clipOpening`, `envelope`, `sampleTrajectory`, `handoff`). Keep hero feet above bottom subtitles (`y < 605`).

### 4. Run Pixel-Falsifiable QA & Render Final Video

```bash
node scripts/render.mjs --project <dir> --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration <sec>
node scripts/render.mjs --project <dir> --auto-shots --duration <sec>
node scripts/render.mjs --project <dir> --auto-shots --silhouette --nosub --duration <sec> --out <dir>/audit_silhouette.png
node scripts/render.mjs --project <dir> --auto-shots --nosub --nochar --duration <sec> --out <dir>/audit_world.png
node scripts/render.mjs --project <dir> --times=<key-times> --mobile-360 --sub-boxes --duration <sec> --out <dir>/audit_subboxes.png
node scripts/render.mjs --project <dir> --strip=<a:b> --fps 10 --no-decor --nosub --out <dir>/strip_nodecor.png
node scripts/render.mjs --project <dir> --metrics --audio-map --fps 4 --duration <sec>
node scripts/render.mjs --project <dir> --video --workers 4 --duration <sec> --fps 30 --audio <original-audio>
```

Inspect every audit sheet, metrics summary, and continuous `out/final.mp4` playback; fix defects and re-verify before delivering `out/final.mp4` and `contact_sheet.png`.

## Stop & Authorization Boundaries

- Never substitute synthetic music for a real song's missing original audio.
- Stop and report if Chrome/Chromium, Node.js (`>= 22`), or FFmpeg is missing.
- Never splice third-party reference frames into generated outputs.
