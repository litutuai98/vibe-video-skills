---
name: pixel-journey-mv
description: 制作复古像素场景、横向卷轴与逐词字幕 MV，适合旅途和冒险。适用于复古游戏感的场景叙事、像素旅途、RPG 环境和人物追逐。界面窗口内的像素助手优先用 desktop-os-mv。
---

# 像素旅程 · Pixel Journey

按用户需求给提示词、分镜或可编辑的代码动画。只要求策划时直接交付策划。制作时使用本目录下的独立 Canvas 2D 模板，示例是原创 12 秒静音小样。新作品要重做叙事和场景，不能把示例拉伸成整首歌。

> $pixel-journey-mv 用黄昏码头的追信故事做像素 MV，给同一句话安排两种景别，按我提供的词时码高亮。

## 设计像素世界

- 写清前、中、远三层共用的地平线和接触面，给人物一件轮廓上可认出的随身物。固定色表，区分暗部、受光面和信号色。先画小网格，主体用整块像素。示例是 320×180 放大 4 倍，关闭平滑，移动和取景都对齐整数。细字幕在放大后的独立层排。
- 每句对应一个事件。第一次出现时交代目标，第二次换成阻碍的近景，第三次让另一人回应。记录物件从哪只手到哪只手，视线、方向和入镜位置保持连续。跑步用不同的脚相位、重心和落点，背景平移无法代替走路。
- 示例的 `harbor`、`pier`、`traveler`、`draw` 分别负责远景、地面、角色和调度。替换地标、人物、目的物及行动曲线。深度按近快远慢处理，追拍前先检查裁切范围。CRT 扫描线只在明确需要时加到像素层，字幕保持干净。
- 验收时看近景起止、转身和交接帧。确认脚不漂、信件不跳、字幕提前量合适、重复段落在无字幕时也分得出来。循环需求要比对首尾状态与速度，默认示例有结局。

## 从素材到交付

1. 先确认使用范围、画幅和目标段落。优先用用户提供的音频与时间轴。只有题目或缺少音源时可先做静音预演，标注假定时长。参考片只用于分析特征，重新设计镜头与素材。
2. 从技能根目录初始化一个新的空工程。已有工程直接续改。需要 Node 22+、Chrome/Chromium、FFmpeg，分析与拼图另用 Python 3、NumPy、Pillow。模板没有 npm 依赖。

```bash
P=./pixel-journey-mv-demo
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
