# 一副耳机的距离

[带声成片](out/final.mp4) · [分镜](STORYBOARD.md) · [抽帧](qa/final.jpg) · [静音预演](studio.html)

琥珀色笔尖沿着月白色的耳机线出发。耳机线延展成车站、车窗、蒸汽、城市、星光和花朵，最后抵达另一个人的耳边。十句歌词按仓库已核对的词组时码高亮，未唱完的音节保留原声。

画布为 1280 × 720，24 fps。修改 [art.js](src/art.js) 中的 append 指令与 camera 数据即可调整轮廓和运镜。每行指令记录这一笔结束时的实际 SVG 累计弧长。首帧已经绘出部分侧脸，末尾停笔约半秒。字幕和时长在 [score.js](src/score.js)。

在此目录执行 `bash qa.sh` 复核分镜、换句和收尾衔接。安装 Playwright 与本机 Chrome 后可用 `python verify_stroke.py` 复核弧长。进入上级目录执行 `bash render24.sh single-line-mv` 重新渲染，依赖仓库技能脚本、Node.js 22+、Chrome 与 FFmpeg。

[路径检查](qa/stroke.json)覆盖全部 746 帧与 36 个时间锚点，整条路径只含一个起笔指令。[成片检查](qa/final.json)包含全片解码结果与原声七段波形相关系数。
