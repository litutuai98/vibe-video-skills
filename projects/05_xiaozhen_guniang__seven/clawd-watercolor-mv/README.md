# 借你一阵风 · 小镇姑娘

[观看成片](out/final.mp4) ｜ [分镜表](STORYBOARD.md) ｜ [镜头总览](contact_sheet.jpg)

薄荷色的 Clawd 手里有一只会把时间倒回去的风车。她和陶土色的 Clawd 隔着玻璃挥手，下一次举手时，男孩只接到一片落叶。

- 在项目目录运行 `bash render.sh`，用本地原声生成 1920×1080、24 fps 的 MP4。工作区内保留本机 p5 2.4.0 和 p5.brush 2.2.3 依赖。外移项目时请保留原录音的目录关系。
- [本地 Studio](studio.html) 提供静音逐帧预览。改动场景可编辑 [四幕脚本](src/scenes)，颜色、叶轮、双主角及景物在 [shared_world.js](src/shared_world.js)。
- 采用技能模板和同仓库《翠花》工程的水彩蒙版缓存、角色绘制与渲染器。启动时 p5.brush 生成水彩墨斑，每帧重新绘制人物、纸面、风车、环境光和笔触。动效 24 fps，手绘轮廓 12 fps。
- [字幕](src/lyrics.js) 基于 [同曲时间表](../../05_xiaozhen_shared/cues.json)，原录音连同未唱完的尾音全部保留。
- `bash qa.sh` 生成开场、剪影、无角色、字幕框、去装饰、音画指标等检查材料。`python3 verify.py` 解码所有画面并按四段与原声交叉比对。需要 Node 22+、Chrome、FFmpeg、Python 3、NumPy。
