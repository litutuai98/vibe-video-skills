---
name: paper-type-mv
description: 用撕纸大字、票根与会动的照片制作回忆拼贴和关键词歌词 MV。适用于杂志剪贴、旅行手账、纸片歌词、照片换页和关键词排版。以完整贴纸人物表演为主时优先用 storybook-chibi-mv。
---

# 纸字拼贴 · Paper Type

按用户需求给提示词、分镜或可编辑的代码动画。只要求策划时直接交付策划。制作时使用本目录下的独立 Canvas 2D 模板，示例是原创 12 秒静音小样。新作品要重做叙事和场景，不能把示例拉伸成整首歌。

> $paper-type-mv 把三次搬家做成纸字 MV，每页只留两个大字，上一页的车窗变成下一页亮灯的窗。

## 让字承担叙事

- 为片段提炼 2–4 字的视觉重音，配一张能推进情节的活动照片和一枚短日期签。若要求歌词原文，分句排版，不能擅自改字。每页只给一个最大字号。纸字占用读点时，`SubtitleBus.push` 会让底部字幕让位，不能同时放一整句副本。
- `score.js` 的 `cards` 每行是起点、终点、纸字、索引签、画面键。首行从 0 开始，下一行起点等于上一行终点，最后终点和总时长一致。示例键为 `sun / rail / home`，新增时在 `photograph` 里画新场景。同步替换标签和日期。
- 让画内动作接力。举例，船帆向右离画，车票从右盖住海面，下一页同一斜线变成车窗反射。让纸边噪声只取决于纸片编号，位置、角度和阴影随落纸动作统一变化。相框内部单独裁切，避免运动越过纸边。
- 逐字入场留足完整阅读时间。检查落纸后、翻页前与中途遮挡帧。放大看偏旁、字距、材料接缝，缩小看大字与图是否有主次。超长文案分到下一页或改用整句字幕，避免压扁字形。

## 从素材到交付

1. 先确认使用范围、画幅和目标段落。优先用用户提供的音频与时间轴。只有题目或缺少音源时可先做静音预演，标注假定时长。参考片只用于分析特征，重新设计镜头与素材。
2. 从技能根目录初始化一个新的空工程。已有工程直接续改。需要 Node 22+、Chrome/Chromium、FFmpeg，分析与拼图另用 Python 3、NumPy、Pillow。模板没有 npm 依赖。

```bash
P=./paper-type-mv-demo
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
