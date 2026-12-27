<div align="center">

# `clawd-watercolor-mv`

**Hand-painted watercolor & boiling-ink music video skill (`p5.js` + `p5.brush`, `1920×1080`) — 10 watercolor body colorways, 31 acted emotions, 5 drawn key views, unified bilingual typography, and pixel-falsifiable QA.**

[← Back to `vibe-video-skills`](../../README.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## What it makes

`clawd-watercolor-mv` teaches a coding agent to build a complete `1920×1080` hand-painted watercolor-and-ink music video purely in JavaScript—with no video diffusion or image-generation models. Every frame is computed deterministically from timestamp `t` via `renderAt(t)`, audited with automated visual sheets, rendered across parallel headless Chrome workers, and muxed with your original song audio via FFmpeg.

| Animated preview (`10fps` GIF) | 3-act multi-scene contact sheet |
| :---: | :---: |
| ![Clawd Watercolor Demo](assets/demos/clawd-watercolor-demo.gif) | ![Clawd Watercolor Scenes](assets/demos/clawd-watercolor-scenes.png) |
| **`1920×1080` WebGL + Canvas 2D composite** · Opaque `wash` foregrounds, boiling 12 fps `'ink'` outlines, cotton paper grain, and emotion-matched bilingual lyrics | **Three emotional acts** · Rainy station opening → beat-synced lyric climax burst → warm starry resolution |

---

## How to invoke

### For users

1. **Install the skill** into your agent's skills directory:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/clawd-watercolor-mv ~/.claude/skills/clawd-watercolor-mv
   # Or ~/.codex/skills/ or ~/.agents/skills/
   ```
2. **Prompt your coding agent** with a song URL, song title, or local audio file (no lyrics file needed—the agent looks up and verifies lyrics automatically when needed):
   > Use `$clawd-watercolor-mv` to create a 20-second hand-painted watercolor MV for `[song URL or ./song.mp3]`. Start quiet in a rainy night station, burst into beat-synced lyric pops during the chorus, and resolve under a warm glowing starry sky.

### For coding agents

Read [`SKILL.md`](SKILL.md) first and enforce all **4+1 Core Invariants**:

1. **Original audio & verified lyrics gate:** Confirm exact track and lyrics; analyze with `scripts/analyze_media.py`. Never substitute synthetic music for a real song's missing audio.
2. **Genre-agnostic directing core (`references/directing-core.md` + `references/identity.md`):** Author `STORYBOARD.md` before coding with all 3 mandatory tables (`0–3s Attention Contract`, `SET-PIECE SCORE`, `ENERGY LEDGER` + audio-derived `Dynamic Range Profile`), then lock `src/config.js`, `src/shared_world.js`, and `src/lyrics.js`.
3. **Single reading focus (`references/text-system.md`):** Keep `LYRICS_CONFIG.autoDedupe = true` via `SubtitleBus` so bottom subtitles never duplicate top `CLIMAX_EVENTS` or world text (`StoryFX.drawWorldText`). Keep hero feet clear of bottom subtitles (`y < 890`).
4. **Watercolor craft & grounded physics (`references/art-direction.md` + `references/p5-brush-craft.md`):** Use `organicPoly` / `wobbleLine`, `parallaxX`, `drawForegroundPass`, `drawLightPool`, `applyLightResponse`, `clawdAnchors` + `anchorTo()`, `sampleTrajectory` / `handoff()`, and a unique `boilSeed(key)` before every static layer.
5. **Pixel-falsifiable QA gate (`references/lyric-sync-qa.md`):** Audit `--mobile-360 --feed-card`, `--auto-shots`, `--silhouette`, `--no-decor`, `--sub-boxes`, `--metrics --audio-map`, and continuous `out/final.mp4` before shipping. Never splice third-party reference frames into output.

---

## How it works under the hood

### Pure-function architecture & pipeline

1. **Scaffold & audio analysis:** `scripts/new_project.sh` scaffolds the template and installs `p5` + `p5.brush` locally; `scripts/analyze_media.py` extracts BPM, RMS energy, Russell valence/arousal mood curves, and lyric timings into `analysis/mood_timeline.json`.
2. **Storyboard & shared contracts:** `STORYBOARD.md` sets the timing and mood of each section before any scene code is written; `src/config.js`, `src/shared_world.js`, and `src/lyrics.js` establish shared palettes, cast factories, and deduplicated lyrics.
3. **Stateless modular scenes (`src/scenes/act1..act4.js`):** Every shot is a pure function `fn(t, lt, dur)` registered via `shots([...])`. Because no state survives between frames, any timestamp can be rendered independently or edited locally.
4. **Visual QA & parallel rendering (`scripts/render.mjs`):** Node.js drives headless Chrome/Chromium over native WebSocket CDP (no Puppeteer/Playwright), calls `renderAt(t)` at `t = frame / fps`, exports diagnostic sheets/metrics, and encodes the final MP4/GIF via FFmpeg (`--workers 4`).

> **Multi-agent mode (`>= 30s` MVs):** See [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) for the 5-role parallel pipeline (Auditor → Showrunner → Parallel `act1..act4.js` Animators → Parallel Blind Critics → Producer).

### Watercolor & boiling-ink craft (`p5.js` + `p5.brush`)

- **Crisp foreground, soft background:** Foreground characters and hero props use opaque `brush.wash()` + sharp `'ink'` outlines (`paint(pts, { wash, sw })`) so night scenes never turn muddy; skies and atmospheric backgrounds use translucent bleeding `brush.fill()`.
- **Cotton paper grain:** `core.js` lays a warm cotton-paper base underneath and composites procedural paper fiber with `multiply` blending on top.
- **Additive light (`glow()`):** Lamps, stars, headlights, and stage beams use additive `glow(x, y, r, color, alpha)` so yellow light over blue skies stays luminous instead of turning muddy green.
- **Independent 12 fps boil (`boilSeed(key)`):** Linework wobbles organically at `BOIL = 12` fps; seeding each static layer separately stops moving characters from disturbing background randomness.
- **Story transitions:** Built-in `brushWipe()`, `iris()`, `irisShape()`, `flash()`, whip pans, and match cuts.

---

## Character system, views & acting library

### 10 watercolor body colorways & `cast()` archetypes

`src/clawd.js` ships with **10 calibrated watercolor palettes**, **12 `cast()` archetypes**, custom hex auto-shading (`dk` / `lt` derivation), and proportion builds (`sx` / `sy`). Inspect locally anytime with `studio.html?loop=variants` or `--character-sheet --loop=variants`.

![10 Watercolor Colorways, Styled Cast Archetypes & Multi-Character Pairings](assets/template/docs/variants.jpg)

| Color Key | Base Hex | Vibe & Typical Role | Preset (`cast(...)`) |
| --- | --- | --- | --- |
| **`clay`** | `#D97757` | Classic warm terracotta mascot (default) | `cast('classic')` |
| **`pink`** | `#EC8CA5` | Sakura rose pink — sweet leads, romantic duets, pop MVs | `cast('sakura')` (pink + bow) |
| **`peach`** | `#F2A07B` | Soft apricot coral — sunny slice-of-life & youth stories | `cast('peach')` (peach + flower) |
| **`gold`** | `#EBB94E` | Honey butter yellow — idol stars, upbeat chorus leads | `cast('sunny')` (gold + crown) |
| **`mint`** | `#7DC29E` | Fresh sage mint — chill lo-fi, DJs, breezy summer tracks | `cast('mint')` (mint + headphones) |
| **`sky`** | `#7CB4E2` | Cornflower sky blue — dreamy ballads, celestial motifs | `cast('sky')` (sky + halo) |
| **`lavender`** | `#A78BD6` | Wisteria purple — night magic, synth-pop, whimsical fantasy | `cast('lavender')` (lavender + wizard hat) |
| **`cream`** | `#F2E5CF` | Marshmallow snow cream — winter coziness, cat companions | `cast('snow')` (cream + cat ears & whiskers) |
| **`berry`** | `#DC5F6E` | Crimson strawberry — energetic rebels, rock squads | `cast('berry')` (berry + beanie) |
| **`charcoal`** | `#5A5872` | Ink-slate midnight — noir detectives, jazz, moody nights | `cast('noir')` (charcoal + fedora) |

```js
// Romantic duet: classic terracotta + sakura pink Clawd reacting together
clawd(780, 820, 26, { ...emotions(lt, keysA), color: 'clay', view: 'q' });
clawd(1140, 820, 26, { ...emotions(lt, keysB), ...cast('sakura'), view: 'q', flip: true });
```

### 5 drawn key views, shot scales & accessories

Clawd is strictly **flat 2D** (`10u × 8u`, 4 legs, 2 arm nubs, slit eyes)—never 3D-projected boxes. Depth comes from drawn key views, overlap, scale, and atmospheric color.

![5 Key Views, Motion Helpers & 15 Hats Model Sheet](assets/template/docs/views.jpg)

| Shot Type | Scale `u` | Visual Role |
| --- | --- | --- |
| Wide / Establishing | `10–16` | Character inside a larger painted world (never used for the whole MV) |
| Medium (Default Acting) | `20–28` | Standard storytelling size (`200–280 px` wide) with clear silhouettes |
| Close-Up | `40–70` | Expressive facial acting, tears, takes, and emotional turns |
| Extreme Close-Up | `90+` | Dramatic push-in on eyes or reactions |

- **5 Key Views:** `front`, `q` (3/4 front), `side` (profile), `qback` (3/4 back), `back` (plus `flip: true`).
- **Motion & Dance:** `turn()`, `spinView()` (with `smear`), `jump()`, `take()`, `stroll()`, `spring()`, `arcPt()`, `lid` (hinged jaw for fury), plus **12 beat-locked dance styles** (`bounce`, `hop`, `roof`, `sway`, `spin`, `wave`, `walk`, `run`, `idle`, `stomp`, `shimmy`, `mix`).
- **15 Hats, 3 Face Accessories & Prop Hooks:** `party`, `hard`, `crown`, `halo`, `wizard`, `hood`, `top`, `fedora`, `band`, `sweatband`, `beanie`, `bow`, `flower`, `headphones`, `cat`; plus `masq`, `mask`, `bowtie`, and `draw()` / `armL()` / `armR()` custom prop hooks.

### 31 acted emotions

`emotions(t, keys)` animates anticipation squint/squash, feature swap, reaction take, mood-tint cross-fades, and damped overshoot synced to `PROJECT.bpm`—never harsh frame snaps.

![31 Acted Emotions Model Sheet](assets/template/docs/emotions.jpg)

| Emotion Family | Included Emotions (31 Total) |
| --- | --- |
| **Joy** | `happy`, `excited`, `laugh`, `love`, `proud`, `starstruck`, `playful`, `hopeful`, `relieved` |
| **Sly** | `smug`, `cool`, `mischief`, `suspicious` |
| **Low** | `sad`, `cry`, `bored`, `sleepy`, `ko` |
| **Hot** | `angry`, `furious`, `determined`, `disgusted` |
| **Alarm** | `scared`, `nervous`, `surprised`, `confused`, `dizzy` |
| **Mind** | `neutral`, `thinking`, `idea`, `shy` |

### Bilingual typography & climax FX

- **3 subtitle styles (`src/bilingual_karaoke.js`):** `q_sticker` (boiling die-cut tiles), `ink_ribbon` (ragged ink lozenge with optional red-pen `pun` overlay), and `poetry_float` (translucent watercolor brush ribbon), coordinated via `SubtitleBus`.
- **2 climax modes (`src/climax_fx.js`):** `ClimaxFX.climaxImpact` (beat-synced core lyric words + speed lines + `shakeXY` for upbeat/rock tracks) and `ClimaxFX.climaxPoetry` (visual metaphors + glowing floating poetic lines for ballads).

---

## Prerequisites & CLI workflow

- **Runtime:** Bash, Node.js `>= 22`, Google Chrome or Chromium (`CHROME_BIN`), FFmpeg (`FFMPEG_BIN`), Python 3 with `numpy` and `pillow`
- **Per-project npm deps** (installed automatically by `new_project.sh`): `p5` (LGPL-2.1) and `p5.brush` (MIT)

```bash
# 1. Scaffold project & install p5 + p5.brush locally
bash scripts/new_project.sh ./my-clawd-mv

# 2. Analyze original audio (add --lyrics ./song.lrc if you already have timed lyrics)
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-clawd-mv/analysis

# 3. Run pixel-falsifiable visual QA suite
node scripts/render.mjs --project ./my-clawd-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --silhouette --nosub --duration 12 --out ./my-clawd-mv/audit_silhouette.jpg
node scripts/render.mjs --project ./my-clawd-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-clawd-mv/strip_nodecor.jpg
node scripts/render.mjs --project ./my-clawd-mv --metrics --audio-map --fps 4 --duration 12

# 4. Render final MP4 (with original audio) and optional GIF preview
node scripts/render.mjs --project ./my-clawd-mv --video --workers 4 --duration 12 --fps 24 --audio ./song.mp3
node scripts/render.mjs --project ./my-clawd-mv --gif --duration 12
```

---

## Skill directory map

```text
skills/clawd-watercolor-mv/
├── SKILL.md                           # Agent entry point, 4+1 core invariants & stop boundaries
├── README.md (+ _zh, _ja, _ko, _es)   # Human & agent guide
├── scripts/
│   ├── new_project.sh                 # Project scaffold & local p5 / p5.brush setup
│   ├── analyze_media.py               # Audio RMS/BPM/mood curve & LRC timeline analyzer
│   └── render.mjs                     # Headless Chrome CDP parallel renderer & QA sheet generator
├── references/
│   ├── directing-core.md              # Genre-agnostic 4 viewer priorities & 3 storyboard tables
│   ├── identity.md                    # Clawd watercolor artistic identity charter
│   ├── art-direction.md               # Single-frame illustration, depth & lighting standard
│   ├── p5-brush-craft.md              # Wash, boiling ink, cotton grain & additive glow craft
│   ├── text-system.md                 # SubtitleBus & world-text deduplication rules
│   ├── emotion-mapping.md             # Russell emotion model & climax creativity guide
│   ├── lyric-sync-qa.md               # 5 review angles, 5 blind questions & 5 acceptance gates
│   └── multi-agent-workflow.md        # 5-role parallel pipeline for >= 30s MVs
└── assets/
    ├── demos/                         # Preview GIF and 3-act contact sheet
    └── template/                      # ANIMATION_GUIDE.md, studio.html, src/, docs/
```

> **Unofficial Tribute & License:** Part of `vibe-video-skills`, licensed under `MIT` (Copyright (c) 2026 大耳朵土匪). `clawd-watercolor-mv` is an independent, unofficial fan-style tribute to blocky pixel-mascot watercolor animations and is not affiliated with or endorsed by Anthropic, PBC.
