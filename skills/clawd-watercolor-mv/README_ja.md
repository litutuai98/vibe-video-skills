<div align="center">

# `clawd-watercolor-mv`

**手描き水彩＆ボイリングインク MV スキル（`p5.js` + `p5.brush`、`1920×1080`）—— 10 種の水彩カラー、31 種の感情表現、5 方向キービュー、統一バイリンガル字幕、ピクセル反証 QA。**

[← `vibe-video-skills` へ戻る](../../README_ja.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 何を作れるか

`clawd-watercolor-mv` は、コーディングエージェントが動画生成モデルを使わずに純粋な JavaScript だけで `1920×1080` の手描き水彩＆インク MV を制作するためのスキルです。全フレームを時刻 `t` の純粋関数 `renderAt(t)` として計算し、自動視覚 QA を通過したうえで Headless Chrome 並列ワーカーと FFmpeg により原曲音声付き MP4 を書き出します。

| アニメーションプレビュー（`10fps` GIF） | 3 幕マルチシーン・コンタクトシート |
| :---: | :---: |
| ![Clawd 水彩デモ](assets/demos/clawd-watercolor-demo.gif) | ![Clawd 水彩マルチシーン](assets/demos/clawd-watercolor-scenes.png) |
| **`1920×1080` WebGL + Canvas 2D 合成** · 不透明 `wash` 前景、12 fps 揺らぎ `'ink'` 線、コットン紙目テクスチャ、感情連動バイリンガル字幕 | **3 幕の感情展開** · 雨夜の駅の詩的導入 → ビート同期クライマックス爆発 → 星空の穏やかな余韻 |

---

## 呼び出し方

### ユーザー向け

1. **エージェントのスキルディレクトリへ登録**：
   ```bash
   ln -s /path/to/vibe-video-skills/skills/clawd-watercolor-mv ~/.claude/skills/clawd-watercolor-mv
   # Codex は ~/.codex/skills/、汎用は ~/.agents/skills/
   ```
2. **プロンプト例**（楽曲 URL・曲名・ローカル音声のいずれかを渡すだけで OK。歌詞ファイルの用意は不要です）：
   > `$clawd-watercolor-mv` を使って `[曲の URL または ./song.mp3]` の 20 秒の手描き水彩 MV を作って。雨夜の駅から静かに始まり、サビでビート同期の歌詞が弾け、暖かい星空で締めくくって。

### コーディングエージェント向け

最初に [`SKILL.md`](SKILL.md) を読み込み、**4+1 コア不変条件**を守ってください：

1. **原曲・歌詞ゲート**：楽曲と歌詞を確認し `scripts/analyze_media.py` で解析。実在楽曲の原音が欠けている場合に合成 BGM で代用しない。
2. **演出コア（`references/directing-core.md` + `references/identity.md`）**：コードを書く前に 3 つの必須表（`0–3s Attention Contract`、`SET-PIECE SCORE`、`ENERGY LEDGER`）を含む `STORYBOARD.md` を作成し、`src/config.js`・`src/shared_world.js`・`src/lyrics.js` を確定。
3. **単一テキスト焦点（`references/text-system.md`）**：`SubtitleBus`（`LYRICS_CONFIG.autoDedupe = true`）を維持し、下部字幕と `CLIMAX_EVENTS` / `StoryFX.drawWorldText` の重複を防止。キャラの足元は `y < 890` に保つ。
4. **水彩クラフト＆物理接地（`references/art-direction.md` + `references/p5-brush-craft.md`）**：`organicPoly` / `wobbleLine`、`parallaxX`、`drawForegroundPass`、`drawLightPool`、`applyLightResponse`、`clawdAnchors` + `anchorTo()`、`sampleTrajectory` / `handoff()` を使い、静止レイヤーごとに固有の `boilSeed(key)` を設定。
5. **ピクセル反証 QA（`references/lyric-sync-qa.md`）**：`--mobile-360 --feed-card`、`--auto-shots`、`--silhouette`、`--no-decor`、`--sub-boxes`、`--metrics --audio-map` および連続 MP4 を確認してから納品。

---

## 仕組みとクラフト

### 純粋時間関数パイプライン

1. **初期化＆音声解析**：`scripts/new_project.sh` でテンプレート生成と `p5` + `p5.brush` のローカル導入を実行し、`scripts/analyze_media.py` で BPM・RMS エネルギー・感情曲線（`analysis/mood_timeline.json`）を生成。
2. **絵コンテ＆共有契約**：`STORYBOARD.md` で 各パートのテンポと感情表現を決め、`src/config.js`・`src/shared_world.js`・`src/lyrics.js` を確定。
3. **無状態シーン（`src/scenes/act1..act4.js`）**：各カットは `shots([...])` に登録する純粋関数 `fn(t, lt, dur)`。フレーム間の状態を持たないため局所修正や任意秒シークが容易。
4. **QA＆並列描画（`scripts/render.mjs`）**：Node.js 22 標準 WebSocket で Headless Chrome CDP を直接操作し、`renderAt(t)` を呼び出して QA シートと最終 MP4/GIF を出力（`--workers 4`）。30 秒以上は [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) の 5 役割並列構成に対応。

### 水彩＆ボイリングインク技法（`p5.js` + `p5.brush`）

- **くっきり前景＋柔らかな背景**：前景キャラ・小道具は不透明 `brush.wash()`＋鋭い `'ink'` 輪郭（`paint()`）で夜景でも濁らず、空や遠景はにじむ半透明 `brush.fill()` を使用。
- **コットン水彩紙テクスチャ**：`core.js` で温かな紙地を敷き、仕上げに紙目を `multiply` 合成。
- **加算発光（`glow()`）**：街灯・星・スポットライトは加算合成 `glow()` を使い、青空上の黄色い光が濁るのを防止。
- **独立 12 fps ボイル（`boilSeed(key)`）**：`BOIL = 12` fps で手描き風に微細に揺れ、静止レイヤーごとのシード分離で背景の安定性を確保。

---

## キャラクター・視点・感情ライブラリ

### 10 種の水彩ボディカラー＆ `cast()` プリセット

`src/clawd.js` は **10 種の水彩カラー**、**12 種の `cast()` プリセット**、任意 HEX からの自動陰影導出、体型比率（`sx` / `sy`）を備えています（`--character-sheet --loop=variants` で一覧確認可能）。

![10 色水彩カラー・装扮プリセット・複数キャラ一覧](assets/template/docs/variants.jpg)

| カラーキー | 基準 HEX | 雰囲気・向く役柄 | プリセット（`cast(...)`） |
| --- | --- | --- | --- |
| **`clay`** | `#D97757` | 定番テラコッタ主人公（デフォルト） | `cast('classic')` |
| **`pink`** | `#EC8CA5` | 桜ピンク —— デュエット・ポップ・甘い主役 | `cast('sakura')`（リボン） |
| **`peach`** | `#F2A07B` | アプリコットコーラル —— 明るい日常・青春 | `cast('peach')`（花飾り） |
| **`gold`** | `#EBB94E` | ハニーゴールド —— アップテンポなサビの主役 | `cast('sunny')`（王冠） |
| **`mint`** | `#7DC29E` | セージミント —— Lo-Fi・DJ・爽やかな夏曲 | `cast('mint')`（ヘッドホン） |
| **`sky`** | `#7CB4E2` | スカイブルー —— 夢幻バラード・星空演出 | `cast('sky')`（天使の輪） |
| **`lavender`** | `#A78BD6` | ラベンダー —— 夜の魔法・シンセポップ | `cast('lavender')`（魔法帽） |
| **`cream`** | `#F2E5CF` | スノークリーム —— 冬曲・猫耳パートナー | `cast('snow')`（猫耳＆ひげ） |
| **`berry`** | `#DC5F6E` | ベリーレッド —— ロック・元気なバンド役 | `cast('berry')`（ビーニー） |
| **`charcoal`** | `#5A5872` | チャコール —— ジャズ・ノワール・深夜曲 | `cast('noir')`（フェドラ帽） |

```js
// デュエット例：定番テラコッタ + 桜ピンクの掛け合い
clawd(780, 820, 26, { ...emotions(lt, keysA), color: 'clay', view: 'q' });
clawd(1140, 820, 26, { ...emotions(lt, keysB), ...cast('sakura'), view: 'q', flip: true });
```

### 5 方向キービュー・尺幅 `u`・アクセサリー

厳密な**フラット 2D 設計**（`10u × 8u`）。奥行きは 5 つの手描き視点（`front` / `q` / `side` / `qback` / `back` + `flip`）、重なり、サイズ比（遠景 `10–16`・中景 `20–28`・クローズアップ `40–70`・極大 `90+`）、空気遠近で表現します。12 種のビート同期ダンス、15 種の帽子、3 種の顔小物、`draw()` / `armL()` / `armR()` 小道具フックを内蔵。

![5 方向ビュー・動作補助・15 種の帽子シート](assets/template/docs/views.jpg)

### 31 種の感情表現ライブラリ

`emotions(t, keys)` が予備動作の細目→表情切替→リアクション→色調フェードを `PROJECT.bpm` に同期して自動補間します（Joy 9 種 / Sly 4 種 / Low 5 種 / Hot 4 種 / Alarm 5 種 / Mind 4 種）。

![31 種の感情表現モデルシート](assets/template/docs/emotions.jpg)

### バイリンガル字幕＆クライマックス演出

- **3 種の字幕スタイル（`src/bilingual_karaoke.js`）**：`q_sticker`、`ink_ribbon`（赤ペン `pun` 対応）、`poetry_float`。
- **2 種のクライマックス（`src/climax_fx.js`）**：アップテンポ曲向け `ClimaxFX.climaxImpact`（実歌詞コア語のビート弾出＋集中線）とバラード向け `ClimaxFX.climaxPoetry`（詩的メタファー＋柔光タイポ）。

---

## 動作環境＆ CLI ワークフロー

- Bash、Node.js `>= 22`、Chrome/Chromium（`CHROME_BIN`）、FFmpeg（`FFMPEG_BIN`）、Python 3 + `numpy` + `pillow`
- プロジェクトローカル npm 依存（`new_project.sh` が自動導入）：`p5`（LGPL-2.1）、`p5.brush`（MIT）

```bash
bash scripts/new_project.sh ./my-clawd-mv
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-clawd-mv/analysis

# ピクセル反証 QA
node scripts/render.mjs --project ./my-clawd-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --silhouette --nosub --duration 12 --out ./my-clawd-mv/audit_silhouette.jpg
node scripts/render.mjs --project ./my-clawd-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-clawd-mv/strip_nodecor.jpg
node scripts/render.mjs --project ./my-clawd-mv --metrics --audio-map --fps 4 --duration 12

# 最終 MP4 / GIF 書き出し
node scripts/render.mjs --project ./my-clawd-mv --video --workers 4 --duration 12 --fps 24 --audio ./song.mp3
node scripts/render.mjs --project ./my-clawd-mv --gif --duration 12
```

---

## スキル構成マップ

```text
skills/clawd-watercolor-mv/
├── SKILL.md                           # エージェント実行仕様・4+1 不変条件・停止境界
├── README.md（_zh / _ja / _ko / _es） # ユーザー＆エージェント向けガイド
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, p5-brush-craft, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/                            # demos/ および template/（ANIMATION_GUIDE.md, studio.html, src/, docs/）
```

> **非公式トリビュート＆ライセンス**：`vibe-video-skills` の一部として `MIT` ライセンスで公開されています（Copyright (c) 2026 大耳朵土匪）。`clawd-watercolor-mv` は独立した非公式ファンメイドの水彩マスコット風アニメーション再現であり、Anthropic, PBC とは一切関係ありません。
