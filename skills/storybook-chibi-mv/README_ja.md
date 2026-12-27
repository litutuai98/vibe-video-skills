<div align="center">

# `storybook-chibi-mv`

**依存ゼロ HTML5 Canvas 2D 切り絵絵本ステッカーちびキャラ MV スキル（`1280×720`）—— 2.5 頭身カスタムキャラ（4 視点・13 表情・14 ポーズ）、奥行き別シームレス白フチ加工、統一バイリンガル字幕、ピクセル反証 QA。**

[← `vibe-video-skills` へ戻る](../../README_ja.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 何を作れるか

`storybook-chibi-mv` は、**npm 依存ゼロ**のネイティブ HTML5 Canvas 2D だけで手触りのある `1280×720` 切り絵絵本 MV を制作するためのスキルです。全フレームは `window.renderFrame(t)` で時刻 `t` から決定論的に描画され、キャラクターシートとピクセル QA を通したうえで Headless Chrome CDP + FFmpeg により原曲音声付き MP4 として出力されます。

| アニメーションプレビュー（`10fps` GIF） | 3 幕マルチシーン・コンタクトシート |
| :---: | :---: |
| ![絵本ステッカーちびキャラデモ](assets/demos/storybook-chibi-demo.gif) | ![絵本風マルチシーン](assets/demos/storybook-chibi-scenes.png) |
| **npm 依存ゼロ Canvas 2D（`1280×720`）** · 温かみのある紙目、シームレス白フチ・ステッカー、紙タイル＋マスキングテープ風バイリンガル字幕 | **多景別ストーリー展開** · 情景の引き → 表情クローズアップ → 光と天候の変化・任意の 2×2 パズル演出 |

---

## 呼び出し方

### ユーザー向け

1. **スキル登録**：
   ```bash
   ln -s /path/to/vibe-video-skills/skills/storybook-chibi-mv ~/.claude/skills/storybook-chibi-mv
   # Codex は ~/.codex/skills/、汎用は ~/.agents/skills/
   ```
2. **プロンプト例**（楽曲 URL・曲名・ローカル音声のいずれかを渡すだけで OK。歌詞ファイルの用意は不要です）：
   > `$storybook-chibi-mv` で `[曲の URL または ./song.mp3]` の 15 秒の切り絵絵本 MV を作って。雨の通りを挟んで向き合うコート姿の二人と、サビでスカイランタンが昇る構成にして。

### コーディングエージェント向け

最初に [`SKILL.md`](SKILL.md) を読み込み、**4+1 コア不変条件**を守ってください：

1. **原曲・歌詞ゲート**：楽曲と歌詞を確認し `scripts/analyze_media.py` で解析。最終 MP4 は必ず原曲音声を使用。
2. **演出コア（`references/directing-core.md` + `references/identity.md`）**：実装前に 3 必須表を含む `STORYBOARD.md` を作成し、`src/shared_world.js`・`src/lyrics.js` を確定、`--character-sheet` でキャラを検収。
3. **単一テキスト焦点（`references/text-system.md`）**：`SubtitleBus`（`LYRICS_CONFIG.autoDedupe = true`）を維持し、足元は字幕より上（`y < 605`）に確保。
4. **奥行き別切り絵クラフト（`references/art-direction.md` + `references/chibi-character-bible.md`）**：`depth: 'fg' | 'mg' | 'bg'`、`parallaxX` / `drawForegroundPass` / `drawLightPool` / `applyLightResponse`、`anchors()` + `anchorTo()`、`actAfter()`、`sampleTrajectory()` / `handoff()` を使用。
5. **ピクセル反証 QA（`references/lyric-sync-qa.md`）**：`character_sheet.png`、`--mobile-360 --feed-card`、`--auto-shots`、`--silhouette`、`--no-decor`、`--sub-boxes`、`--metrics --audio-map` および連続 MP4 を確認してから納品。

---

## 仕組みとクラフト

### 純粋時間関数パイプライン

1. **ゼロ依存初期化＆解析**：`scripts/new_project.sh` でテンプレート生成、`scripts/analyze_media.py` で BPM・RMS・感情曲線（`analysis/mood_timeline.json`）を抽出。
2. **絵コンテ＆キャラ確定**：`STORYBOARD.md` と `--character-sheet` で造形と演出を固定。
3. **無状態シーン（`src/scenes/act1..act4.js`）**：`window.StorybookTimeline.shots([...])` に純粋関数 `fn(ctx, t, lt, dur)` を登録。30 秒以上は [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) の 5 役割並列構成に対応。
4. **QA＆並列出力（`scripts/render.mjs`）**：Node.js 22 標準 WebSocket CDP で Headless Chrome を駆動し、`window.renderFrame(t)` を呼び出して `30 fps` MP4 / GIF を書き出します（`--workers 4`）。

### オフスクリーン白フチ・ダイカット技法（`drawAsSticker`）

パーツごとに白線を引くと腕やマフラーの境目に不要な線が入るため、`480×480` のオフスクリーンキャンバスで 3 パス合成します：
1. フルカラーキャラを `stickerSrc` に描画。
2. `stickerMask` に `source-in` で温かみのある白（`#f8f5ee`）シルエットを作成。
3. 柔らかな影＋円周 **20 方向**へ `borderPx`（`5–6.5 px`、`depth` に応じて調整）オフセット描画し、上にカラーを重ねます。

### 切り絵レイヤー＆任意の 2×2 パズル

ちぎり紙の丘・波（`drawTornLayer`）、空を手で破る転換（`drawPaperSkyPeel`）、ポラロイド（`drawPolaroidFrame`）、ランタン歌詞（`drawLanternLyrics`）、分割線（`drawSplitSeam`）を搭載。2×2 パズルは「記憶のかけらをつなぐ」歌詞に合う場合のみ選択的に使用します。

---

## 2.5 頭身ちびキャラ体系＆字幕

![2.5 頭身キャラエンジン v2 — 13 表情・14 ポーズ・衣装＆小道具](assets/demos/storybook-character-sheet.png)

| 項目 | 内蔵オプション | 演出上の役割 |
| --- | --- | --- |
| **4 視点＆演技** | `front`, `q`, `side`, `back` + `turn()`, `emotions()`, `jump()`, 接地影 | 横向き走行・3/4 の掛け合い・自然なまばたき |
| **13 表情** | `smile`, `happy`, `excited`, `love`, `shy`, `dot`, `sad`, `teary`, `cry`, `surprised`, `sing`, `pout`, `closed` | 2〜4 秒ごとに変化する表情演技 |
| **14 ポーズ** | `stand`, `walk`, `run`, `jump`, `dance`, `wave`, `point`, `reach`, `kneel`, `sit`, `bike`, `kite`, `umbrella`, `hug` + `beatBounce` | ビート同期ジャンプ・追いかけ・デュエット |
| **6 衣装＆6 髪型** | `coat`, `summer_dress`, `hoodie`, `school`, `jacket`, `tee` ／ `short`, `spiky`, `long`, `ponytail`, `bob`, `twin_tails` | 季節・ジャンルに合った装い |
| **7 帽子＆9 小道具** | `bow`, `flower`, `sunhat`, `cap`, `headphones`, `crown`, `beanie` ／ `guitar`, `balloon`, `bouquet`, `umbrella`, `lantern`, `mic`, `phone`, `suitcase`, `shell` | 歌詞モチーフの即座な視覚化 |

- **字幕（`src/bilingual_climax.js`）**：`q_tiles`（紙タイル＋マスキングテープ）と `poetry_washi`（柔紙リボン）。
- **クライマックス**：`drawClimaxImpact`（ビート連動ステッカー文字）と `drawClimaxPoetry`（ランタン・紙飛行機・夕焼け演出）。

---

## 動作環境＆ CLI ワークフロー

- Bash、Node.js `>= 22`、Chrome/Chromium（`CHROME_BIN`）、FFmpeg（`FFMPEG_BIN`）、Python 3 + `numpy` + `pillow`
- **外部 JS 依存：なし**（完全オフライン対応）

```bash
bash scripts/new_project.sh ./my-storybook-mv
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-storybook-mv/analysis

# キャラシート＆ピクセル QA
node scripts/render.mjs --project ./my-storybook-mv --character-sheet
node scripts/render.mjs --project ./my-storybook-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --silhouette --nosub --duration 15 --out ./my-storybook-mv/audit_silhouette.png
node scripts/render.mjs --project ./my-storybook-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-storybook-mv/strip_nodecor.png
node scripts/render.mjs --project ./my-storybook-mv --metrics --audio-map --fps 4 --duration 15

# 最終 30fps MP4 / GIF
node scripts/render.mjs --project ./my-storybook-mv --video --workers 4 --duration 15 --fps 30 --audio ./song.mp3
node scripts/render.mjs --project ./my-storybook-mv --gif --duration 15
```

---

## スキル構成マップ

```text
skills/storybook-chibi-mv/
├── SKILL.md                           # エージェント実行仕様・4+1 不変条件・停止境界
├── README.md（_zh / _ja / _ko / _es） # ユーザー＆エージェント向けガイド
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, chibi-character-bible, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/                            # demos/ および template/（STORYBOOK_GUIDE.md, studio.html, src/）
```

> **ライセンス**：`vibe-video-skills` の一部として `MIT` ライセンスで公開（Copyright (c) 2026 大耳朵土匪）。
