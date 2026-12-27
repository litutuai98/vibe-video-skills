<div align="center">

# `storybook-chibi-mv`

**Zero-dependency HTML5 Canvas 2D cut-paper storybook sticker chibi MV skill (`1280×720`) — 2.5-head customizable characters (`4` views, `13` emotions, `14` poses), depth-tiered seamless white die-cut borders, unified bilingual typography, and pixel-falsifiable QA.**

[← Back to `vibe-video-skills`](../../README.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## What it makes

`storybook-chibi-mv` guides a coding agent to build tactile `1280×720` cut-paper picture-book music videos purely in native HTML5 Canvas 2D—with **zero npm dependencies** and no video-diffusion models. Every frame is computed deterministically from timestamp `t` via `window.renderFrame(t)`, visually audited with character sheets and diagnostic render passes, and encoded with your original song audio via headless Chrome CDP + FFmpeg.

| Animated preview (`10fps` GIF) | 3-act multi-scene contact sheet |
| :---: | :---: |
| ![Storybook Chibi Demo](assets/demos/storybook-chibi-demo.gif) | ![Storybook Chibi Scenes](assets/demos/storybook-chibi-scenes.png) |
| **Zero-npm native Canvas 2D (`1280×720`)** · Warm paper grain wash, seamless white die-cut sticker borders, beat-synced camera & particles, paper-tile + washi-tape bilingual subtitles | **Dynamic multi-scene storytelling** · Wide scenic establishing → expressive character close-ups → lyric-driven lighting, weather & optional 2×2 memory montage |

---

## How to invoke

### For users

1. **Install the skill** into your agent's skills directory:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/storybook-chibi-mv ~/.claude/skills/storybook-chibi-mv
   # Or ~/.codex/skills/ or ~/.agents/skills/
   ```
2. **Prompt your coding agent** with a song URL, song title, or local audio file (no lyrics file needed—the agent looks up and verifies lyrics automatically when needed):
   > Use `$storybook-chibi-mv` to make a 15-second cut-paper storybook MV for `[song URL or ./song.mp3]` featuring a boy in a slate-blue coat and a girl in a cream coat meeting across a rainy street, with glowing sky lanterns rising during the chorus.

### For coding agents

Read [`SKILL.md`](SKILL.md) first and enforce all **4+1 Core Invariants**:

1. **Original audio & verified lyrics gate:** Confirm exact track and lyrics; analyze with `scripts/analyze_media.py`. Final MVs must mux the local original audio (never substitute synthetic music).
2. **Genre-agnostic directing core (`references/directing-core.md` + `references/identity.md`):** Author `STORYBOARD.md` before coding with all 3 mandatory tables (`0–3s Attention Contract`, `SET-PIECE SCORE`, `ENERGY LEDGER` + audio-derived `Dynamic Range Profile`), then lock `src/shared_world.js` and `src/lyrics.js`, and pass `--character-sheet`.
3. **Single reading focus (`references/text-system.md`):** Keep `LYRICS_CONFIG.autoDedupe = true` via `SubtitleBus` so bottom bilingual subtitles never duplicate top `CLIMAX_EVENTS` or world text (`StorybookFX.drawWorldText`). Keep hero feet above bottom subtitles (`y < 605`).
4. **Depth-tiered cut-paper craft (`references/art-direction.md` + `references/chibi-character-bible.md`):** Assign `depth: 'fg' | 'mg' | 'bg'` across stickers and `drawTornLayer`, use `parallaxX` / `drawForegroundPass` / `drawLightPool` / `applyLightResponse`, anchor contacts via `StorybookChars.anchors()` + `anchorTo()`, stagger partner responses via `actAfter()`, and preserve continuity via `sampleTrajectory()` / `handoff()`.
5. **Pixel-falsifiable QA gate (`references/lyric-sync-qa.md`):** Verify `character_sheet.png`, then audit `--mobile-360 --feed-card`, `--auto-shots`, `--silhouette`, `--no-decor`, `--sub-boxes`, `--metrics --audio-map`, and continuous `out/final.mp4` before shipping. Never splice third-party reference frames into output.

---

## How it works under the hood

### Pure-function architecture & pipeline

1. **Scaffold & audio analysis:** `scripts/new_project.sh` scaffolds the zero-dependency project; `scripts/analyze_media.py` extracts BPM, RMS energy, Russell valence/arousal mood curves, and optional reference color warmth into `analysis/mood_timeline.json`.
2. **Storyboard & character lock:** `STORYBOARD.md` sets the timing and mood of each section; `src/shared_world.js` and `src/lyrics.js` lock cast presets and deduplicated lyrics; `--character-sheet` verifies the cast visually before scene building.
3. **Stateless modular scenes (`src/scenes/act1..act4.js`):** Each shot is a pure function `fn(ctx, t, lt, dur)` registered via `window.StorybookTimeline.shots([...])`. Stateless evaluation means instant seeking, localized fixes, and parallel frame rendering.
4. **Visual QA & parallel rendering (`scripts/render.mjs`):** Node.js 22 drives headless Chrome/Chromium over native WebSocket CDP (no Puppeteer/Playwright), calls `window.renderFrame(t)` at `t = frame / fps`, exports diagnostic sheets/metrics, and encodes the final `30 fps` MP4 or GIF via FFmpeg (`--workers 4`).

> **Multi-agent mode (`>= 30s` MVs):** See [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) for the 5-role parallel pipeline (Auditor → Showrunner → Parallel `act1..act4.js` Animators → Parallel Blind Critics → Producer).

### Seamless offscreen white die-cut sticker border (`drawAsSticker`)

Outlining individual limbs in white creates ugly seams across arms, scarves, and hair. Instead, each character renders in 3 offscreen passes on a `480×480` scratch canvas:

1. Paint the full colored character onto offscreen canvas `stickerSrc`.
2. Build a solid warm-cream silhouette (`#f8f5ee`) on `stickerMask` via `globalCompositeOperation = 'source-in'`.
3. Stamp `stickerMask` with a soft drop shadow evenly around **20 angles** at radius `borderPx` (`5–6.5 px`, scaled by `depth: 'fg' | 'mg' | 'bg'`), then composite the crisp colored character on top.

### Cut-paper depth, camera FX & optional 2×2 puzzle craft

- **Tactile paper layers & transitions (`src/motion_fx.js`):** Deckled torn-paper hills/waves (`drawTornLayer`), paper clouds (`drawPaperCloud`), **torn-sky paper peel (`drawPaperSkyPeel`)**, **Polaroid pull-out (`drawPolaroidFrame`)**, **sky-lantern world lyrics (`drawLanternLyrics`)**, split-screen seams (`drawSplitSeam`), dramatic shot-scale shifts, and 10 parallax particle systems.
- **Optional 2×2 jigsaw puzzle montage:** Use only when lyrics genuinely evoke piecing together scattered memories; otherwise prefer full-frame cinematic cuts, split-screens, or close-up acting.

---

## 2.5-head chibi character system & typography

Drawing realistic humans in pure code easily slips into the uncanny valley. `storybook-chibi-mv` stays in the picture-book sweet spot with `src/characters.js` v2:

![Storybook Chibi Rig v2 — 13 Emotions, 14 Poses, Custom Outfits & Props](assets/demos/storybook-character-sheet.png)

| Dimension | Built-in options | Storytelling role |
| --- | --- | --- |
| **4 drawn views & acting** | `front`, `q` (3/4), `side` (profile), `back` + `turn()`, `emotions(t, keys)` (blink, squint, `take()`), `jump()`, grounded shadows | Characters face each other, run in profile, blink, and act naturally—never flat front-only cutouts |
| **13 emotions** | `smile`, `happy`, `excited` (star eyes), `love` (heart eyes), `shy`, `dot`, `sad`, `teary`, `cry`, `surprised`, `sing`, `pout`, `closed` | Evolving facial acting every 2–4 seconds |
| **14 grounded poses** | `stand`, `walk`, `run`, `jump`, `dance`, `wave`, `point`, `reach`, `kneel`, `sit`, `bike`, `kite`, `umbrella`, `hug` + `beatBounce(t, bpm)` | Beat-synced chases, jumps, heartbreak kneels, and duets |
| **6 outfits & 6 hairstyles** | Outfits: `coat`, `summer_dress`, `hoodie`, `school`, `jacket`, `tee`; Hair: `short`, `spiky`, `long`, `ponytail`, `bob`, `twin_tails` | Seasonal and genre-matched wardrobes |
| **7 hats & 9 hand props** | Hats: `bow`, `flower`, `sunhat`, `cap`, `headphones`, `crown`, `beanie`; Props: `guitar`, `balloon`, `bouquet`, `umbrella`, `lantern`, `mic`, `phone`, `suitcase`, `shell` | Instant silhouettes and lyric callbacks |

### Bilingual typography & climax FX (`src/bilingual_climax.js`)

- **2 subtitle styles:** `q_tiles` (tilted cream Scrabble paper tiles + washi-tape English strip) and `poetry_washi` (translucent paper-wash ribbon with serif Chinese + italic English), coordinated via `SubtitleBus`.
- **2 climax modes:** `StorybookClimax.drawClimaxImpact` (beat-synced white-bordered Q-sticker core lyric words + sparkles + camera shake) and `StorybookClimax.drawClimaxPoetry` (sky lanterns, paper planes, sunset washes, or optional 2×2 puzzle closure with soft poetic lines).

---

## Prerequisites & CLI workflow

- **Runtime:** Bash, Node.js `>= 22`, Google Chrome or Chromium (`CHROME_BIN`), FFmpeg (`FFMPEG_BIN`), Python 3 with `numpy` and `pillow`
- **External JS dependencies:** **None** (100% offline-ready)

```bash
# 1. Scaffold a zero-dependency project
bash scripts/new_project.sh ./my-storybook-mv

# 2. Analyze original audio (add --lyrics ./song.lrc if you already have timed lyrics)
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-storybook-mv/analysis

# 3. Verify character model sheet & pixel-falsifiable QA suite
node scripts/render.mjs --project ./my-storybook-mv --character-sheet
node scripts/render.mjs --project ./my-storybook-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --silhouette --nosub --duration 15 --out ./my-storybook-mv/audit_silhouette.png
node scripts/render.mjs --project ./my-storybook-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-storybook-mv/strip_nodecor.png
node scripts/render.mjs --project ./my-storybook-mv --metrics --audio-map --fps 4 --duration 15

# 4. Render final 30fps MP4 (with original audio) and optional GIF preview
node scripts/render.mjs --project ./my-storybook-mv --video --workers 4 --duration 15 --fps 30 --audio ./song.mp3
node scripts/render.mjs --project ./my-storybook-mv --gif --duration 15
```

---

## Skill directory map

```text
skills/storybook-chibi-mv/
├── SKILL.md                           # Agent entry point, 4+1 core invariants & stop boundaries
├── README.md (+ _zh, _ja, _ko, _es)   # Human & agent guide
├── scripts/
│   ├── new_project.sh                 # Zero-dependency project scaffold
│   ├── analyze_media.py               # Audio RMS/BPM/mood curve, ref color & LRC analyzer
│   └── render.mjs                     # Headless Chrome CDP parallel renderer & QA sheet generator
├── references/
│   ├── directing-core.md              # Genre-agnostic 4 viewer priorities & 3 storyboard tables
│   ├── identity.md                    # Cut-paper storybook artistic identity charter
│   ├── art-direction.md               # Single-frame cut-paper craft, depth & lighting standard
│   ├── chibi-character-bible.md       # 2.5-head rig proportions & offscreen die-cut sticker craft
│   ├── text-system.md                 # SubtitleBus & world-text deduplication rules
│   ├── emotion-mapping.md             # Mood-driven visual & climax creativity guide
│   ├── lyric-sync-qa.md               # 5 review angles, 5 blind questions & 5 acceptance gates
│   └── multi-agent-workflow.md        # 5-role parallel pipeline for >= 30s MVs
└── assets/
    ├── demos/                         # Preview GIF, 3-act scenes & character sheet
    └── template/                      # STORYBOOK_GUIDE.md, studio.html, src/
```

> **License:** Part of `vibe-video-skills`, licensed under `MIT` (Copyright (c) 2026 大耳朵土匪).
