# `assets/` 素材库与作品状态总览

本目录用于集中管理 `vibe-video-skills` 的音乐输入源、外部创作者参考视频与本仓库自制成品，做到**「他人制作」与「本仓库制作」物理隔离**，并按曲目追踪每首歌的制作进度。

## 目录结构与边界规则

| 目录 | 归属 | 存放内容 | 命名规范 | Git 策略 |
| --- | --- | --- | --- | --- |
| `assets/audio/` | 音频输入库 | 提取或收集的纯音乐音频（供本仓库 Skill 作为 `--audio` 输入，已裁去平台片尾音效） | `<序号>_<曲目slug>[__<来源版本>].mp3` | 音频文件默认 `.gitignore`（不随公开仓库分发版权音乐） |
| `assets/third_party_refs/` | **他人制作（外部参考）** | 其他创作者公开发布的参考原片，仅用于观察节奏、画风与横向对比，**绝不混入本仓库作品** | `<序号>_<曲目slug>__<作者>_<账号>.mp4` | 视频文件默认 `.gitignore`（不重新分发他人作品） |
| `assets/examples/` | **本仓库制作（原创示例）** | 使用本仓库 Skill 实际渲染出的 MV 成片、展示 GIF 或对比图 | `<序号>_<曲目slug>__<skill名>.mp4` / `.gif` | 本仓库原创视觉产出（大体积 MP4 建议按需决定是否入库或放 Release） |

---

## 一、曲目制作状态总表（对照视图）

> 同一首歌可以对应多支他人参考视频（如《把回忆拼好给你》有 02、03 两位作者版本），也可以用本仓库不同 Skill 分别渲染多支成品进行对比。

| 编号 | 歌曲 / 曲目 | 音频素材（`audio/`） | 净时长 | 他人参考视频（`third_party_refs/`） | 本仓库：`clawd-watercolor-mv` | 本仓库：`storybook-chibi-mv` | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `01` | 《潮汐》 | [`01_chaoxi.mp3`](audio/01_chaoxi.mp3) | `33.0s` | [`01_chaoxi__XML_RM_Seeker.mp4`](third_party_refs/01_chaoxi__XML_RM_Seeker.mp4)（XML-我是谁💦） | ⏳ 待制作 | ✅ [已制作](examples/01_chaoxi__storybook-chibi-mv.mp4) | 已提取纯净音频（裁去 3s 抖音片尾）；`storybook-chibi-mv` 成片 1280×720 / 30fps / 33.03s，详见第三节 |
| `02` | 《把回忆拼好给你》 | [`02_bahuiyi_pinhao_geini__shasibisai.mp3`](audio/02_bahuiyi_pinhao_geini__shasibisai.mp3) | `56.1s` | [`02_bahuiyi_pinhao_geini__shasibisai_Xu_0208.mp4`](third_party_refs/02_bahuiyi_pinhao_geini__shasibisai_Xu_0208.mp4)（杀死比赛） | ⏳ 待制作 | ⏳ 待制作 | 与 `03` 为同曲同段不同作者 MV 版本 |
| `03` | 《把回忆拼好给你》 | [`03_bahuiyi_pinhao_geini__chichi.mp3`](audio/03_bahuiyi_pinhao_geini__chichi.mp3) | `56.0s` | [`03_bahuiyi_pinhao_geini__chichi_58219282868.mp4`](third_party_refs/03_bahuiyi_pinhao_geini__chichi_58219282868.mp4)（迟迟） | ⏳ 待制作 | ⏳ 待制作 | 与 `02` 为同曲同段不同作者 MV 版本 |
| `04` | 《日不落》（蔡依林） | [`04_ribuluo.mp3`](audio/04_ribuluo.mp3) | `45.8s` | [`04_ribuluo__guiji_54277632051.mp4`](third_party_refs/04_ribuluo__guiji_54277632051.mp4)（轨迹） | ⏳ 待制作 | ⏳ 待制作 | 已提取纯净音频（裁去 3s 抖音片尾） |
| `05` | 《小镇姑娘》（陶喆） | [`05_xiaozhen_guniang.mp3`](audio/05_xiaozhen_guniang.mp3) | `31.1s` | [`05_xiaozhen_guniang__Je11y_Jelly_Tu0610.mp4`](third_party_refs/05_xiaozhen_guniang__Je11y_Jelly_Tu0610.mp4)（Je11y🍮） | ⏳ 待制作 | ⏳ 待制作 | 原作者即为上游 `painted-animation` 作者 |
| `06` | 《世界上的另一个我》（阿肆 & 郭采洁） | [`06_shijieshang_de_lingyige_wo.mp3`](audio/06_shijieshang_de_lingyige_wo.mp3) | `79.5s` | [`06_shijieshang_de_lingyige_wo__wenwochunfeng_90644321054.mp4`](third_party_refs/06_shijieshang_de_lingyige_wo__wenwochunfeng_90644321054.mp4)（问我春风） | ⏳ 待制作 | ⏳ 待制作 | 已提取纯净音频（裁去 3s 抖音片尾） |
| `07` | 《翠花》（我们的爱情就像一个急刹 - DJ铁柱） | [`07_cuihua.mp3`](audio/07_cuihua.mp3) | `59.9s` | [`07_cuihua__zhedamaoxuezhang_zjucat7.mp4`](third_party_refs/07_cuihua__zhedamaoxuezhang_zjucat7.mp4)（浙大猫学长） | ⏳ 待制作 | ⏳ 待制作 | 原片无额外平台片尾，完整提取音频 |
| `08` | 《稳稳地接住你》（十元钱钱） | [`08_wenwen_de_jiezhu_ni.mp3`](audio/08_wenwen_de_jiezhu_ni.mp3) | `90.9s` | [`08_wenwen_de_jiezhu_ni__babamao_53466883268.mp4`](third_party_refs/08_wenwen_de_jiezhu_ni__babamao_53466883268.mp4)（八八猫） | ⏳ 待制作 | ⏳ 待制作 | 已提取纯净音频（裁去 3s 抖音片尾）；原片为 Three.js 60fps |

