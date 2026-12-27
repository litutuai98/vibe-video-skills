<div align="center">

# `desktop-os-mv`

**Zero-dependency HTML5 Canvas 2D macOS-style desktop music video skill (`1280×720`) — charcoal CLI terminals, frosted widgets, paper letters, hard-edged pixel sprites, editorial kinetic typography, and screen-to-room reveals.**

[← Back to `vibe-video-skills`](../../README.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## What it makes

`desktop-os-mv` guides a coding agent to build a `1280×720` music video inside a realistic macOS-style desktop that physically responds to its characters—purely in native HTML5 Canvas 2D with **zero npm dependencies** and no video-diffusion models. A charcoal CLI window becomes a stage, a line of lyrics supports a walking pixel sprite, a weather widget morphs into a full-frame sky, and a laptop screen recedes into a warm lamplit room. Every frame is computed deterministically from time `t` via `window.renderFrame(t)` for parallel rendering.

| Animated preview (`12s` silent demo) | Same-song frames (*小镇姑娘* · `0:07` / `0:15` / `0:23`) |
| :---: | :---: |
| ![Pixel desktop demo](../../assets/demos/desktop-os-demo.gif) | [![0:07](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg) [![0:15](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg) [![0:23](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg) |
| **Zero-npm native Canvas 2D (`1280×720`)** · Frosted macOS chrome, charcoal CLI `#17171B`, kraft paper envelope, 6-window grid, and lamplit MacBook room | **Interface as narrative** · Pixel night sky in Photos → `offer.pdf` opens in Mail → dragging the file becomes the goodbye |

---

## How to invoke

### For users

1. **Install the skill** into your agent's skills directory:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/desktop-os-mv ~/.claude/skills/desktop-os-mv
   # Or ~/.codex/skills/ or ~/.agents/skills/
   ```
2. **Prompt your coding agent** with a song URL, song title, or local audio file (no lyrics file needed—the agent looks up and verifies lyrics automatically when needed):
   > Use `$desktop-os-mv` to create a desktop music video for `[song URL or ./song.mp3]`. Open on a late-night charcoal CLI terminal, move through a dusk pixel sea and folded letter in the verse, expand into a multi-window grid at the chorus, and end in a warm lamplit laptop room.

### For coding agents

Read [`SKILL.md`](SKILL.md) first and enforce both the **4+1 Core Invariants** and the **Anti-Childish / Anti-Cheap Red Lines**:

1. **Original audio & verified timing gate:** Verify the recording, words, line times, and non-vocal cues (`scripts/analyze_media.py`). Use the supplied original recording for the final mux (if missing, keep the output explicitly as a preview).
2. **Directing core & desktop identity (`references/directing-core.md` + `references/identity.md`):** Author `STORYBOARD.md` with `0–3s Attention Contract`, `SET-PIECE SCORE`, `ENERGY LEDGER`, and an audio-derived `Dynamic Range Profile`. A returning view must change both a causal outcome and the framing.
3. **Single reading focus (`references/text-system.md`):** Give each full lyric line one visible interface carrier (terminal, paper, waveform, card), route translations cleanly, keep `autoDedupe` enabled, and verify full sentences at 360px.
4. **Live surface contracts (`references/art-direction.md` + `references/desktop-os-craft.md`):** Stage a dominant window (~51% area on dense desks) with one quiet reading zone, bind hands and feet to live measured geometry (`topEdge` / `walkEdges`), and share clocks and playback counters across views.
5. **Pixel-falsifiable QA gate (`references/lyric-sync-qa.md`):** Run the full audit suite (`--character-sheet`, `--auto-shots`, `--mobile-360 --feed-card --sub-boxes`, `--silhouette`, `--strip --no-decor`, `--no-lyrics --nochar`, `--metrics --audio-map`) and inspect continuous playback before delivery.

---

## How it works under the hood

### Pure-function timing & live geometry

Every frame is a stateless function of `t = frame / fps`. Actions use normalized progress windows `seg(t, start, end)` (from `0` to `1`)—for example, the kraft envelope sequence in [`assets/template/src/scenes/act2.js`](assets/template/src/scenes/act2.js#L45-L48) and [`os_chrome.js`](assets/template/src/os_chrome.js#L185):

```js
const writeP = seg(t, 4.42, 5.04); // write lines on cream ruled paper
const insP   = seg(t, 4.96, 5.40); // tuck letter into kraft envelope
const flapP  = seg(t, 5.40, 5.62); // close envelope flap
const sealP  = seg(t, 5.62, 5.82); // stamp red wax seal
```

Every UI component (`drawTerminal`, `drawWindow`, `drawDock`, `drawLyricRuns`, `drawCardMorph`) returns a **surface object** containing `{ x, y, w, h, screenRect, topEdge }` (and `walkEdges` on lyric runs). Characters attach directly to those live animated edges so contact never floats or lags behind moving windows.

### Pipeline & multi-agent scaling

1. **Scaffold & analyze:** `scripts/new_project.sh` copies the zero-dependency template; `scripts/analyze_media.py` outputs `analysis/mood_timeline.json`.
2. **Storyboard & lock contracts:** Author `STORYBOARD.md`, then lock `src/shared_world.js` (duration, palette, actors, shared clock) and `src/lyrics.js` (carriers + deduplicated captions).
3. **Modular scenes (`src/scenes/act1..act4.js`):** Replace the 12-second studio fixture with pure time-based scenes. For `>= 30s` MVs, split across 5 roles via [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md).
4. **QA & parallel render (`scripts/render.mjs`):** Node.js 22 drives headless Chrome/Chromium over native WebSocket CDP (no Puppeteer/Playwright), exports visual/metric audits, and encodes final `30 fps` MP4 or GIF via FFmpeg (`--workers 4`).

---

## Art-direction spine (v4) & red lines

- **Real Mac chrome:** Dark frosted menu bar (`rgba(24,20,30,0.58)`), 14-icon glass Dock with divider and active dot, charcoal terminal `#17171B` with traffic lights, CLI welcome banner, `● Bash(...)` tool lines, status bar, and warm amber segmented LED spectrum.
- **Real widgets:** Apple-sky weather card (morphable into a full-bleed sky scene via `drawCardMorph`), 60-tick analog clock with orange second hand, pixel-landscape photo card with date caption, and deep-wine music card with pixel cover and fine waveform.
- **Restrained pixel mascot (`14×11`):** Hard-edged rectangular body, 1-cell ear tabs, 4 short legs, charcoal pixel eyes, deadpan default. Palette stays restrained (`clay`, `ochre`, `sage`, `slate`, `cobalt`, `ivory`, `obsidian`); crowds share one color family (`['clay', 'ochre', 'slate']`). **No blush, no chibi proportions, no candy rainbow.**
- **Editorial typography (6 material presets):** `editorial_serif`, `cutout_paper`, `accent_highlight`, `ink_stamp`, `pixel_block`, and `mono_code`. Mix at most 2 materials and 2–3 colors per line; **no default thick black cartoon outline.**
- **Cinematic light contrast:** Alternate deep charcoal glass, violet dusk sea, clear sky blue, cream paper, and warm lamplight. Every shot is anchored in a real Mac/desk context—never flat pastel PPT slides and never 2s+ dead-black voids (`dark_void_warning = 0`).

### Built-in 12-second silent demo fixture

Running the template as-is renders a generic original 12s showcase (no song or brand references) across four acts:
1. **0–3s:** Dark charcoal CLI desktop with warm amber spectrum and clay pixel crowd.
2. **3–6s:** Violet dusk pixel sea where a cream letter folds into a kraft envelope.
3. **6–9s:** Clear-sky six-window macOS grid lighting up one cell at a time.
4. **9–12s:** Space-grey MacBook in a warm lamplit room as a pixel sprite hops out of the screen.

Replace these four acts' staging, timing, and carriers for your own song.

---

## Prerequisites & CLI workflow

- **Runtime:** Bash, Node.js `>= 22`, Google Chrome or Chromium (`CHROME_BIN`), FFmpeg (`FFMPEG_BIN`), Python 3 with `numpy` and `pillow`
- **External JS dependencies:** **None** (100% offline-ready)

### Run the 12-second silent demo & full QA pass

From `skills/desktop-os-mv/`, choose a new or empty output directory:

```bash
project=/tmp/my-desktop-studio
bash scripts/new_project.sh "$project"

# Helper wrapper for the 12s fixture (pass --duration "$duration" and --audio "$audio" for real songs)
render() { node scripts/render.mjs --project "$project" --duration 12 "$@"; }

render --character-sheet
render --auto-shots
render --times=0.5,2.2,4.5,7.2,10.2,11.6 --mobile-360 --feed-card --sub-boxes --out "$project/feed.png"
render --auto-shots --silhouette --nosub --out "$project/silhouette.png"
render --strip=3.0:4.2 --fps 6 --no-decor --nosub
render --auto-shots --no-lyrics --nochar --out "$project/backgrounds.png"
render --metrics --audio-map --fps 2
render --video --workers 4 --fps 24
```

For a full song render, analyze first with `python3 scripts/analyze_media.py --audio "$audio" --out "$project/analysis"` (add `--lyrics "$lyrics"` optionally if you already have an LRC file), then export with `node scripts/render.mjs --project "$project" --video --duration "$duration" --fps 30 --workers 4 --audio "$audio"` (or `--gif` for a preview GIF).

---

## Skill directory map

```text
skills/desktop-os-mv/
├── SKILL.md                           # Agent entry point, 4+1 invariants, red lines & stop boundaries
├── README.md (+ _zh, _ja, _ko, _es)   # Human & agent guide
├── scripts/
│   ├── new_project.sh                 # Zero-dependency project scaffold
│   ├── analyze_media.py               # Audio energy/BPM/mood curve & LRC timeline analyzer
│   └── render.mjs                     # Headless Chrome CDP parallel renderer & QA audit suite
├── references/
│   ├── directing-core.md              # Genre-agnostic 4 viewer priorities & 3 storyboard tables
│   ├── identity.md                    # Desktop identity, pixel sprite spec & red lines
│   ├── art-direction.md               # Light chain, typography rules, macOS realism & QA thresholds
│   ├── desktop-os-craft.md            # Full OSChrome, DesktopType & surface contract API reference
│   ├── text-system.md                 # SubtitleBus & integrated carrier rules
│   ├── emotion-mapping.md             # Adapting interface contrast axes to the track
│   ├── lyric-sync-qa.md               # 5 review angles, 5 blind questions & 5 acceptance gates
│   └── multi-agent-workflow.md        # 5-role parallel pipeline for >= 30s MVs
└── assets/
    └── template/                      # DESKTOP_GUIDE.md, studio.html, src/ (os_chrome.js, scenes/act1..act4.js)
```

> **License:** Part of `vibe-video-skills`, licensed under `MIT` (Copyright (c) 2026 大耳朵土匪).
