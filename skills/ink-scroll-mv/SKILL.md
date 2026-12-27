---
name: ink-scroll-mv
description: 用分层山水、飞白、行舟和竖排题款制作国风水墨长卷动画 MV。适用于宣纸、山水、国风诗意、留白横卷和印章收尾。需要彩色角色表情表演时可选 clawd-watercolor-mv。
---

# 水墨长卷 · Ink Scroll

按用户需求给提示词、分镜或可编辑的代码动画。只要求策划时直接交付策划。制作时使用本目录下的独立 Canvas 2D 模板，示例是原创 12 秒静音小样。新作品要重做叙事和场景，不能把示例拉伸成整首歌。

> $ink-scroll-mv 用长卷讲一场渡江，前段只见雁阵，中段船桨入水，尾声靠岸后才出现落款。

## 组织一幅可移动的长卷

- 先规划留白，再定主墨。让远山较淡、近岸较重，主体借水面或天空的空处显形。一个朱色负责引导视线，避免满幅彩色渐变。题字列预留约一字半宽的净空。
- `ridge` 在世界坐标叠加浓淡山脊和皴线，`pine` 画近岸。改变山脊频率、种子与层距来换地点。每笔纹理固定在纸或山上。雾随风，舟随水，飞鸟独立振翅。横移时按景深分配速度，明确舟相对岸的位置。
- `score.js` 提供 `title / seal / sun`。示例题款四字，长句改分列并重排印章，按段落重设出现时间。主唱密集时让字幕独占下方净空，休止处再题款，避免抢读。用动作变化表现强拍，例如桨触水、雁阵过日、印章落下。
- 对照起中末三帧和桨入水的连续帧，确认近岸不穿船、题字无山峰干扰、岸与雾不同速、印章没出界。若是长歌，另起江湾或岸上反打，不要循环同一组山峰。

## 从素材到交付

1. 先确认使用范围、画幅和目标段落。优先用用户提供的音频与时间轴。只有题目或缺少音源时可先做静音预演，标注假定时长。参考片只用于分析特征，重新设计镜头与素材。
2. 从技能根目录初始化一个新的空工程。已有工程直接续改。需要 Node 22+、Chrome/Chromium、FFmpeg，分析与拼图另用 Python 3、NumPy、Pillow。模板没有 npm 依赖。

```bash
P=./ink-scroll-mv-demo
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
