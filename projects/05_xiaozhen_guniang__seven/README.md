# 小镇姑娘 · 七种画风

> GitHub 提供[七版画面预览](review/overview.jpg)、分镜与完整动画工程。带声 MP4 仅保存在本地，审片页依赖本地导出文件。如需重新制作，请使用有权使用的音频，并按录音调整时间轴。

[打开审片页](index.html)　·　[观看七屏对照](compare.mp4)　·　[七支独立 MP4](exports/)　·　[查看代表帧](review/overview.jpg)

用本地浏览器打开 index.html。数字键 1–7 在同一时间点切换版本，0 查看七屏对照。播放器下方可跳到站台、车窗、星光和尾声等片段。单独观看或导入剪辑软件时，直接取用 exports 里的 MP4 即可。

| 按键 | 独立成片 | 片名 | 工程 | 画面 |
|---|---|---|---|---|
| 1 | [Clawd 水彩](exports/01-clawd-watercolor-mv.mp4) | 借你一阵风 | [分镜](clawd-watercolor-mv/STORYBOARD.md) | [抽帧](review/01-clawd-watercolor-mv-sheet.jpg) |
| 2 | [剪纸绘本](exports/02-storybook-chibi-mv.mp4) | 纸鹤留在她那儿 | [分镜](storybook-chibi-mv/STORYBOARD.md) | [抽帧](review/02-storybook-chibi-mv-sheet.jpg) |
| 3 | [像素桌面](exports/03-desktop-os-mv.mp4) | 最近打开 | [分镜](desktop-os-mv/STORYBOARD.md) | [抽帧](review/03-desktop-os-mv-sheet.jpg) |
| 4 | [像素旅程](exports/04-pixel-journey-mv.mp4) | 伞下还有一个位置 | [分镜](pixel-journey-mv/STORYBOARD.md) | [抽帧](review/04-pixel-journey-mv-sheet.jpg) |
| 5 | [纸字拼贴](exports/05-paper-type-mv.mp4) | 负片里的春天 | [分镜](paper-type-mv/STORYBOARD.md) | [抽帧](review/05-paper-type-mv-sheet.jpg) |
| 6 | [水墨长卷](exports/06-ink-scroll-mv.mp4) | 灯过石桥 | [分镜](ink-scroll-mv/STORYBOARD.md) | [抽帧](review/06-ink-scroll-mv-sheet.jpg) |
| 7 | [一笔成画](exports/07-single-line-mv.mp4) | 一副耳机的距离 | [分镜](single-line-mv/STORYBOARD.md) | [抽帧](review/07-single-line-mv-sheet.jpg) |

使用[指定 MP3](../../assets/audio/05_xiaozhen_guniang.mp3) 全段，解码后约 31.084 秒。按同曲的[词组时间轴](../05_xiaozhen_shared/cues.json)编排画面，保留原始引声和最后未唱完的音节。[独立字幕](review/05_xiaozhen_guniang.srt)可供剪辑使用。七屏对照只播放一条原声音轨，各画面按相同时间并排。代表帧拼图选取各片不同时间的镜头。

## 修改与复核

各文件夹中的 src 是独立动画工程，studio.html 用于画面预演。维护时保留相对于本仓库 skills 与 assets 的路径。渲染需要 Node.js 22+、Chrome、FFmpeg、Python 3、NumPy 和 Pillow。水彩项目另含本地 p5.js 和 p5.brush。以下命令在本目录运行，按需选择需要重新渲染的一行。

```sh
bash clawd-watercolor-mv/render.sh
bash storybook-chibi-mv/render.sh video
bash desktop-os-mv/render.sh
bash render24.sh pixel-journey-mv
bash render24.sh paper-type-mv
bash render24.sh ink-scroll-mv
bash render24.sh single-line-mv
```

各版渲染到自己的 out/final.mp4。确认内容后运行 `python3 package_mv.py` 更新 exports、缩略图和[逐片检测报告](review/checks.json)，再运行 `python3 mosaic.py` 更新七屏对照和[对照检测报告](review/compare-check.json)。拼图标题使用 macOS 本机字体。检测会解码全片、检查画面尺寸与帧数、按七等分计算与原录音的波形相关系数，记录接近静止的最长时段和近乎纯色的帧。文件完整性可在 exports 目录运行 `shasum -a 256 -c SHA256.txt` 核对。
