<div align="center">

# Vibe Video Skills · AI 音乐视频生成器

**用 Codex 或 Claude Code 把一首歌做成动画 MV。从七种画风中选一种，生成分镜和可编辑的 JavaScript 动画工程，在本地渲染出 MP4。**

[English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933.svg)](https://nodejs.org/)
[![Renderer](https://img.shields.io/badge/Renderer-Headless%20Chrome%20%2B%20FFmpeg-blue.svg)](https://ffmpeg.org/)

</div>

> 用 `$clawd-watercolor-mv`（或下方任意 Skill）为 `[歌曲链接 或 本地音频]` 制作一支 MV。

**同一扇车窗，四种告别。** 在《小镇姑娘》第 11.48 秒，一笔画用笔尖勾出眼泪，水墨把雨痕留在玻璃上，纸字把歌词贴在窗边，像素版让两只手隔窗相对。四个版本共用同一段 31.08 秒的录音，各有独立分镜，全部由 JavaScript 逐帧绘制。

<div align="center">

[![左上为一笔成画，右上为水墨长卷，左下为纸字拼贴，右下为像素旅程](assets/demos/four-styles-demo.gif)](assets/examples/05_xiaozhen_guniang__four-styles.mp4)

**[播放完整四屏对照 · 1080p MP4 · 静音](assets/examples/05_xiaozhen_guniang__four-styles.mp4)** · [工程与字幕](projects/05_xiaozhen_shared/README.md) · [音画校验](projects/05_xiaozhen_shared/checks.json)

</div>

> 本地交互对比：用浏览器打开 [`projects/05_xiaozhen_shared/index.html`](projects/05_xiaozhen_shared/index.html)，按 `1–4` 在同一时间点切换单片，按 `0` 回到四屏。

---

## 七种画风一览（按常见程度排序）

前面是最常用、受众最广的四套叙事/流行 MV 画风，后面是三套偏平面排版、国风与极简美学的特色画风。**每一项均配动态 GIF 预览**——点击动图看完整演示，点击 Skill 名查看完整制作指令。

| 动态预览 | 画风解析与适用场景 | 底层引擎 | Skill 与作品 |
| :---: | --- | --- | --- |
| [<img src="skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif" width="260" alt="手绘水彩">](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) | **1. 手绘水彩**<br>棉纸水彩晕染叠合 12 fps 轻颤墨线，2D 方块主角内置 `10` 套配色、`31` 种情绪与 `5` 个视角，姿态与光色随副歌一起变化。**适合**流行副歌、抒情慢歌与梦境幻想。 | `p5.js` WebGL + `p5.brush`<br>`1920×1080` | [`clawd-watercolor-mv`](skills/clawd-watercolor-mv/SKILL.md)<br>[画风指南](skills/clawd-watercolor-mv/README_zh.md) · [GIF](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) |
| [<img src="skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif" width="260" alt="剪纸绘本">](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) | **2. 剪纸绘本**<br>无缝白边模切贴纸角色（`2.5` 头身、`13` 表情、`14` 动作）在分层撕纸场景中表演，一次对视、伸手或迟疑就能讲清人物关系。**适合**双人对唱、日常治愈、回忆与告别。 | 原生 Canvas 2D<br>`1280×720` | [`storybook-chibi-mv`](skills/storybook-chibi-mv/SKILL.md)<br>[画风指南](skills/storybook-chibi-mv/README_zh.md) · [GIF](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) |
| [<img src="assets/demos/desktop-os-demo.gif" width="260" alt="像素桌面">](assets/demos/desktop-os-demo.gif) | **3. 像素桌面**<br>拟真 macOS 磨砂窗口、炭黑 CLI 终端、桌面小组件、信纸与光标共同参与演出，克制的像素小人踩在界面边缘触发变化。**适合**聊天、邮件、未寄出的信与数字生活记忆。 | 原生 Canvas 2D<br>`1280×720` | [`desktop-os-mv`](skills/desktop-os-mv/SKILL.md)<br>[画风指南](skills/desktop-os-mv/README_zh.md) · [GIF](assets/demos/desktop-os-demo.gif) |
| [<img src="assets/demos/pixel-journey-mv.gif" width="260" alt="像素旅程">](assets/demos/pixel-journey-mv.mp4) | **4. 像素旅程**<br>复古 RPG 横版像素世界（`320×180` 关平滑 4 倍整数放大），在多平面视差街道与站台里演出追车、挥手与转身。**适合**旅途叙事、冒险故事与需要看清空间移动的歌曲。 | 原生 Canvas 2D<br>`1280×720` | [`pixel-journey-mv`](skills/pixel-journey-mv/SKILL.md)<br>[模板 MP4](assets/demos/pixel-journey-mv.mp4) · [成品 MP4](assets/examples/05_xiaozhen_guniang__pixel-journey-mv.mp4) · [JS](projects/05_xiaozhen_guniang__pixel-journey-mv/src/art.js) |
| [<img src="assets/demos/paper-type-mv.gif" width="260" alt="纸字拼贴">](assets/demos/paper-type-mv.mp4) | **5. 纸字拼贴**<br>让踩拍的关键词成为画面最大视觉主体，撕纸大字、旧车票、信纸与会动的相框照片接力切镜。**适合**抓耳副歌、杂志剪贴风与旅行手账歌词视频。 | 原生 Canvas 2D<br>`1280×720` | [`paper-type-mv`](skills/paper-type-mv/SKILL.md)<br>[模板 MP4](assets/demos/paper-type-mv.mp4) · [成品 MP4](assets/examples/05_xiaozhen_guniang__paper-type-mv.mp4) · [JS](projects/05_xiaozhen_guniang__paper-type-mv/src/art.js) |
| [<img src="assets/demos/ink-scroll-mv.gif" width="260" alt="水墨长卷">](assets/demos/ink-scroll-mv.mp4) | **6. 水墨长卷**<br>以浓淡远山、近岸松影、行舟与朱红印章展开可移动宣纸长卷，在大片留白中排布竖行题款。**适合**国风、江南、民谣与故乡远行题材。 | 原生 Canvas 2D<br>`1280×720` | [`ink-scroll-mv`](skills/ink-scroll-mv/SKILL.md)<br>[模板 MP4](assets/demos/ink-scroll-mv.mp4) · [成品 MP4](assets/examples/05_xiaozhen_guniang__ink-scroll-mv.mp4) · [JS](projects/05_xiaozhen_guniang__ink-scroll-mv/src/art.js) |
| [<img src="assets/demos/single-line-mv.gif" width="260" alt="一笔成画">](assets/demos/single-line-mv.mp4) | **7. 一笔成画**<br>一根不抬笔的墨线沿 SVG 弧长连续生长，从屋檐连到站钟再勾出人物轮廓，靠线条变形讲完故事。**适合**旋律舒缓、克制留白、适合慢揭晓的极简抒情曲。 | Canvas 2D + SVG 弧长路径<br>`1280×720` | [`single-line-mv`](skills/single-line-mv/SKILL.md)<br>[模板 MP4](assets/demos/single-line-mv.mp4) · [成品 MP4](assets/examples/05_xiaozhen_guniang__single-line-mv.mp4) · [JS](projects/05_xiaozhen_guniang__single-line-mv/src/art.js) |

<details>
<summary>展开另一组《小镇姑娘》分镜：横向比较水彩、绘本与桌面，纵向看三个时刻</summary>

| 时间 | 手绘水彩 | 剪纸绘本 | 像素桌面 |
| :---: | :---: | :---: | :---: |
| **0:07** | [![星空下，两人托着一只纸船](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg) | [![两人之间出现一封信](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg) | [![相册窗口里的像素夜空](assets/demos/xiaozhen/desktop-os-mv-07.jpg)](assets/demos/xiaozhen/desktop-os-mv-07.jpg) |
| **0:15** | [![带星形封印的信封悬在两人头顶](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg) | [![盖了红章的信件把两人隔开](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg) | [![邮件窗口打开录取通知书](assets/demos/xiaozhen/desktop-os-mv-15.jpg)](assets/demos/xiaozhen/desktop-os-mv-15.jpg) |
| **0:23** | [![纸船离开，角色头顶落雨](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg) | [![女孩站在车旁，男孩伸出手](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg) | [![光标把文件拖向文件夹](assets/demos/xiaozhen/desktop-os-mv-23.jpg)](assets/demos/xiaozhen/desktop-os-mv-23.jpg) |

</details>

---

## 不同风格怎么选（核心区分）

几组看起来材质相近的画风，其实导演重心完全不同：

- **剪纸绘本 vs 纸字拼贴**：`storybook-chibi-mv` 靠**人物微表情与肢体表演**讲故事；`paper-type-mv` 靠**巨型纸片大字、票根与动态相框排版**抢视觉记忆点。
- **像素桌面 vs 像素旅程**：`desktop-os-mv` 把舞台放在**电脑软件界面内部**（终端、邮件、小组件、光标）；`pixel-journey-mv` 把镜头放进**像素人物生活的外部世界**（码头、街道、列车、卷轴视差）。
- **手绘水彩 vs 水墨长卷**：`clawd-watercolor-mv` 色彩浓郁、角色表现力极强（31 种情绪），适合高起伏流行与治愈曲；`ink-scroll-mv` 讲究墨分五色、大面积留白与竖排题款，专攻国风诗意。
- **一笔成画**：`single-line-mv` 彻底减法，用同一笔尖串起所有意象转换，适合安静、克制的慢歌。

更多参考片拆解、提示词写法与技术对比见 [`docs/style-guide.zh.md`](docs/style-guide.zh.md)。

---

## 底层是用什么做的？（JavaScript / Node.js / Canvas / Remotion？）

**一句话结论**：当前全部 7 种画风都基于 **JavaScript + 浏览器画布（原生 Canvas 2D 或 `p5.js` WebGL + `p5.brush`）+ Node.js + 无头 Chrome + FFmpeg** 实现。**全部 7 套均不使用 Remotion、Three.js，也不依赖任何生图或视频生成模型。**

### 每一层技术分别负责什么

| 层级 | 使用技术 | 在本仓库里的职责 |
| --- | --- | --- |
| **动画与时序逻辑** | **JavaScript**（浏览器脚本） | 将每一帧写成时间 `t = 帧号 / 帧率` 的纯函数，确定性计算角色姿势、运镜、光照与歌词进度，帧间零隐藏状态。 |
| **画面绘制** | **原生 HTML5 Canvas 2D**（6 套）或 **`p5.js` WebGL + `p5.brush`**（手绘水彩） | 负责把第 `t` 秒的画面画成像素。其中 `single-line-mv` 结合浏览器 SVG `getTotalLength()` / `getPointAtLength()` 按真实弧长驱动笔尖；`pixel-journey-mv` 关闭平滑（`imageSmoothingEnabled = false`）实现 4 倍锐利像素放大。 |
| **逐帧截图调度** | **Node.js 22+ & 无头 Chrome / Chromium（CDP）** | `scripts/render.mjs` 用 Node.js 原生 WebSocket 直连 Chrome DevTools Protocol（无需 Puppeteer/Playwright），多 Worker 并行步进时间 `t` 并截帧。 |
| **音频分析与质检** | **Python 3（`numpy` + `pillow`）** | `scripts/analyze_media.py` 分析音频能量、BPM 与情绪曲线生成 `analysis/mood_timeline.json`；`Pillow` 拼接视觉自检接触表。 |
| **视频编码封装** | **FFmpeg** | 将帧序列与原始音轨合成 `out/final.mp4`，或导出调色板优化的 GIF 预览。 |

> **为什么目前没用 Remotion 或 Three.js？** Remotion 擅长 React/DOM 组件化编排、批量换文案的讲解/宣传片（`useCurrentFrame` + `<Sequence>`），Three.js 擅长真 3D 镜头穿越与光照；而现有 7 套画风聚焦轻量自绘 2D/手绘画面，无需打包构建（其中 **6 套零 npm 依赖**）。后续路线图已规划独立的 `remotion-explainer-mv` 与 `threejs-cgs-reel` 技能，详细对比见 [`docs/style-guide.zh.md`](docs/style-guide.zh.md)。

### 7 套画风的代码入口与依赖一览

| 画风分组 | 修改画面与时间的文件 | 画布与渲染入口 | 额外 npm 依赖 |
| --- | --- | --- | --- |
| **手绘水彩**（`clawd-watercolor-mv`） | `src/scenes/act*.js`、`src/shared_world.js`、`src/lyrics.js` | `p5.js` WebGL + `p5.brush` + Canvas 2D · `1920×1080` · `renderAt(t)` | `p5`、`p5.brush`（`new_project.sh` 自动安装） |
| **剪纸绘本**、**像素桌面** | `src/scenes/act*.js`、`src/shared_world.js`、`src/lyrics.js` | 原生 Canvas 2D · `1280×720` · `renderFrame(t)` | 无（零依赖） |
| **像素旅程**、**纸字拼贴**、**水墨长卷**、**一笔成画** | `src/score.js`（时长、歌词、参数）与 `src/art.js`（场景与镜头） | 原生 Canvas 2D · `1280×720` · `renderFrame(t)` | 无（零依赖） |

由于每一帧都由 `t = 帧号 / 帧率` 直接算出（例如 24 fps 下第 120 帧就是第 5.0 秒），局部改节奏非常直接。以像素桌面 [`act2.js`](skills/desktop-os-mv/assets/template/src/scenes/act2.js#L45-L48) 为例，四行代码控制写信、入封、合口与盖章——想让入封变慢，拉长 `insP` 并顺延后两行即可：

```js
const writeP = seg(t, 4.42, 5.04); // 逐行写信
const insP   = seg(t, 4.96, 5.40); // 信纸滑入信封
const flapP  = seg(t, 5.40, 5.62); // 封口折合
const sealP  = seg(t, 5.62, 5.82); // 盖上红色火漆印
```

---

## 如何使用

### 1. 准备环境

在仓库根目录运行。需要 **Bash**、**Node.js 22+**、**Chrome 或 Chromium**、**FFmpeg** 和 **Python 3**，安装音频分析与拼图所需的两个 Python 包：

```bash
python3 -m pip install numpy pillow
```

### 2. 一键注册全部 7 个 Skill 到 Agent

下面命令默认安装到 Codex / 通用 Agent Skills 目录（`~/.agents/skills`），已存在的同名项会自动跳过；Claude Code 用户将第一行改为 `dest="$HOME/.claude/skills"`：

```bash
dest="$HOME/.agents/skills"   # Claude Code 改为 dest="$HOME/.claude/skills"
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

### 3. 直接发一句话给 Agent（无需手动准备歌词）

点明 `$Skill名` + **歌曲链接、歌名或本地音频文件**即可，**不需要手动提供歌词文件**（Agent 会在制作时自行核对歌词与时间）：

- **手绘水彩**：
  > 用 `$clawd-watercolor-mv` 为 `[歌曲链接 或 ./song.mp3]` 做一支 20 秒手绘水彩 MV：雨夜车站安静开场，副歌踩鼓点弹出歌词核心词，尾声在暖星夜空里收尾。
- **剪纸绘本**：
  > 用 `$storybook-chibi-mv` 为 `[歌曲链接 或 ./song.mp3]` 做一支剪纸绘本 MV，两位主角穿秋装大衣隔街相望，最后一段副歌让孔明灯升空。
- **像素旅程**：
  > 用 `$pixel-journey-mv` 为 `[歌曲链接 或 ./song.mp3]` 做一支黄昏码头追信的像素 MV，同一句副歌重复时切换不同景别。
- **一笔成画**：
  > 用 `$single-line-mv` 为 `[歌曲链接 或 ./song.mp3]` 画一支一笔画 MV，用一根墨线串起杯口、山脊和睡猫，最后一秒停住只留一句短题。

> **关于原曲音频**：出最终成片时请提供你有权使用的本地原始音频。只有歌名或链接无法读取时，Agent 会先做分镜或静音预演，不会私自用合成音乐冒充原曲。

### 4. 先跑一个 12 秒静音示例验机

任选一个 Skill 目录和新的空输出目录：

```bash
S=skills/pixel-journey-mv
P=./pixel-demo
bash "$S/scripts/new_project.sh" "$P"
node "$S/scripts/render.mjs" --project "$P" --duration 12 --video --fps 24 --workers 2
```

- 打开 `pixel-demo/out/final.mp4` 查看 288 帧（`1280×720`）成片，或用浏览器打开 `pixel-demo/studio.html` 拖动时间轴实时预览。
- 正式合入原音可追加 `--audio ./song.mp3`；将 `--video` 改为 `--gif` 可输出动图预览。
- 导出前可用内置质检命令抽查手机观感与无装饰动作：

```bash
node "$S/scripts/render.mjs" --project "$P" --duration 12 --auto-shots --mobile-360
node "$S/scripts/render.mjs" --project "$P" --duration 12 --strip=3.5:4.1 --no-decor
```

更多字幕防重叠质检见 [`lyric-sync-qa.md`](skills/desktop-os-mv/references/lyric-sync-qa.md)，30 秒以上长片分幕协作见 [`multi-agent-workflow.md`](skills/storybook-chibi-mv/references/multi-agent-workflow.md)。

---

## 路线图

以下三种画风仍在规划中：

- `remotion-explainer-mv` —— 基于 React / Remotion 的动态排版与解说视频
- `threejs-cgs-reel` —— 基于 Three.js / WebGL 着色器的程序化 3D 视觉短片
- `paper-cut-drama` —— 多层视差剪纸剧场风格动画

## 推荐参考的开源项目

以下均为**独立的社区开源项目**（非本仓库作品或贡献），在代码驱动动画、带配音解说视频与技能导航等方向各有亮点，非常值得延伸参考：

| 分类 | 开源项目 | 特点与技术路线 |
| --- | --- | --- |
| **手绘代码 MV 标杆案例** | [`JohnHeibel/PDoomVideo`](https://github.com/JohnHeibel/PDoomVideo) | 爆火全网的 Claude 代码手绘 MV *《I'm Upping My P(doom)》* 完整源码：纯时间函数 `p5.js` + `p5.brush`、无头 Chrome 逐帧渲染、FFmpeg 合成，以及面向 Agent 的 `STORYBOARD.md` / `ANIMATION_GUIDE.md` 范本。 |
| **多画风单文件 Canvas 技能** | [`cth9191/animate`](https://github.com/cth9191/animate) | 面向编程 Agent 的单文件 HTML `<canvas>` 动画技能（Playwright + FFmpeg），内置三段交互确认（故事 → 视觉 → 分镜）、7 种预设风格（剪纸、排线、Riso 孔版、素描本、数学科普、像素、等距线稿）、参考图提炼自定义风格包，支持 `faster-whisper` 逐词配音对齐。 |
| **配音火柴人与知识解说导演** | [`doorlessai/stickman-video-director`](https://github.com/doorlessai/stickman-video-director) | MIT 协议的短视频导演技能，可将文案或笔记本地生成带配音、字幕与音效混音的 `16:9` / `9:16` 1080p 成片；内置 20+ 风格（火柴人、逐笔白板、复古 CRT、像素剧场、漫画分镜等）、本地音效库与 20 秒预览确认门禁。 |
| **视频技能生态导航** | [`zhuyansen/awesome-claude-video-skills`](https://github.com/zhuyansen/awesome-claude-video-skills#type-story) | 社区整理的编程 Agent 视频技能合集，按故事动画、知识解说、动效图形、宣传片、剪辑、MV 等维度分类索引，并附安全性标注。 |

---

## 致谢与许可协议

工作流设计参考了 [`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase)（MIT）与 [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills)（MIT），第三方依赖说明见 [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)。

本项目采用 **[MIT License](LICENSE)** 许可协议 —— Copyright (c) 2026 **大耳朵土匪**。

MIT 许可覆盖本仓库的原创代码。示例中的歌曲、录音与第三方素材需单独确认使用权限。
