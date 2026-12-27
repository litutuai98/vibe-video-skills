<div align="center">

# `desktop-os-mv`

**零依赖 HTML5 Canvas 2D 拟真 macOS 像素桌面 MV 技能（`1280×720`）—— 炭黑 CLI 终端、磨砂小组件、手写信纸与牛皮信封、克制像素小人、杂志级动态排版与跨屏幕实景收尾。**

[← 返回 `vibe-video-skills`](../../README_zh.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 它能做什么

`desktop-os-mv` 让编程 Agent 用纯原生 HTML5 Canvas 2D 制作 `1280×720` 的拟真 macOS 桌面 MV——**零 npm 依赖**，也不调用视频扩散模型。炭黑终端成为舞台，一行歌词可以承托行走的像素小人，天气卡片能展开成满屏晴空，笔记本屏幕最终退回暖光台灯下的真实房间。每一帧都由 `window.renderFrame(t)` 按时间 `t` 确定性算出，支持多进程并行渲染。

| 动态预览（`12s` 静音示例） | 同曲分镜（《小镇姑娘》 · `0:07` / `0:15` / `0:23`） |
| :---: | :---: |
| ![像素桌面动态示例](../../assets/demos/desktop-os-demo.gif) | [![0:07](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg) [![0:15](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg) [![0:23](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg) |
| **零 npm 依赖原生 Canvas 2D（`1280×720`）** · 磨砂 macOS 界面、炭黑终端 `#17171B`、牛皮信封、六宫格窗口与暖光书房 | **界面即叙事** · 相册窗口像素夜空 → 邮件打开 `offer.pdf` → 光标拖拽文件完成告别 |

---

## 如何调用

### 给用户

1. **安装到 Agent 技能目录**：
   ```bash
   ln -s /path/to/vibe-video-skills/skills/desktop-os-mv ~/.claude/skills/desktop-os-mv
   # Codex 用 ~/.codex/skills/，通用目录用 ~/.agents/skills/
   ```
2. **向 Agent 发出提示词**（提供歌曲链接、歌名或本地音频即可，**无需手动提供歌词**，Agent 会在需要时自行检索核对）：
   > 用 `$desktop-os-mv` 为 `[歌曲链接 或 ./song.mp3]` 做一支像素桌面 MV：深夜炭黑终端开场，主歌切到暮色像素海与折信入封，副歌展开六宫格桌面窗口，结尾退回暖光台灯下的 MacBook 书桌。

### 给编程 Agent

请先完整阅读 [`SKILL.md`](SKILL.md)，并同时守住 **4+1 核心不变量**与**防低幼/防廉价红线**：

1. **原曲音频与核对时间门禁**：核验录音、歌词、行时间与非人声节点（`scripts/analyze_media.py`）。成片必须合入原曲音频（缺失时仅能标为预览版，严禁用合成音乐替代）。
2. **通用导演核与桌面身份（`references/directing-core.md` + `references/identity.md`）**：先写含 `0–3s Attention Contract`、`SET-PIECE SCORE`、`ENERGY LEDGER` 与音频推导 `Dynamic Range Profile` 的 `STORYBOARD.md`。每次回到同一界面都必须改变因果结果与景别。
3. **单一阅读焦点（`references/text-system.md`）**：每一整句歌词绑定一个可见界面载体（终端、信纸、波形、卡片等），妥善路由译文并开启 `autoDedupe`，确保 360px 手机端整句清晰。
4. **实时几何表面契约（`references/art-direction.md` + `references/desktop-os-craft.md`）**：密集桌面主窗口占比约 51%，留出一块安静阅读区；角色手脚严格绑定动态测量的 `topEdge` / `walkEdges`；多视图共享同一时钟与播放进度。
5. **像素级可证伪质检（`references/lyric-sync-qa.md`）**：跑完 `--character-sheet`、`--auto-shots`、`--mobile-360 --feed-card --sub-boxes`、`--silhouette`、`--strip --no-decor`、`--no-lyrics --nochar`、`--metrics --audio-map` 及连续 MP4 审片，修完根因再交付。

---

## 底层原理与工作流

### 纯时间函数与实时表面几何

每一帧都是无状态时间函数 `t = frame / fps`。所有动作都由归一化时间窗 `seg(t, start, end)`（`0 → 1`）驱动，例如 [`assets/template/src/scenes/act2.js`](assets/template/src/scenes/act2.js#L45-L48) 与 [`os_chrome.js`](assets/template/src/os_chrome.js#L185) 中的信封动作：

```js
const writeP = seg(t, 4.42, 5.04); // 逐行在横线信纸写字
const insP   = seg(t, 4.96, 5.40); // 信纸滑入牛皮信封
const flapP  = seg(t, 5.40, 5.62); // 信封封口折合
const sealP  = seg(t, 5.62, 5.82); // 盖上红色火漆印章
```

每个 UI 组件（`drawTerminal`、`drawWindow`、`drawDock`、`drawLyricRuns`、`drawCardMorph`）都会返回包含 `{ x, y, w, h, screenRect, topEdge }`（以及歌词 `walkEdges`）的**表面对象**。像素角色直接踩在这些实时动画边缘上，保证接触严丝合缝、绝不悬空错位。

### 管线与多 Agent 协作

1. **初始化与分析**：`scripts/new_project.sh` 复制零依赖模板；`scripts/analyze_media.py` 生成 `analysis/mood_timeline.json`。
2. **分镜与锁契约**：编写 `STORYBOARD.md`，锁定 `src/shared_world.js`（时长、色板、角色、全局时钟）与 `src/lyrics.js`（歌词载体与去重规则）。
3. **分幕纯函数场景（`src/scenes/act1..act4.js`）**：用新歌的分镜替换 12 秒示例。`>= 30s` MV 可按 [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) 拆分为 5 角色并行制作。
4. **质检与并行导出（`scripts/render.mjs`）**：Node.js 22 原生 WebSocket 直连无头 Chrome CDP（无需 Puppeteer/Playwright），输出全套质检图/指标，并由 FFmpeg 并行封装 `30 fps` MP4 或预览 GIF（`--workers 4`）。

---

## 美术主轴（v4）与不可突破红线

- **真实 Mac 界面质感**：深色磨砂菜单栏（`rgba(24,20,30,0.58)`）、带分隔线与激活圆点的 14 图标玻璃 Dock、炭黑终端 `#17171B`（真实红黄绿灯、CLI 欢迎横幅、`● Bash(...)` 工具行、底部状态栏、暖琥珀分段频谱）。
- **真实桌面小组件**：Apple 天空渐变天气卡（可用 `drawCardMorph` 平滑展开为满屏晴空）、60 刻度橙色秒针模拟时钟、像素风景相册卡、深酒红音乐卡（像素封面 + 细频谱）。
- **克制的硬边像素小人（`14×11`）**：宽矩形身体、1 格耳翼、四条短像素腿、炭黑像素眼，默认冷面 `deadpan`。色板克制（`clay` / `ochre` / `sage` / `slate` / `cobalt` / `ivory` / `obsidian`），群像同色系（`['clay', 'ochre', 'slate']`）。**严禁腮红、Q 版圆头比例与糖果彩虹色。**
- **6 套杂志级排版材质**：`editorial_serif`、`cutout_paper`、`accent_highlight`、`ink_stamp`、`pixel_block`、`mono_code`。每行最多混用 2 种材质与 2–3 种颜色，**默认不加粗黑卡通描边**。
- **电影感明暗对比链**：炭黑磨砂 → 暮紫像素海 → 晴空蓝 → 奶油信纸 → 暖光台灯房间交替推进。每帧都必须锚定在真实 Mac / 书桌语境中，严禁扁平粉彩 PPT 页与超过 2 秒的死黑空洞（`dark_void_warning = 0`）。

### 内置 12 秒静音示例（四幕结构）

直接运行模板即可输出一段不含任何版权曲目或品牌引用的 12 秒原创演示：
1. **0–3s**：炭黑 CLI 桌面、暖琥珀频谱与陶土色像素群像。
2. **3–6s**：暮紫像素海面，奶油色信纸折入牛皮纸信封。
3. **6–9s**：晴空下六宫格 macOS 窗口逐格点亮。
4. **9–12s**：暖光台灯房间里的深空灰 MacBook，像素小人跳出屏幕。

制作正式 MV 时，请将这四幕的调度、时间与载体全部替换为当前歌曲的原创分镜。

---

## 环境依赖与命令行参考

- **基础环境**：Bash、Node.js `>= 22`、Google Chrome 或 Chromium（`CHROME_BIN`）、FFmpeg（`FFMPEG_BIN`）、Python 3 + `numpy` + `pillow`
- **外部 JS 依赖**：**无**（100% 离线可用）

### 跑完 12 秒静音示例与全套视觉质检

在 `skills/desktop-os-mv/` 目录下指定新的输出路径运行：

```bash
project=/tmp/my-desktop-studio
bash scripts/new_project.sh "$project"

# 12 秒示例快捷函数（正式歌曲请传入实际 --duration "$duration" 与 --audio "$audio"）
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

正式歌曲制作先运行 `python3 scripts/analyze_media.py --audio "$audio" --out "$project/analysis"`（如有现成 LRC 可选加 `--lyrics "$lyrics"`），最终用 `node scripts/render.mjs --project "$project" --video --duration "$duration" --fps 30 --workers 4 --audio "$audio"` 导出带原声的 MP4（或加 `--gif` 导出预览 GIF）。

---

## 技能目录索引

```text
skills/desktop-os-mv/
├── SKILL.md                           # Agent 入口、4+1 不变量、美术红线与停止边界
├── README.md（含 _zh/_ja/_ko/_es）    # 用户与 Agent 说明文档
├── scripts/
│   ├── new_project.sh                 # 零依赖项目脚手架
│   ├── analyze_media.py               # 音频能量/BPM/情绪曲线与 LRC 解析
│   └── render.mjs                     # 无头 Chrome CDP 并行渲染与质检审计工具
├── references/
│   ├── directing-core.md              # 通用 4 项观看重点与 3 张分镜强制表
│   ├── identity.md                    # 桌面身份宪章、像素小人规范与红线
│   ├── art-direction.md               # 光影链、排版规则、macOS 拟真清单与质检阈值
│   ├── desktop-os-craft.md            # OSChrome、DesktopType 与表面契约完整 API 手册
│   ├── text-system.md                 # SubtitleBus 与界面载体规则
│   ├── emotion-mapping.md             # 随曲风调整界面对比轴指南
│   ├── lyric-sync-qa.md               # 5 视角审查、5 个盲审问题与 5 项硬门禁
│   └── multi-agent-workflow.md        # >= 30s MV 的 5 角色并行协作流程
└── assets/
    └── template/                      # DESKTOP_GUIDE.md、studio.html、src/（os_chrome.js、scenes/act1..act4.js）
```

> **许可协议**：本技能隶属 `vibe-video-skills` 仓库，采用 `MIT` 协议（Copyright (c) 2026 大耳朵土匪）。
