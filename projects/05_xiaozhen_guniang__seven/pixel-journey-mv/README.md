# 小镇姑娘 · 伞下还有一个位置
[原声成片](out/final.mp4) · [镜头预览](qa/cuts.jpg) · [分镜](STORYBOARD.md) · [解码与原声比对](qa/validation.json)

浏览器打开 studio.html 可静音拖动。src/art.js 控制城镇、角色与运镜，src/score.js 包含本地原声的词组时码。src/timeline.js 负责字幕和帧调度。雨夜街道、站台、山桥、设计室、城市夜空均使用项目内手写像素图形。

从上一级目录运行 `bash render24.sh pixel-journey-mv` 重新导出，再回到本目录运行 `python3 validate.py` 复核原声、逐帧解码并生成镜头预览。