---

## 二、第三方参考视频完整署名与出处台账

> 以下所有视频均属于**外部原作者作品**，并非由本仓库生成。公开可见不等于获准公开再发布；所有原片与提取音频均已配置 `.gitignore` 仅保存在本地用于学习、技术对照与音频分析。

### `01` — 《潮汐》
- **作品说明**：恐怖如斯 用Claude Opus 5.5生成的潮汐的视频，先设计分镜，用代码编写所有场景，再本地渲染生成（`#潮汐 #claude #opus`）
- **原作者**：`XML-我是谁💦`（抖音号：`RM_Seeker` / short_id：`2179523289`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7694337242181399922 （分享短链：https://v.douyin.com/ywqBhWfum0o/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/01_chaoxi__XML_RM_Seeker.mp4`（720p 30fps，含平台 3s 片尾共 `36.08s`，8.33 MB）
- **本地提取音频**：`assets/audio/01_chaoxi.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `33.03s`，794 KB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

### `02` — 《把回忆拼好给你》（杀死比赛版）
- **作品说明**：让AI为《把回忆拼好给你》画了一支 MV（非视频生成模型，代码手搓 MV 分镜、角色、画面）（`#Claude #歌曲mv #把回忆拼好给你`）
- **原作者**：`杀死比赛`（抖音号：`Xu_0208_` / short_id：`1567827542`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7696742499260618367 （分享短链：https://v.douyin.com/nHoDsh1VqDY/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/02_bahuiyi_pinhao_geini__shasibisai_Xu_0208.mp4`（720p 24fps，含平台 3s 片尾共 `59.08s`，10.36 MB）
- **本地提取音频**：`assets/audio/02_bahuiyi_pinhao_geini__shasibisai.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `56.08s`，1.35 MB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

### `03` — 《把回忆拼好给你》（迟迟版）
- **作品说明**：这两天用opus5.5生动画根本停不下来，太舒服啦（`#claude #mv #把回忆拼好给你 #ai`）
- **原作者**：`迟迟`（抖音号：`58219282868`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7696355215896825107 （分享短链：https://v.douyin.com/LgYiicBuHs0/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/03_bahuiyi_pinhao_geini__chichi_58219282868.mp4`（720p 24fps，含平台 3s 片尾共 `59.00s`，7.68 MB）
- **本地提取音频**：`assets/audio/03_bahuiyi_pinhao_geini__chichi.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `56.00s`，1.35 MB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

### `04` — 《日不落》
- **作品说明**：Claude MV｜《日不落》粉丝1w了！送给大家一支Claude做的MV！灵感来源 `@知洲z`（`#claude #日不落 #MV #蔡依林`）
- **原作者**：`轨迹`（抖音号：`54277632051`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7696098282904259850 （分享短链：https://v.douyin.com/WDDoVbb92AE/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/04_ribuluo__guiji_54277632051.mp4`（720p 30fps，含平台 3s 片尾共 `48.83s`，8.38 MB）
- **本地提取音频**：`assets/audio/04_ribuluo.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `45.83s`，1.10 MB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

### `05` — 《小镇姑娘》
- **作品说明**：Opus5.5真的神了，全程无外部视频生成库、无视频生成模型，代码直出；帖中附开源仓库 `https://github.com/tuzhechen2005/painted-animation`（`#claude #opus #小镇姑娘 #陶喆`）
- **原作者**：`Je11y🍮（秋招求上岸版`（抖音号：`Jelly_Tu0610` / short_id：`362787191`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7689626653324719289 （分享短链：https://v.douyin.com/uVSUSMobYtg/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/05_xiaozhen_guniang__Je11y_Jelly_Tu0610.mp4`（720p 24fps，含平台 3s 片尾共 `34.17s`，6.39 MB）
- **本地提取音频**：`assets/audio/05_xiaozhen_guniang.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `31.08s`，747 KB）
- **授权核对**：公开可见（关联代码仓库为 MIT，但视频与商业歌曲原声**未核实公开再发布授权**，仅限本地参考）

### `06` — 《世界上的另一个我》
- **作品说明**：opus5.5太牛了 非视频生成模型，代码手搓mv（`#claude #世界上另一个我 #ai #mv`）
- **原作者**：`问我春风`（抖音号：`90644321054`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7690973902796832249 （分享短链：https://v.douyin.com/Hc5nZ7TOiT8/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/06_shijieshang_de_lingyige_wo__wenwochunfeng_90644321054.mp4`（720p 24fps，含平台 3s 片尾共 `82.48s`，13.38 MB）
- **本地提取音频**：`assets/audio/06_shijieshang_de_lingyige_wo.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `79.46s`，1.91 MB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

### `07` — 《翠花》（我们的爱情就像一个急刹）
- **作品说明**：一句话做mv，内有提示词：`用 JohnHeibel/ClaudeAnimationBase 风格给《翠花》 做个mv`（`#vibemotion #sonnet5.5 #AI新星计划 #vibecoding大赏`）
- **原作者**：`浙大猫学长`（抖音号：`zjucat7` / short_id：`21666625364`）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7691561680832154926 （分享短链：https://v.douyin.com/FZrK0DcvMJ0/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/07_cuihua__zhedamaoxuezhang_zjucat7.mp4`（720p 24fps，`59.88s`，8.77 MB，无额外平台片尾）
- **本地提取音频**：`assets/audio/07_cuihua.mp3`（44.1 kHz Stereo 192 kbps，`59.88s`，1.37 MB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

