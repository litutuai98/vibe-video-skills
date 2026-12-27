<div align="center">

# `storybook-chibi-mv`

**零依赖 HTML5 Canvas 2D 剪纸绘本贴纸 Q 版人物 MV 技能（`1280×720`）—— 2.5 头身可换装角色（`4` 视角、`13` 表情、`14` 动作）、分层无缝白边模切贴纸、统一双语排版与像素级可证伪质检。**

[← 返回 `vibe-video-skills`](../../README_zh.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 它能做什么

`storybook-chibi-mv` 让编程 Agent 用纯原生 HTML5 Canvas 2D 制作 `1280×720` 的剪纸绘本风 MV——**零 npm 依赖**，也不调用视频扩散模型。每一帧通过 `window.renderFrame(t)` 由时间戳 `t` 确定性绘制，先过角色设定表与像素级视觉自检，再由无头 Chrome CDP + FFmpeg 并行导出带原曲音频的 MP4。

| 动态预览（`10fps` GIF） | 三幕多场景接触表 |
| :---: | :---: |
| ![绘本贴纸 Q 版人物动态展示](assets/demos/storybook-chibi-demo.gif) | ![绘本风多场景](assets/demos/storybook-chibi-scenes.png) |
| **零 npm 依赖原生 Canvas 2D（`1280×720`）** · 暖纸噪点质感、分层无缝白色贴纸描边、纸质拼字方块 + 手账胶带双语字幕 | **多景别叙事推进** · 大远景建立 → 情绪特写互动 → 光影天气演进与可选 2×2 回忆拼图 |

---

## 如何调用

### 给用户

1. **安装到 Agent 技能目录**：
   ```bash
   ln -s /path/to/vibe-video-skills/skills/storybook-chibi-mv ~/.claude/skills/storybook-chibi-mv
   # Codex 用 ~/.codex/skills/，通用目录用 ~/.agents/skills/
   ```
2. **向 Agent 发出提示词**（提供歌曲链接、歌名或本地音频即可，**无需手动提供歌词**，Agent 会在需要时自行检索核对）：
   > 用 `$storybook-chibi-mv` 为 `[歌曲链接 或 ./song.mp3]` 做一支 15 秒剪纸绘本 MV：灰蓝大衣男生与米白大衣女生在雨街隔路相望，副歌时孔明灯带着歌词缓缓升空。

### 给编程 Agent

请先完整阅读 [`SKILL.md`](SKILL.md)，并严格遵守 **4+1 核心不变量**：

1. **原曲音频与核对歌词门禁**：确认准确曲目与歌词后运行 `scripts/analyze_media.py`；成片必须合入本地原曲音频（严禁用合成音轨冒充原曲）。
2. **通用导演核（`references/directing-core.md` + `references/identity.md`）**：写代码前完成 `STORYBOARD.md` 3 张强制表（`0–3s Attention Contract`、`SET-PIECE SCORE`、`ENERGY LEDGER` + 音频推导的 `Dynamic Range Profile`），锁定 `src/shared_world.js` 与 `src/lyrics.js`，并通过 `--character-sheet` 验收。
3. **单一阅读焦点（`references/text-system.md`）**：保持 `SubtitleBus`（`LYRICS_CONFIG.autoDedupe = true`），防止底部双语字幕与顶部 `CLIMAX_EVENTS` 或场景文字（`StorybookFX.drawWorldText`）重复同一句中文；角色脚底需位于字幕区上方（`y < 605`）。
4. **分层剪纸工艺与落地物理（`references/art-direction.md` + `references/chibi-character-bible.md`）**：为贴纸与 `drawTornLayer` 指定 `depth: 'fg' | 'mg' | 'bg'`，使用 `parallaxX` / `drawForegroundPass` / `drawLightPool` / `applyLightResponse`，用 `StorybookChars.anchors()` + `anchorTo()` 锚定接触，用 `actAfter()` 错峰响应，用 `sampleTrajectory()` / `handoff()` 保持连续性。
5. **像素级可证伪质检（`references/lyric-sync-qa.md`）**：验收 `character_sheet.png` 后，审阅 `--mobile-360 --feed-card`、`--auto-shots`、`--silhouette`、`--no-decor`、`--sub-boxes`、`--metrics --audio-map` 及连续 `out/final.mp4` 播放，修完根因再交付；严禁拼接第三方参考帧。

---

## 底层原理与工艺

### 纯时间函数管线

1. **零依赖初始化与音频分析**：`scripts/new_project.sh` 创建纯原生工程；`scripts/analyze_media.py` 提取 BPM、RMS 能量、Russell 情绪曲线与可选参考视频冷暖色温至 `analysis/mood_timeline.json`。
2. **分镜与角色表锁版**：`STORYBOARD.md` 安排各段的节奏和情绪，`src/shared_world.js` / `src/lyrics.js` 锁定人物与歌词，`--character-sheet` 先验角色再写场景。
3. **无状态分幕场景（`src/scenes/act1..act4.js`）**：每个镜头是注册在 `window.StorybookTimeline.shots([...])` 中的纯函数 `fn(ctx, t, lt, dur)`，支持任意时间跳帧、局部修订与并行渲染。
4. **视觉自检与并行导出（`scripts/render.mjs`）**：Node.js 22 原生 WebSocket 直连无头 Chrome CDP，按帧调用 `window.renderFrame(t)`，导出质检图与指标后由 FFmpeg 合成 `30 fps` MP4 / GIF（`--workers 4`）。

> **30 秒以上多 Agent 协作模式**：详见 [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) 的 5 角色并行流水线。

### 离屏无缝白色模切贴纸描边（`drawAsSticker`）

逐部件加白边会在手臂、围巾、头发交界切出白线。引擎改在 `480×480` 离屏画布分三步合成：

1. 将完整彩色人物画到离屏源画布 `stickerSrc`。
2. 在 `stickerMask` 上通过 `globalCompositeOperation = 'source-in'` 生成纯米白（`#f8f5ee`）整体剪影。
3. 叠加柔和投影后，沿圆周 **20 个角度**按 `borderPx`（`5–6.5 px`，随 `depth: 'fg' | 'mg' | 'bg'` 分层变化）均匀偏移绘制白剪影，最后盖上清晰彩图。

### 剪纸分层、镜头动效与可选 2×2 拼图

- **立体剪纸与转场（`src/motion_fx.js`）**：撕纸毛边山丘与海浪（`drawTornLayer`）、纸片云（`drawPaperCloud`）、**手撕天空换景（`drawPaperSkyPeel`）**、**拍立得拉远（`drawPolaroidFrame`）**、**孔明灯场景歌词（`drawLanternLyrics`）**、双世界分屏（`drawSplitSeam`）、大景别反差与 10 种视差粒子。
- **2×2 回忆拼图（严格可选）**：仅在歌词明确表达“拼凑零散回忆/闪回”时启用，其余场景优先全屏切镜、双屏对照或情绪特写。

---

## 2.5 头身角色系统与双语排版

纯代码画写实人体易落入恐怖谷，`storybook-chibi-mv` 通过 `src/characters.js` v2 稳稳落在绘本审美甜区：

![绘本贴纸 Q 版角色引擎 v2 —— 13 种表情、14 种动作与换装道具表](assets/demos/storybook-character-sheet.png)

| 维度 | 内置选项 | 叙事作用 |
| --- | --- | --- |
| **4 视角 & 表演引擎** | `front`、`q`（3/4）、`side`（正侧）、`back` + `turn()`、`emotions(t, keys)`、`jump()`、接地阴影 | 角色可侧身奔跑、3/4 对视与自然眨眼，告别正面平移纸片感 |
| **13 种表情** | `smile`、`happy`、`excited`、`love`、`shy`、`dot`、`sad`、`teary`、`cry`、`surprised`、`sing`、`pout`、`closed` | 每 2–4 秒随歌词演进情绪 |
| **14 种落地动作** | `stand`、`walk`、`run`、`jump`、`dance`、`wave`、`point`、`reach`、`kneel`、`sit`、`bike`、`kite`、`umbrella`、`hug` + `beatBounce` | 覆盖追逐、跳跃、跪地、撑伞与双人互动 |
| **6 套服装 & 6 种发型** | 服装：`coat`、`summer_dress`、`hoodie`、`school`、`jacket`、`tee`；发型：`short`、`spiky`、`long`、`ponytail`、`bob`、`twin_tails` | 按季节与曲风定制穿搭 |
| **7 款头饰 & 9 种道具** | 头饰：`bow`、`flower`、`sunhat`、`cap`、`headphones`、`crown`、`beanie`；道具：`guitar`、`balloon`、`bouquet`、`umbrella`、`lantern`、`mic`、`phone`、`suitcase`、`shell` | 快速建立角色记忆点与歌词呼应 |

### 双语字幕与高潮特效（`src/bilingual_climax.js`）

- **2 套绘本字幕**：`q_tiles`（微倾米白拼字纸片 + 手账胶带英文条）与 `poetry_washi`（半透明柔纸条 + 衬线中文/斜体英文），由 `SubtitleBus` 统一去重。
- **2 种高潮模式**：`StorybookClimax.drawClimaxImpact`（原曲核心词白边 Q 贴纸踩拍砸出 + 星芒 + 镜头微震）与 `StorybookClimax.drawClimaxPoetry`（孔明灯、纸飞机、夕阳暖染或 2×2 拼图合拢 + 呼吸感双语诗句）。

---

## 环境依赖与命令行参考

- **基础环境**：Bash、Node.js `>= 22`、Google Chrome 或 Chromium（`CHROME_BIN`）、FFmpeg（`FFMPEG_BIN`）、Python 3 + `numpy` + `pillow`
- **外部 JS 依赖**：**无**（100% 离线可用）

```bash
# 1. 初始化零依赖项目
bash scripts/new_project.sh ./my-storybook-mv

# 2. 分析原曲音频（如有现成 LRC 歌词可额外传 --lyrics ./song.lrc）
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-storybook-mv/analysis

# 3. 验收角色表并跑完像素质检套件
node scripts/render.mjs --project ./my-storybook-mv --character-sheet
node scripts/render.mjs --project ./my-storybook-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --silhouette --nosub --duration 15 --out ./my-storybook-mv/audit_silhouette.png
node scripts/render.mjs --project ./my-storybook-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-storybook-mv/strip_nodecor.png
node scripts/render.mjs --project ./my-storybook-mv --metrics --audio-map --fps 4 --duration 15

# 4. 并行渲染 30fps 原声 MP4 与展示 GIF
node scripts/render.mjs --project ./my-storybook-mv --video --workers 4 --duration 15 --fps 30 --audio ./song.mp3
node scripts/render.mjs --project ./my-storybook-mv --gif --duration 15
```

---

## 技能目录索引

```text
skills/storybook-chibi-mv/
├── SKILL.md                           # Agent 入口、4+1 核心不变量与停止边界
├── README.md（含 _zh/_ja/_ko/_es）    # 用户与 Agent 说明文档
├── scripts/
│   ├── new_project.sh                 # 零依赖项目脚手架
│   ├── analyze_media.py               # 音频能量/BPM/情绪曲线、参考色温与 LRC 解析
│   └── render.mjs                     # 无头 Chrome CDP 并行渲染与质检图导出
├── references/
│   ├── directing-core.md              # 通用 4 项观看重点与 3 张分镜强制表
│   ├── identity.md                    # 剪纸绘本画风身份宪章
│   ├── art-direction.md               # 单帧剪纸工艺、景深与光照标准
│   ├── chibi-character-bible.md       # 2.5 头身比例与离屏白边贴纸描边规范
│   ├── text-system.md                 # SubtitleBus 与场景文字防重复规范
│   ├── emotion-mapping.md             # 绘本风情绪视觉与高潮创意指南
│   ├── lyric-sync-qa.md               # 5 视角审查、5 个盲审问题与 5 项硬门禁
│   └── multi-agent-workflow.md        # >= 30s MV 的 5 角色并行协作流程
└── assets/
    ├── demos/                         # 动态 GIF、三幕多场景与角色设定表
    └── template/                      # STORYBOOK_GUIDE.md、studio.html、src/
```

> **许可协议**：本技能隶属 `vibe-video-skills` 仓库，采用 `MIT` 协议（Copyright (c) 2026 大耳朵土匪）。
