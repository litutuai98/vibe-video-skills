---
name: single-line-mv
description: 让同一根线沿弧长连续生长，串起物件和意象，制作极简线描 MV。适用于一笔画、不抬笔的线条动画、连续轮廓转场和极简抒情短片。若要逐步讲解图表或推导，按信息结构另行设计。
---

# 一笔成画 · Single Line

按用户需求给提示词、分镜或可编辑的代码动画。只要求策划时直接交付策划。制作时使用本目录下的独立 Canvas 2D 模板，示例是原创 12 秒静音小样。新作品要重做叙事和场景，不能把示例拉伸成整首歌。

> $single-line-mv 用一根墨线串起杯口、山脊和睡猫，笔尖沿线走，最后一秒停住，只留一句短题。

## 让同一个笔尖完成故事

- 先列出各物件的入笔点、辨认点和离笔点。上一物件的出线方向决定下一物件的起笔位置。例如杯中热气接山脊，山脊接猫尾。画完整轮廓后再分配时间。
- 用一个 SVG 路径字符串，首个 M 后用 L、Q、C 延续。中途不能用新的 M 偷移笔尖。浏览器测量 `getTotalLength()`，同一个累计长度驱动 Canvas 虚线可见区和 `getPointAtLength()` 的笔尖。不要按控制点数量等分时间。
- 替换 `d` 后按关键物件完成时的累计长度排拍。需要停顿时让相邻时间点的累计长度相同，区间按单调曲线插值。笔速在转折处减缓，长空线可快走。完整路径超出一屏时让镜头跟随，旧线可退出画面，笔尖仍须连续。
- 修改 `score.js` 的 `accent / caption` 和片尾显字区间。抽看连接点前后数帧，笔尖不能离开线头、闪回或跨越空白，闭合区域不能突然填黑。检查第一秒有可跟随的运动、最后一笔落稳、留出的时间足够读字。

## 从素材到交付

1. 先确认使用范围、画幅和目标段落。优先用用户提供的音频与时间轴。只有题目或缺少音源时可先做静音预演，标注假定时长。参考片只用于分析特征，重新设计镜头与素材。
2. 从技能根目录初始化一个新的空工程。已有工程直接续改。需要 Node 22+、Chrome/Chromium、FFmpeg，分析与拼图另用 Python 3、NumPy、Pillow。模板没有 npm 依赖。

```bash
P=./single-line-mv-demo
bash scripts/new_project.sh "$P"
# 有本地音轨时运行。缺少 LRC 时去掉 --lyrics 和对应路径
python3 scripts/analyze_media.py --audio ./song.wav --lyrics ./song.lrc --out "$P/analysis"
```

3. 用 `analysis/mood_timeline.json` 辅助分段，复听并核准切点。纯文本分配的秒数只供预演。在工程的 `STORYBOARD.md` 写三张短表。开头 0–3 秒写首帧、动作和悬念。关键段写时间、歌词或事件、铺垫、触发、反应及转场。全片写音乐强弱、主体、景别与相似段的变化。把相隔较远的同句放在一起比较。
4. 编辑工程内的 [score.js](assets/template/src/score.js) 和 [art.js](assets/template/src/art.js)。`PROJECT.duration` 与命令行秒数要一致。每个镜头注册 `[起点秒, draw(ctx,t,局部秒,镜头时长), 元数据]`，首镜从 0 起。让 `renderFrame(t)` 独立于播放顺序。若改为竖屏，重排画布、取景和文字，默认画幅 1280×720，单改导出宽高无效。
5. 可选字幕写入 `PROJECT.cues`，例如 `[[1,3,[[1,"天色"],[2,"渐亮"]]]]`，单位为绝对秒。有整句时间时只写一个词组。分析结果需手动编排进 score，渲染命令不会自动生成分镜或对词。场内字出现时用 `SubtitleBus.push({kind:'title',x,y,w,h})` 占位，系统会隐藏同帧底部字。切换字幕时先检查是否漏掉必读内容。

## 验收与渲染

直接打开工程的 `studio.html` 可静音播放、拖动预览。以下命令示范 12 秒，长片同步更新 D 和抽查区间。

```bash
D=12
node scripts/render.mjs --project "$P" --duration "$D" --auto-shots --mobile-360
node scripts/render.mjs --project "$P" --duration "$D" --strip=3.5:4.1 --no-decor
node scripts/render.mjs --project "$P" --duration "$D" --contact --sub-boxes
node scripts/render.mjs --project "$P" --duration "$D" --video --fps 24 --workers 2
```

检查开头、中段、结尾和转场前后帧，修完再渲染。正式合成时在最后一行加 `--audio ./song.wav`，使用已对齐起点的本地文件。核对 `out/final.mp4` 时长、音轨、最后一帧及读字时间，连同可编辑工程交付。无音频的输出明示为静音预览。