### `08` — 《稳稳地接住你》
- **作品说明**：`[Opus 5.6] 稳稳地接住你！` 视频：Claude Opus 5.6，JavaScript + Three.js，画面制作未使用任何外部 Skill（`#Claude #Opus56 #vibemotion #当然可以好问题 #AI`）
- **视频原作者**：`八八猫`（抖音号：`53466883268`）
- **音频原作者**：`十元钱钱`（抖音号：`68835337323`，原帖标注歌曲版权归原作者所有）
- **发布平台**：抖音（Douyin）
- **原帖链接**：https://www.douyin.com/video/7722282499577105698 （分享短链：https://v.douyin.com/utXpFfdUOfI/ ）
- **实际获取渠道**：抖音公开分享页（`iesdouyin.com` 公开分享 MP4 链接）
- **本地参考视频**：`assets/third_party_refs/08_wenwen_de_jiezhu_ni__babamao_53466883268.mp4`（720p ~60fps，含平台 3s 片尾共 `93.90s`，45.0 MB）
- **本地提取音频**：`assets/audio/08_wenwen_de_jiezhu_ni.mp3`（44.1 kHz Stereo 192 kbps，已裁去 3s 抖音片尾，净长 `90.90s`，2.1 MB）
- **授权核对**：公开可见；**未核实公开再发布与商用授权**（仅限本地参考，不随仓库分发）

