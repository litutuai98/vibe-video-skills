# 纸鹤留在她那儿
绘本贴纸版 · 《小镇姑娘》 · 1280 × 720 · 24 fps · 746 帧

[带声成片](out/final.mp4) · [浏览器本地预演](studio.html) · [镜头拼图](contact_sheet.png) · [分镜表](STORYBOARD.md) · [原声与画面检测](qa/checked.json)

在站台，男生把红纸折成纸鹤交给她。一年后，她把纸鹤放飞。它从满是灯光的城市飞回小镇，落在男生掌心。

片中原声取自仓库 assets/audio/05_xiaozhen_guniang.mp3。十句中文字幕依照同曲已核的词组时码切换。时间轴副本在 analysis/cues.json。源素材头尾的引声和不完整音节保留原声。

修改 src/scenes/act1.js 到 act4.js 调度镜头。src/shared_world.js 管理角色、纸鹤和远景，src/lyrics.js 管理词组高亮。使用该仓库的 storybook-chibi-mv 技能脚本，需本机 Node 22+、Chrome、Python、Pillow、NumPy 和 FFmpeg。依次运行下列命令可预览、检查、导出和核验。

```sh
bash render.sh preview
bash render.sh qa
bash render.sh video
python3 verify.py
```
