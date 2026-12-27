# 最近打开 · 小镇姑娘

[看成片](out/final.mp4) · [成片抽帧](qa/delivery.jpg) · [分镜](STORYBOARD.md) · [末镜字幕复核](qa/final-boxes.jpg)

1280×720，24 fps，746 帧，H.264 + AAC。完整片段取自仓库 assets/audio/05_xiaozhen_guniang.mp3，唱词和时码使用 05_xiaozhen_shared/cues.json。引声和尾音保留，不增写词句。

在本工程运行 bash render.sh 重新输出，bash qa.sh 生成审片图和指标，python3 verify.py 对成片连续解码、检查空帧并对比原声音频。依赖技能目录、Chrome、Node 22+、FFmpeg、Python、Pillow 和 NumPy。studio.html 静态显示 3.8s，可通过 renderFrame(秒数) 定位静音画面。

成片全程解码通过，首中末三段音频相关度均超过 0.998。目视核查用抽帧和动作条带。诊断图为制作过程记录，末镜缩放修正以 qa/final-boxes.jpg、qa/end.jpg 和实际成片 qa/delivery.jpg 为准。相似度最高的 3s 与 12.5s 同属旧录像，在站台送行与远景机车之间有意保留相同天色和播放器。
