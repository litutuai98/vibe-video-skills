# 小镇姑娘 · 四版审片

> GitHub 上的 4 支示例和四屏对照均为静音版。下方音轨校验数据来自本地带声版本。

用浏览器打开 [index.html](index.html)，点击下方的镜头名称定位到同一时刻，按 0–4 切换版本。页面直接读取本地 MP4，移动时请保留项目与 assets 的相对路径。只需分享对照时，可单独使用 [四屏 MP4](../../assets/examples/05_xiaozhen_guniang__four-styles.mp4)。

| 按键 | 位置 | 成片 | 分镜与工程 |
| --- | --- | --- | --- |
| 1 | 左上 | [一笔成画](../../assets/examples/05_xiaozhen_guniang__single-line-mv.mp4) | [一根线的距离](../05_xiaozhen_guniang__single-line-mv/STORYBOARD.md) |
| 2 | 右上 | [水墨长卷](../../assets/examples/05_xiaozhen_guniang__ink-scroll-mv.mp4) | [窗里窗外](../05_xiaozhen_guniang__ink-scroll-mv/STORYBOARD.md) |
| 3 | 左下 | [纸字拼贴](../../assets/examples/05_xiaozhen_guniang__paper-type-mv.mp4) | [邮戳里的两座城](../05_xiaozhen_guniang__paper-type-mv/STORYBOARD.md) |
| 4 | 右下 | [像素旅程](../../assets/examples/05_xiaozhen_guniang__pixel-journey-mv.mp4) | [两座城，一颗星](../05_xiaozhen_guniang__pixel-journey-mv/STORYBOARD.md) |

四版均使用[本地原声](../../assets/audio/05_xiaozhen_guniang.mp3)的全部 31.084 秒。只对齐十句完整唱词，开头的引声与结尾尚未唱完的音节保留原声。成片已有画内歌词，[SRT](05_xiaozhen_guniang.srt) 和 [LRC](verified.lrc) 供单独剪辑使用。[词组时间轴](cues.json) 为编排依据，修改后需同步到各版的 src/score.js。

## 编辑与复核

各工程的 studio.html 可以静音拖动预演，src/art.js 控制绘画与镜头。修改后在仓库根目录运行以下命令，替换第一行的技能名即可重渲染对应版本。输出在该工程的 out 目录，原交付文件保留。这里分开渲染和封装，以保留最后的音频包。

```sh
S=single-line-mv
P="projects/05_xiaozhen_guniang__${S}"
node "skills/$S/scripts/render.mjs" --project "$P" --duration 31.08 --video --fps 24 --workers 2 --out "$P/out/picture.mp4"
ffmpeg -i "$P/out/picture.mp4" -i assets/audio/05_xiaozhen_guniang.mp3 -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart "$P/out/review.mp4"
```

[checks.json](checks.json) 记录五条视频的帧数、音视频时长以及按三等分与源文件对齐的音频相关系数。运行 `python3 projects/05_xiaozhen_shared/compare.py` 会重新检查 assets/examples 中的四部成片，覆盖四屏对照与校验结果。依赖 Node.js 22+、Chrome、FFmpeg、ffprobe、Python 3 和 NumPy。