---

## 三、本仓库自制成品记录（`assets/examples/`）

> `clawd-watercolor-mv`、`storybook-chibi-mv` 或新 Skill 生成 MV 后，成片放入本目录，并同步更新上方「曲目制作状态总表」与本节详情（记录所用 Skill、命令参数、渲染耗时与效果说明）。

### 01 · 《潮汐》— `storybook-chibi-mv`（2026-01 制作）

- **Skill**：`storybook-chibi-mv`（零依赖 Canvas 2D 绘本贴纸 Q 版风）
- **音频**：`assets/audio/01_chaoxi.mp3`（原曲音轨，33.03s，未使用合成音乐；参考视频仅用于节奏/歌词时间点研究，未拼接任何参考画面）
- **成片规格**：1280×720 · 30fps · H.264 + AAC 192k 立体声 · 33.03s · 12.58 MB · 原声 `mean_volume −10.3 dB`
- **成片文件**：
  - [`01_chaoxi__storybook-chibi-mv.mp4`](examples/01_chaoxi__storybook-chibi-mv.mp4)
  - [`01_chaoxi__storybook-chibi-mv.gif`](examples/01_chaoxi__storybook-chibi-mv.gif)（640px / 10fps / 11.9 MB）
  - [`01_chaoxi__storybook-chibi-mv_cover.png`](examples/01_chaoxi__storybook-chibi-mv_cover.png)（无字幕封面帧）
  - [`01_chaoxi__storybook-chibi-mv_contact_sheet.png`](examples/01_chaoxi__storybook-chibi-mv_contact_sheet.png)（9 帧三幕接触表）
  - [`01_chaoxi__storybook-chibi-mv_character_sheet.png`](examples/01_chaoxi__storybook-chibi-mv_character_sheet.png)（角色设定表）
  - [`01_chaoxi__storybook-chibi-mv_STORYBOARD.md`](examples/01_chaoxi__storybook-chibi-mv_STORYBOARD.md)（完整导演分镜与因果镜头表）
