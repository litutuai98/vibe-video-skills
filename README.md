<div align="center">

# Vibe Video Skills · AI Music Video Generator

**Turn a song into an animated music video with Codex or Claude Code. Choose from seven styles and get a storyboard, an editable JavaScript animation project, and a locally rendered MP4.**

[English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933.svg)](https://nodejs.org/)
[![Renderer](https://img.shields.io/badge/Renderer-Headless%20Chrome%20%2B%20FFmpeg-blue.svg)](https://ffmpeg.org/)

</div>

> Use `$clawd-watercolor-mv` (or any skill below) to make a music video for `[song link or local audio]`.

**One train window, four goodbyes.** Around 11.48 seconds in *小镇姑娘*, a single pen stroke traces a tear, an ink wash catches rain on the glass, cutout paper lyrics frame a face, and two pixel characters reach for each other through the window. All four cuts are timed to the same 31.08-second recording—each written from scratch in JavaScript with its own storyboard.

<div align="center">

[![Clockwise from top left: Single Line, Ink Scroll, Pixel Journey, and Paper Type](assets/demos/four-styles-demo.gif)](assets/examples/05_xiaozhen_guniang__four-styles.mp4)

**[Watch full 4-style comparison · 1080p MP4 · silent](assets/examples/05_xiaozhen_guniang__four-styles.mp4)** · [Projects & subtitles](projects/05_xiaozhen_shared/README.md) · [Sync checks](projects/05_xiaozhen_shared/checks.json)

</div>

> For interactive local comparison, open [`projects/05_xiaozhen_shared/index.html`](projects/05_xiaozhen_shared/index.html) in a browser and press `1–4` to switch cuts at the exact same timestamp (`0` returns to the 4-way grid).

---

## Seven styles at a glance

Ordered from the most versatile, everyday MV styles to more specialized editorial looks. Every preview below is a live GIF—click a preview to watch the full demo, or click a skill name to read its `SKILL.md`.

| Animated preview | Style & best fit | Engine | Skill & examples |
| :---: | --- | --- | --- |
| [<img src="skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif" width="260" alt="Ink & watercolor">](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) | **1. Ink & watercolor**<br>Boiling ink outlines over cotton-paper watercolor washes. Expressive 2D mascot (`10` colorways, `31` emotions, `5` views) that shifts pose and light with the chorus. **Best for** pop choruses, ballads, and dream sequences. | `p5.js` WebGL + `p5.brush`<br>`1920×1080` | [`clawd-watercolor-mv`](skills/clawd-watercolor-mv/SKILL.md)<br>[Guide](skills/clawd-watercolor-mv/README.md) · [GIF](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) |
| [<img src="skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif" width="260" alt="Paper storybook">](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) | **2. Paper storybook**<br>White-edged die-cut sticker characters (`2.5`-head rig, `13` emotions, `14` poses) acting across layered torn-paper scenery. **Best for** duets, everyday warmth, memories, and goodbyes. | Native Canvas 2D<br>`1280×720` | [`storybook-chibi-mv`](skills/storybook-chibi-mv/SKILL.md)<br>[Guide](skills/storybook-chibi-mv/README.md) · [GIF](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) |
| [<img src="assets/demos/desktop-os-demo.gif" width="260" alt="Pixel desktop">](assets/demos/desktop-os-demo.gif) | **3. Pixel desktop**<br>Frosted macOS-style windows, charcoal CLI terminals, widgets, paper letters, and cursors carry the story while a restrained pixel sprite walks across live UI edges. **Best for** chats, unsent emails, code, and digital keepsakes. | Native Canvas 2D<br>`1280×720` | [`desktop-os-mv`](skills/desktop-os-mv/SKILL.md)<br>[Guide](skills/desktop-os-mv/README.md) · [GIF](assets/demos/desktop-os-demo.gif) |
| [<img src="assets/demos/pixel-journey-mv.gif" width="260" alt="Pixel journey">](assets/demos/pixel-journey-mv.mp4) | **4. Pixel journey**<br>Retro RPG pixel world (`320×180` scaled 4× with nearest-neighbor crispness). Stage chases, waves, and turns across parallax streets and stations. **Best for** road-trip stories, adventures, and character movement. | Native Canvas 2D<br>`1280×720` | [`pixel-journey-mv`](skills/pixel-journey-mv/SKILL.md)<br>[Demo MP4](assets/demos/pixel-journey-mv.mp4) · [Song MP4](assets/examples/05_xiaozhen_guniang__pixel-journey-mv.mp4) · [JS](projects/05_xiaozhen_guniang__pixel-journey-mv/src/art.js) |
| [<img src="assets/demos/paper-type-mv.gif" width="260" alt="Paper type">](assets/demos/paper-type-mv.mp4) | **5. Paper type**<br>Make the word on the beat the largest shape on screen. Cutout typography, ticket stubs, torn letters, and animated photo frames carry the rhythm. **Best for** catchy hooks, collage lyric videos, and travel scrapbooks. | Native Canvas 2D<br>`1280×720` | [`paper-type-mv`](skills/paper-type-mv/SKILL.md)<br>[Demo MP4](assets/demos/paper-type-mv.mp4) · [Song MP4](assets/examples/05_xiaozhen_guniang__paper-type-mv.mp4) · [JS](projects/05_xiaozhen_guniang__paper-type-mv/src/art.js) |
| [<img src="assets/demos/ink-scroll-mv.gif" width="260" alt="Ink scroll">](assets/demos/ink-scroll-mv.mp4) | **6. Ink scroll**<br>Traditional ink-wash scroll with pale distant peaks, dark foreground pines, drifting boats, vermilion seals, and vertical calligraphy in generous negative space. **Best for** Guofeng, folk ballads, and themes of home or distance. | Native Canvas 2D<br>`1280×720` | [`ink-scroll-mv`](skills/ink-scroll-mv/SKILL.md)<br>[Demo MP4](assets/demos/ink-scroll-mv.mp4) · [Song MP4](assets/examples/05_xiaozhen_guniang__ink-scroll-mv.mp4) · [JS](projects/05_xiaozhen_guniang__ink-scroll-mv/src/art.js) |
| [<img src="assets/demos/single-line-mv.gif" width="260" alt="Single line">](assets/demos/single-line-mv.mp4) | **7. Single line**<br>One continuous pen stroke grows along an SVG arc-length path—from a rooftop to a station clock to a face—without ever lifting the nib. **Best for** quiet, minimalist songs built around slow visual reveals. | Canvas 2D + SVG path math<br>`1280×720` | [`single-line-mv`](skills/single-line-mv/SKILL.md)<br>[Demo MP4](assets/demos/single-line-mv.mp4) · [Song MP4](assets/examples/05_xiaozhen_guniang__single-line-mv.mp4) · [JS](projects/05_xiaozhen_guniang__single-line-mv/src/art.js) |

<details>
<summary>Compare Ink & watercolor, Paper storybook, and Pixel desktop across three moments in 小镇姑娘</summary>

| Time | Ink & watercolor | Paper storybook | Pixel desktop |
| :---: | :---: | :---: | :---: |
| **0:07** | [![Two figures with a paper boat under the stars](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg) | [![A letter appears between two figures](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg) | [![Pixel night sky in a photo viewer](assets/demos/xiaozhen/desktop-os-mv-07.jpg)](assets/demos/xiaozhen/desktop-os-mv-07.jpg) |
| **0:15** | [![An envelope with a star seal floats overhead](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg) | [![A stamped letter hangs between the characters](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg) | [![An admission notice opens in a mail window](assets/demos/xiaozhen/desktop-os-mv-15.jpg)](assets/demos/xiaozhen/desktop-os-mv-15.jpg) |
| **0:23** | [![A paper boat drifts away under a rain cloud](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg) | [![A boy reaches toward a girl by a bus](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg) | [![A cursor drags a file toward a folder](assets/demos/xiaozhen/desktop-os-mv-23.jpg)](assets/demos/xiaozhen/desktop-os-mv-23.jpg) |

</details>

---

## Style breakdown: how to choose

Several styles share a medium (paper, pixel, or ink) but play completely different directorial roles:

- **Paper storybook vs. Paper type:** `storybook-chibi-mv` puts **character acting** at center stage (glances, hugs, running in profile); `paper-type-mv` puts **kinetic typography and page collage** first (giant beat-locked words, ticket stubs, moving photos).
- **Pixel desktop vs. Pixel journey:** `desktop-os-mv` stages the story **inside a computer interface** (terminals, mail windows, cursors, widgets); `pixel-journey-mv` puts the camera **inside a retro RPG world** (streets, harbors, trains, scrolling parallax).
- **Ink & watercolor vs. Ink scroll:** `clawd-watercolor-mv` uses colorful watercolor washes and a lively 2D mascot with 31 emotions for dynamic choruses; `ink-scroll-mv` uses monochrome ink gradation, negative space, and vertical calligraphy for poetic Guofeng landscapes.
- **Single line:** `single-line-mv` strips everything down to one unbroken stroke—ideal when restraint and morphing silhouettes carry more emotion than dense scenes.

For a deeper reference analysis of 15 visual styles, prompt patterns, and framework trade-offs, see [`docs/style-guide.zh.md`](docs/style-guide.zh.md) (Chinese).

---

## What powers each style? (JavaScript, Node.js, Canvas, Remotion?)

**Short answer:** All seven current styles run on **JavaScript + browser Canvas (`Canvas 2D` or `p5.js WebGL + p5.brush`) + Node.js + Headless Chrome + FFmpeg**. **None of the seven styles use Remotion, Three.js, or any AI image/video diffusion service.**

### What each layer does

| Layer | Technology | Role in this repository |
| --- | --- | --- |
| **Scene & animation logic** | **JavaScript** (browser ES/global scripts) | Pure function of time `t = frame / fps` — calculates poses, camera moves, lighting, and lyrics deterministically with zero cross-frame state. |
| **Frame drawing** | **HTML5 Canvas 2D** (6 styles) or **`p5.js` WebGL + `p5.brush`** (`clawd-watercolor-mv`) | Paints the pixels of each frame. `single-line-mv` also uses browser SVG `getTotalLength()` / `getPointAtLength()` so the nib moves at true arc-length speed; `pixel-journey-mv` disables image smoothing (`imageSmoothingEnabled = false`) for crisp 4× pixel scaling. |
| **Frame capture** | **Node.js 22+ & Headless Chrome / Chromium (CDP)** | `scripts/render.mjs` connects to headless Chrome over native WebSocket CDP (no Puppeteer/Playwright), steps `t` across parallel `--workers`, and captures PNG/JPEG frames. |
| **Audio analysis & QA** | **Python 3 (`numpy` + `pillow`)** | `scripts/analyze_media.py` measures RMS energy, BPM, and mood curves into `analysis/mood_timeline.json`; `Pillow` builds visual QA contact sheets. |
| **Video encoding** | **FFmpeg** | Combines the rendered frame sequence and your original audio track into `out/final.mp4` (or a palette-optimized preview GIF). |

> **Why not Remotion or Three.js here?** Remotion excels at React/DOM-based explainers, multi-variant product demos, and template batching (`useCurrentFrame` + `<Sequence>`), while Three.js excels at true 3D camera flythroughs and lighting. The seven current styles focus on lightweight procedural 2D/painted canvas art with zero build step (six of the seven need **zero npm packages**). Dedicated `remotion-explainer-mv` and `threejs-cgs-reel` skills are planned on the [Roadmap](#roadmap).

### Per-style code structure & entry points

| Style group | Editable files | Canvas & render hook | Extra npm packages |
| --- | --- | --- | --- |
| **Ink & watercolor** (`clawd-watercolor-mv`) | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | `p5.js` WebGL + `p5.brush` + Canvas 2D · `1920×1080` · `renderAt(t)` | `p5`, `p5.brush` (auto-installed by `new_project.sh`) |
| **Paper storybook**, **Pixel desktop** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | Native Canvas 2D · `1280×720` · `renderFrame(t)` | None |
| **Pixel journey**, **Paper type**, **Ink scroll**, **Single line** | `src/score.js` (duration, lyrics, cues) & `src/art.js` (scenes & shots) | Native Canvas 2D · `1280×720` · `renderFrame(t)` | None |

Because every frame is computed from `t = frame / fps` (for example, frame `120` at `24 fps` is `t = 5.0s`), editing timing is completely local. In Pixel Desktop's [`act2.js`](skills/desktop-os-mv/assets/template/src/scenes/act2.js#L45-L48), four lines control the entire envelope sequence—widen `insP` to slow the slide, and shift `flapP` / `sealP` later:

```js
const writeP = seg(t, 4.42, 5.04); // write the note
const insP   = seg(t, 4.96, 5.40); // tuck letter into envelope
const flapP  = seg(t, 5.40, 5.62); // close flap
const sealP  = seg(t, 5.62, 5.82); // stamp red seal
```

---

## How to use

### 1. Prerequisites

Run from the repository root with **Bash**, **Node.js 22+**, **Chrome or Chromium**, **FFmpeg**, and **Python 3**. Install the Python helpers for audio analysis and contact sheets:

```bash
python3 -m pip install numpy pillow
```

### 2. Register all seven skills with your coding agent

Register into Codex / Agent Skills (`~/.agents/skills`) or Claude Code (`~/.claude/skills`) — existing links are safely skipped:

```bash
dest="$HOME/.agents/skills"   # For Claude Code, change to: dest="$HOME/.claude/skills"
mkdir -p "$dest"
for file in "$PWD"/skills/*/SKILL.md; do
  [ -f "$file" ] || continue
  dir=$(dirname "$file")
  target="$dest/$(basename "$dir")"
  if [ -e "$target" ] || [ -L "$target" ]; then
    printf 'Skip %s\n' "$target"
  else
    ln -s "$dir" "$target"
  fi
done
```

### 3. Prompt your coding agent

Just pass a `$skill-name` plus a **song link, song title, or local audio file** — **you don't need to supply a lyrics file** (the agent checks lyric timing against the recording or searches when needed):

- **Ink & watercolor:**
  > Use `$clawd-watercolor-mv` to make a 20-second watercolor MV for `[song link or ./song.mp3]`. Open in a quiet rainy station, burst into beat-synced lyric pops at the chorus, and end under a warm starry sky.
- **Paper storybook:**
  > Use `$storybook-chibi-mv` to make a music video for `[song link or ./song.mp3]` with two characters in autumn coats meeting across a street, and sky lanterns lifting during the final chorus.
- **Pixel journey:**
  > Use `$pixel-journey-mv` to make a pixel-art MV for `[song link or ./song.mp3]` set at a dusk harbor, changing camera scale whenever a chorus line repeats.
- **Single line:**
  > Use `$single-line-mv` to trace one continuous ink line from a teacup to a mountain ridge to a sleeping cat for `[song link or ./song.mp3]`, holding on a single short title at the end.

> **Note on audio:** Provide a local recording you have permission to use for the final MP4 mux. With only a song title or an inaccessible link, the agent starts with a storyboard or silent preview instead of fabricating synthetic music.

### 4. Test your setup with a 12-second silent demo

Pick any skill directory and a new/empty output folder:

```bash
S=skills/pixel-journey-mv
P=./pixel-demo
bash "$S/scripts/new_project.sh" "$P"
node "$S/scripts/render.mjs" --project "$P" --duration 12 --video --fps 24 --workers 2
```

- Open `pixel-demo/out/final.mp4` to view the 288-frame (`1280×720`) render, or open `pixel-demo/studio.html` in a browser to scrub frames live.
- Add `--audio ./your-song.mp3` to mux your recording, or replace `--video` with `--gif` for a preview GIF.
- Run built-in visual QA checks before final export:

```bash
node "$S/scripts/render.mjs" --project "$P" --duration 12 --auto-shots --mobile-360
node "$S/scripts/render.mjs" --project "$P" --duration 12 --strip=3.5:4.1 --no-decor
```

For multi-act team workflows on longer songs (`>= 30s`) and full QA criteria, see [`lyric-sync-qa.md`](skills/desktop-os-mv/references/lyric-sync-qa.md) and [`multi-agent-workflow.md`](skills/storybook-chibi-mv/references/multi-agent-workflow.md).

---

## Roadmap

Planned as separate skills for future releases:

- `remotion-explainer-mv` — React / Remotion kinetic typography and explainer videos
- `threejs-cgs-reel` — Procedural 3D and WebGL shader music visualizers
- `paper-cut-drama` — Multi-layer parallax paper-theater animations

## Recommended open-source projects

The repositories below are **independent open-source projects** (not part of or authored by `vibe-video-skills`). Each takes a great complementary approach to agent-driven video and is well worth exploring:

| Category | Project | Highlights & stack |
| --- | --- | --- |
| **Pioneer code-drawn MV** | [`JohnHeibel/PDoomVideo`](https://github.com/JohnHeibel/PDoomVideo) | Source code for the viral Claude-coded music video *"I'm Upping My P(doom)"* — pure-function-of-time `p5.js` + `p5.brush`, headless Chrome capture, FFmpeg, and agent-facing `STORYBOARD.md` / `ANIMATION_GUIDE.md` workflow. |
| **Multi-style Canvas skill** | [`cth9191/animate`](https://github.com/cth9191/animate) | Single-file HTML `<canvas>` animation skill (Playwright + FFmpeg) with 3 interactive review checkpoints (Story → Look → Storyboard), 7 built-in styles (cut paper, crosshatch, Riso, sketchbook, Manim-style math, pixel art, isometric), reference-driven custom style kits, and optional `faster-whisper` voice sync. |
| **Voiced stickman & explainers** | [`doorlessai/stickman-video-director`](https://github.com/doorlessai/stickman-video-director) | MIT-licensed agent skill turning scripts or notes into voiced, captioned, SFX-mixed `16:9` / `9:16` 1080p videos locally across 20+ styles (stickman, hand-drawn whiteboard, retro CRT, pixel theater, graphic novel), with a bundled audio/SFX library and 20s preview gate. |
| **Curated skill directory** | [`zhuyansen/awesome-claude-video-skills`](https://github.com/zhuyansen/awesome-claude-video-skills#type-story) | Community directory of video skills for coding agents—organized across stories & animation, explainers, motion graphics, promos, editing, and music videos with safety notes. |

---

## Acknowledgments & license

Inspired by [`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase) (MIT) and [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills) (MIT). Third-party dependency notices are listed in [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md).

Licensed under the **[MIT License](LICENSE)** — Copyright (c) 2026 **大耳朵土匪**.

MIT covers the original code in this repository. Check permissions for songs, recordings, and third-party material separately.
