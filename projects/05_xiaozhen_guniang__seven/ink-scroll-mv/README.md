# 灯过石桥

《小镇姑娘》水墨长卷独立工程。打开 [成片](out/final.mp4) 听原声，或打开 [studio.html](studio.html) 静音拖动查看动画。首尾用丹顶鹤呼应，乌篷船、雨窗和石桥是回忆里的三个视角。全片 31.084 秒，1280×720，24 帧每秒。

- [分镜表](STORYBOARD.md) 记录 11 个镜头和音乐切点。
- [src/art.js](src/art.js) 绘制全部画面。山脊和松针按种子生成，每层单独缓存，雾、车、鸟、船与水纹分别推进。
- [src/score.js](src/score.js) 使用同一仓库已核过的逐词时间，未新增歌词。标题与末尾印章只占无词段。
- [qa/film.jpg](qa/film.jpg) 从导出文件复查关键画面，[qa/oar.jpg](qa/oar.jpg) 记录船桨入水。

在此目录使用 Node 22+、Chrome、Python 3、FFmpeg 运行下列命令。需保留仓库的技能与音频相对路径。

```sh
bash qa/run.sh
(cd .. && bash render24.sh ink-scroll-mv)
python3 qa/check.py
```
