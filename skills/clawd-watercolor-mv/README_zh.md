<div align="center">

# `clawd-watercolor-mv`

**手绘水彩与沸腾墨线 MV 技能（`p5.js` + `p5.brush`，`1920×1080`）—— 10 套水彩机身配色、31 种表演情绪、5 视角手绘转向、统一双语排版与像素级可证伪质检。**

[← 返回 `vibe-video-skills`](../../README_zh.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 它能做什么

`clawd-watercolor-mv` 让编程 Agent 完全用 JavaScript 写出 `1920×1080` 的手绘水彩墨线 MV，**不使用任何视频扩散模型或生图模型**。每一帧都通过 `renderAt(t)` 由时间戳 `t` 确定性算出，经自动视觉质检表反复核验，由多进程无头 Chrome 渲染并用 FFmpeg 合成带原曲音频的 MP4。

| 动态预览（`10fps` GIF） | 三幕多场景接触表 |
| :---: | :---: |
| ![Clawd 水彩风动态展示](assets/demos/clawd-watercolor-demo.gif) | ![Clawd 水彩风多场景](assets/demos/clawd-watercolor-scenes.png) |
| **`1920×1080` WebGL + Canvas 2D 合成** · 不透明 `wash` 前景、12 fps 沸腾 `'ink'` 墨线、棉纸纤维纹与曲风匹配双语字幕 | **三幕情绪递进** · 雨夜车站诗意开场 → 踩拍歌词高潮爆发 → 暖星夜空治愈收尾 |

---

## 如何调用

### 给用户

1. **安装到 Agent 技能目录**：
   ```bash
   ln -s /path/to/vibe-video-skills/skills/clawd-watercolor-mv ~/.claude/skills/clawd-watercolor-mv
   # Codex 用 ~/.codex/skills/，通用目录用 ~/.agents/skills/
   ```
2. **向 Agent 发出提示词**（提供歌曲链接、歌名或本地音频即可，**无需手动提供歌词**，Agent 会在需要时自行检索核对）：
   > 用 `$clawd-watercolor-mv` 为 `[歌曲链接 或 ./song.mp3]` 做一支 20 秒手绘水彩 MV：雨夜车站安静开场，副歌踩鼓点弹出歌词核心词，尾声在暖星夜空里治愈收尾。

### 给编程 Agent

请先完整阅读 [`SKILL.md`](SKILL.md)，并严格遵守 **4+1 核心不变量**：

1. **原曲音频与核对歌词门禁**：确认准确曲目与歌词后运行 `scripts/analyze_media.py`；严禁在缺少原音时用合成音乐冒充原曲。
2. **通用导演核（`references/directing-core.md` + `references/identity.md`）**：写代码前先写 `STORYBOARD.md` 并补齐 3 张强制表（`0–3s Attention Contract`、`SET-PIECE SCORE`、`ENERGY LEDGER` + 音频推导的 `Dynamic Range Profile`），再锁定 `src/config.js`、`src/shared_world.js` 与 `src/lyrics.js`。
3. **单一阅读焦点（`references/text-system.md`）**：启用 `SubtitleBus`（`LYRICS_CONFIG.autoDedupe = true`），杜绝底部双语字幕与顶部 `CLIMAX_EVENTS` 或场景文字（`StoryFX.drawWorldText`）重复同一句中文；保持角色脚底在字幕区上方（`y < 890`）。
4. **水彩工艺与落地物理（`references/art-direction.md` + `references/p5-brush-craft.md`）**：使用有机图形（`organicPoly` / `wobbleLine`）、多平面视差（`parallaxX`、`drawForegroundPass`）、局部光（`drawLightPool`、`applyLightResponse`）、接触锚点（`clawdAnchors` + `anchorTo()`）与轨迹交接（`sampleTrajectory` / `handoff()`）；每个静止图层前调用独立 `boilSeed(key)`。
5. **像素级可证伪质检（`references/lyric-sync-qa.md`）**：必须审阅 `--mobile-360 --feed-card`、`--auto-shots`、`--silhouette`、`--no-decor`、`--sub-boxes`、`--metrics --audio-map` 及连续 `out/final.mp4` 播放，修完根因再交付；严禁拼接第三方参考帧。

---

## 底层原理与工艺

### 纯时间函数管线

1. **初始化与音频分析**：`scripts/new_project.sh` 复制模板并在本地安装 `p5` 与 `p5.brush`；`scripts/analyze_media.py` 提取 BPM、RMS 能量、Russell 效价/唤醒度情绪曲线与歌词时间轴，输出 `analysis/mood_timeline.json`。
2. **分镜与共享契约**：先用 `STORYBOARD.md` 安排各段的节奏和情绪，再锁定 `src/config.js`、`src/shared_world.js` 与 `src/lyrics.js`。
3. **无状态分幕场景（`src/scenes/act1..act4.js`）**：每个镜头是注册在 `shots([...])` 中的纯函数 `fn(t, lt, dur)`，帧间不留状态，支持任意时间跳帧、局部精修与并行渲染。
4. **视觉自检与并行导出（`scripts/render.mjs`）**：Node.js 22 原生 WebSocket 直连无头 Chrome CDP（无需 Puppeteer/Playwright），按 `t = frame / fps` 调用 `renderAt(t)`，导出质检图与指标，再用 FFmpeg 并行合成 MP4 / GIF（`--workers 4`）。

> **30 秒以上多 Agent 协作模式**：详见 [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md)，支持 5 角色并行流水线（音频审计 → 总导演 → 分幕动画师 → 并行盲审 → 制片人）。

### 手绘水彩与沸腾墨线工艺（`p5.js` + `p5.brush`）

- **前景实色锐利、背景水彩晕染**：主角与关键道具采用不透明 `brush.wash()` + 锐利 `'ink'` 描边（`paint(pts, { wash, sw })`），防止夜景发灰糊团；天空与远景使用半透明 `brush.fill()`。
- **真实棉纸吃墨质感**：`core.js` 先铺暖色棉纸底，合成阶段再以 `multiply` 混合程序化纸纹。
- **加法发光（`glow()`）**：路灯、星光、车灯与舞台光束使用加法混合 `glow(x, y, r, color, alpha)`，避免蓝底黄光因颜料减色变脏绿。
- **元素独立 12 fps 沸腾线（`boilSeed(key)`）**：线条以 `BOIL = 12` fps 自然微颤，静止图层独立设种子，前景运动不扰动背景。
- **剧情转场语汇**：内置 `brushWipe()`、`iris()`、`irisShape()`、`flash()`、甩镜与动作接切。

---

## 角色体系、视角与表演库

### 10 套内置水彩配色与 `cast()` 装扮预设

`src/clawd.js` 内置 **10 套校准水彩调色板**、**12 套 `cast()` 装扮预设**、任意 6 位 Hex 自动推导明暗水彩层（`dk` / `lt`）以及高矮体型比例（`sx` / `sy`）。本地可随时通过 `studio.html?loop=variants` 或 `--character-sheet --loop=variants` 预览。

![10 色水彩调色板、装扮预设与多角色组合模型表](assets/template/docs/variants.jpg)

| 配色名 | 主色 Hex | 气质与适用角色 | 装扮预设（`cast(...)`） |
| --- | --- | --- | --- |
| **`clay`** | `#D97757` | 经典暖赤陶方块主角（默认） | `cast('classic')` |
| **`pink`** | `#EC8CA5` | 樱花玫瑰粉 —— 甜系女主、情侣对唱、流行轻快 MV | `cast('sakura')`（粉色 + 蝴蝶结） |
| **`peach`** | `#F2A07B` | 软萌蜜桃橘 —— 阳光日常、青春校园叙事 | `cast('peach')`（蜜桃色 + 小花） |
| **`gold`** | `#EBB94E` | 奶黄暖金 —— 舞台主角、高能欢快副歌领唱 | `cast('sunny')`（暖金色 + 皇冠） |
| **`mint`** | `#7DC29E` | 清新薄荷绿 —— 治愈 Lo-Fi、DJ、夏日微风曲风 | `cast('mint')`（薄荷绿 + 耳机） |
| **`sky`** | `#7CB4E2` | 晴空矢车菊蓝 —— 梦幻抒情、星空与天使意象 | `cast('sky')`（晴空蓝 + 天使光环） |
| **`lavender`** | `#A78BD6` | 香芋紫藤 —— 夜间奇幻、合成器流行、魔法故事 | `cast('lavender')`（香芋紫 + 巫师帽） |
| **`cream`** | `#F2E5CF` | 奶油棉花糖白 —— 冬日暖意、可爱猫咪搭档 | `cast('snow')`（奶油白 + 猫耳胡须） |
| **`berry`** | `#DC5F6E` | 草莓莓果红 —— 活力摇滚、反差酷感乐队成员 | `cast('berry')`（莓果红 + 针织帽） |
| **`charcoal`** | `#5A5872` | 夜墨石板灰 —— 爵士微醺、酷感侦探与深夜氛围 | `cast('noir')`（夜墨灰 + 绅士礼帽） |

```js
// 双人对唱：经典赤陶 Clawd + 樱花粉 Clawd 面对面互动
clawd(780, 820, 26, { ...emotions(lt, keysA), color: 'clay', view: 'q' });
clawd(1140, 820, 26, { ...emotions(lt, keysB), ...cast('sakura'), view: 'q', flip: true });
```

### 5 视角手绘转向、景别尺幅与配饰

严格采用**纯 2D 扁平建模**（`10u × 8u`，四短腿、双小臂、竖缝眼），不做 3D 盒子投影；空间感来自手绘关键视角、遮挡、比例与空气透视。

![5 视角转向、动作辅助与 15 款帽子模型表](assets/template/docs/views.jpg)

| 景别 | 尺度 `u` | 视觉用途 |
| --- | --- | --- |
| 远景 / 建立镜头 | `10–16` | 交代大环境与氛围（不可全片保持小尺幅） |
| 中景（默认表演） | `20–28` | 标准叙事尺幅（宽约 `200–280 px`），剪影清晰 |
| 特写 | `40–70` | 放大微表情、流泪、惊跳与情绪转折 |
| 大特写 | `90+` | 推近眼部与高冲击力反应 |

- **5 个关键视角**：`front`、`q`（3/4 侧正）、`side`（正侧）、`qback`（3/4 背）、`back`（配 `flip: true` 镜像）。
- **动作与舞步**：`turn()`、`spinView()`（带 `smear` 残影）、`jump()`、`take()`、`stroll()`、`spring()`、`arcPt()`、`lid`（暴怒掀盖），以及 **12 种踩拍舞步**（`bounce`、`hop`、`roof`、`sway`、`spin`、`wave`、`walk`、`run`、`idle`、`stomp`、`shimmy`、`mix`）。
- **15 款帽子、3 款面饰与道具钩子**：`party`、`hard`、`crown`、`halo`、`wizard`、`hood`、`top`、`fedora`、`band`、`sweatband`、`beanie`、`bow`、`flower`、`headphones`、`cat`，加 `masq`、`mask`、`bowtie` 与 `draw()` / `armL()` / `armR()` 挂载钩子。

### 31 种表演情绪库

调用 `emotions(t, keys)` 自动插入**眯眼预备压缩 → 五官切换 → 惊跳反应 → 色偏渐变与阻尼回弹**，全部锁死在 `PROJECT.bpm` 上，杜绝生硬切帧。

![31 种表演情绪模型表](assets/template/docs/emotions.jpg)

| 情绪家族 | 内置情绪（共 31 种） |
| --- | --- |
| **喜悦（Joy）** | `happy`、`excited`、`laugh`、`love`、`proud`、`starstruck`、`playful`、`hopeful`、`relieved` |
| **狡黠（Sly）** | `smug`、`cool`、`mischief`、`suspicious` |
| **低落（Low）** | `sad`、`cry`、`bored`、`sleepy`、`ko` |
| **激烈（Hot）** | `angry`、`furious`、`determined`、`disgusted` |
| **惊慌（Alarm）** | `scared`、`nervous`、`surprised`、`confused`、`dizzy` |
| **思考（Mind）** | `neutral`、`thinking`、`idea`、`shy` |

### 双语字幕与高潮特效

- **3 套字幕风格（`src/bilingual_karaoke.js`）**：`q_sticker`（沸腾边贴纸字卡）、`ink_ribbon`（毛边墨条，支持红笔 `pun` 玩梗划改）、`poetry_float`（半透明水彩诗行），统一受 `SubtitleBus` 调度防重复。
- **2 种高潮模式（`src/climax_fx.js`）**：高能/摇滚曲风用 `ClimaxFX.climaxImpact`（提炼原曲核心歌词踩拍弹射 + 速度线 + `shakeXY`）；舒缓/抒情曲风用 `ClimaxFX.climaxPoetry`（视觉意象变形 + 柔光双语诗行）。

---

## 环境依赖与命令行参考

- **基础环境**：Bash、Node.js `>= 22`、Google Chrome 或 Chromium（`CHROME_BIN`）、FFmpeg（`FFMPEG_BIN`）、Python 3 + `numpy` + `pillow`
- **项目级 npm 依赖**（由 `new_project.sh` 自动安装）：`p5`（LGPL-2.1）、`p5.brush`（MIT）

```bash
# 1. 初始化项目并在本地安装 p5 + p5.brush
bash scripts/new_project.sh ./my-clawd-mv

# 2. 分析原曲音频（如有现成 LRC 歌词可额外传 --lyrics ./song.lrc）
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-clawd-mv/analysis

# 3. 跑完像素级视觉质检套件
node scripts/render.mjs --project ./my-clawd-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --silhouette --nosub --duration 12 --out ./my-clawd-mv/audit_silhouette.jpg
node scripts/render.mjs --project ./my-clawd-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-clawd-mv/strip_nodecor.jpg
node scripts/render.mjs --project ./my-clawd-mv --metrics --audio-map --fps 4 --duration 12

# 4. 并行渲染带原声的 MP4 与展示 GIF
node scripts/render.mjs --project ./my-clawd-mv --video --workers 4 --duration 12 --fps 24 --audio ./song.mp3
node scripts/render.mjs --project ./my-clawd-mv --gif --duration 12
```

---

## 技能目录索引

```text
skills/clawd-watercolor-mv/
├── SKILL.md                           # Agent 入口、4+1 核心不变量与停止边界
├── README.md（含 _zh/_ja/_ko/_es）    # 用户与 Agent 说明文档
├── scripts/
│   ├── new_project.sh                 # 项目脚手架与本地 p5 / p5.brush 安装
│   ├── analyze_media.py               # 音频能量/BPM/情绪曲线与 LRC 解析
│   └── render.mjs                     # 无头 Chrome CDP 并行渲染与质检图导出
├── references/
│   ├── directing-core.md              # 通用 4 项观看重点与 3 张分镜强制表
│   ├── identity.md                    # 水彩画风身份宪章
│   ├── art-direction.md               # 单帧插画、景深与光照标准
│   ├── p5-brush-craft.md              # 实色水彩、沸腾墨线、棉纸纹与加法发光
│   ├── text-system.md                 # SubtitleBus 与场景文字防重复规范
│   ├── emotion-mapping.md             # Russell 情绪模型与多曲风高潮创意库
│   ├── lyric-sync-qa.md               # 5 视角审查、5 个盲审问题与 5 项硬门禁
│   └── multi-agent-workflow.md        # >= 30s MV 的 5 角色并行协作流程
└── assets/
    ├── demos/                         # 动态 GIF 与三幕多场景接触表
    └── template/                      # ANIMATION_GUIDE.md、studio.html、src/、docs/
```

> **非官方致敬与许可说明**：本技能隶属 `vibe-video-skills` 仓库，采用 `MIT` 协议（Copyright (c) 2026 大耳朵土匪）。`clawd-watercolor-mv` 为独立的非官方粉丝向方块像素小人水彩动画风格复刻，与 Anthropic, PBC 无任何隶属、赞助或背书关系。