- **工程目录**：`projects/01_chaoxi__storybook-chibi-mv/`（`studio.html` 场景源码、`STORYBOARD.md`、`analysis/`、`contact_sheet.png`、`contact_nosub.png`、`strip_*.png`、`out/final.mp4`、`out/preview.gif`、`tools/` 质检脚本）
- **核心设定**：海岬灯塔与潮汐湾；原创角色**小满**（奶油白夏裙、珊瑚红系带、米色草帽、栗色马尾）与**阿屿**（海蓝外套、蓝帽）；核心道具**漂流瓶**（木塞、信纸、红丝带）与**海螺**。故事线：黄昏浪潮 → 追逐旧脚印 → 落日倒影中的双人幻影 → 幻影被浪打碎、瓶被卷走 → 暖调回忆（海崖听螺、双人单车、掷瓶入海）→ 暮色中把秘密说进瓶中推入大海 → 蓝色海底沉瓶发光 → 夜湾远山与灯塔 → 两岸"遥不可及"的金色光丝断裂 → 退潮时抱瓶后退、"退守的爱情" → 漂流瓶升起四张回忆卡凝成心形星座 → 破晓狂奔寻觅、浅滩逆光重逢虚影、化作金萤升空，暖金收束。
- **歌词与时间点**：`analysis/mood_timeline.json`；逐句时间点经参考视频字幕 OCR 校对（2.00 / 3.75 / 6.00 / 8.00 / 10.00 / 11.75 / 14.00 / 16.50 / 18.50 / 20.50 / 24.25 / 26.50 / 28.75s），实测 BPM ≈ 117.5，16.5–19.5s 为低能量过渡、31.5–33.0s 渐弱。
- **关键技术/命令参数**：
  ```bash
  bash skills/storybook-chibi-mv/scripts/new_project.sh projects/01_chaoxi__storybook-chibi-mv
  python3 skills/storybook-chibi-mv/scripts/analyze_media.py \
    --audio assets/audio/01_chaoxi.mp3 --video assets/third_party_refs/01_chaoxi__XML_RM_Seeker.mp4 \
    --lyrics /tmp/chaoxi_lyrics.txt --out projects/01_chaoxi__storybook-chibi-mv/analysis
  node skills/storybook-chibi-mv/scripts/render.mjs --project projects/01_chaoxi__storybook-chibi-mv \
    --video --duration 33.03 --fps 30 --audio assets/audio/01_chaoxi.mp3 --out .../out/final.mp4
  ```
  全片 `poetry_washi` 统一双语字幕；高潮段 21.60–24.10s 使用 `drawClimaxPoetry`（"遥 不 可 及 / So far beyond reach"）；`drawMemoryFrame` 相纸边框用于 10.0–14.0s 回忆；`drawSplitSeam` 拼图分屏用于 20.5–21.5s。
- **渲染耗时**：全片 991 帧（30fps）约 3 分 40 秒（无头 Chrome CDP 逐帧 + FFmpeg 合成）。
- **自检与修复记录（5 角度）**：
  1. **正常播放/亮度弧线**（2fps 全片统计）：0.75 暖金开场 → 0.84 回忆 → 0.43 暮色/海底 → 0.33 夜湾 → 0.66 破晓；`lum 0.31–0.84`，`mean sat 0.29`，无灰泥段。
  2. **无字幕接触表**：`contact_nosub.png`；无字幕时各镜仍靠姿态/光色/道具可读（独立判读通过）。
  3. **接触表**：9 帧覆盖建立 (1.83s) / 奔跑 (5.50s) / 被浪打碎 (9.18s) / 回忆转当下 (12.85s) / 暮色白浪过渡 (16.52s) / 夜湾 (20.19s) / 距离拉远 (23.86s) / 星座回忆 (27.52s) / 破晓重逢 (31.20s)。
  4. **慢动作条**：`strip_wave.png`（2.0–3.0s 巨浪）、`strip_stop.png`（5.3–6.05s 急停）、`strip_throw.png`（13.1–14.0s 掷瓶弧线）、`strip_split.png`（21.3–22.1s 分屏→大远景）、`strip_reunion.png`（31.5–32.3s 虚影化萤）。
  5. **音画同步**：13 句字幕 OCR 与逐句时间点 100% 对上（最终 MP4 2fps 抽样 OCR 校验）；原声音量 −10.3 dB 对源 −10.2 dB；10fps 帧差检测所有突变均落在设计切点（2.0/3.75/8.0/8.6/10.0/12.9/14.0/20.5/28.8s 等），无意外跳帧。
  - **已修复缺陷**：S05A 极近特写人物位置过低（`feetY 1060→812`）；S05B 全屏白浪遮罩过重（改为泳池范围浪舌 + 泡沫圈）；S07A 单车双人重叠与车轮压字幕（车轮/道路整体上移 40px、加大车架间距）；S10/S13 漂流瓶与字幕条重叠（左移至 x=470）；S12 退潮站位压字幕（后退终点上提至 y=614）；S14 少年虚影提前全程可见（改为 30.36s 随破晓显现）、瓶子随虚影同步显现、少年背后加冷色衬底提升逆光可读性；片尾题字改为画在奶油转场之上；S12 视图 pop 改为全程 `side`。
- **授权核对**：原曲音频版权归原权利人所有；本成片仅作本地 Skill 效果示例，**未核实公开再发布授权**，如需公开发布请另行确认音乐授权。
