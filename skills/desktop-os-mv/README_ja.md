<div align="center">

# `desktop-os-mv`

**依存ゼロ HTML5 Canvas 2D macOS 風ピクセルデスクトップ MV スキル（`1280×720`）—— 炭黒 CLI ターミナル、すりガラスウィジェット、紙の手紙、硬質なピクセルキャラ、エディトリアル・キネティックタイポ、画面から部屋への引き演出。**

[← `vibe-video-skills` へ戻る](../../README_ja.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 何を作れるか

`desktop-os-mv` は、**npm 依存ゼロ**のネイティブ HTML5 Canvas 2D でキャラクターの動きに反応するリアルな macOS 風デスクトップ MV（`1280×720`）を制作するためのスキルです。炭黒の CLI ウィンドウが舞台になり、歌詞の上をピクセルキャラが歩き、天気ウィジェットが青空へ広がり、最後はスタンドライトの部屋へカメラが引いていきます。全フレームは `window.renderFrame(t)` で決定論的に計算されます。

| アニメーションプレビュー（12 秒無音デモ） | 同曲カット（*小镇姑娘* · `0:07` / `0:15` / `0:23`） |
| :---: | :---: |
| ![ピクセルデスクトップデモ](../../assets/demos/desktop-os-demo.gif) | [![0:07](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg) [![0:15](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg) [![0:23](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg) |
| **npm 依存ゼロ Canvas 2D（`1280×720`）** · macOS すりガラス UI、炭黒 CLI `#17171B`、クラフト封筒、6 ウィンドウグリッド、スタンドライトの部屋 | **UI で語る物語** · フォトの夜空 → メールで `offer.pdf` を開く → ファイルのドラッグが別れになる |

---

## 呼び出し方

### ユーザー向け

1. **スキル登録**：
   ```bash
   ln -s /path/to/vibe-video-skills/skills/desktop-os-mv ~/.claude/skills/desktop-os-mv
   # Codex は ~/.codex/skills/、汎用は ~/.agents/skills/
   ```
2. **プロンプト例**（楽曲 URL・曲名・ローカル音声のいずれかを渡すだけで OK。歌詞ファイルの用意は不要です）：
   > `$desktop-os-mv` で `[曲の URL または ./song.mp3]` のデスクトップ MV を作って。深夜の炭黒 CLI ターミナルから始まり、A メロで夕暮れの海と手紙へ、サビでマルチウィンドウグリッドへ展開し、最後は暖かなデスクライトの部屋で終えて。

### コーディングエージェント向け

最初に [`SKILL.md`](SKILL.md) を読み込み、**4+1 コア不変条件**と **Anti-Childish レッドライン**を厳守してください：

1. **原曲・タイミングゲート**：`scripts/analyze_media.py` で原曲・歌詞・非ボーカル合図を確認。最終書き出しは原曲音声を使用。
2. **演出コア＆デスクトップ固有性（`references/directing-core.md` + `references/identity.md`）**：3 必須表を含む `STORYBOARD.md` を作成。同じ画面へ戻る際は必ず結果とフレーミングの両方を変える。
3. **単一テキスト焦点（`references/text-system.md`）**：各歌詞行に 1 つの UI キャリアを割り当て、`autoDedupe` を維持して 360px での可読性を確認。
4. **ライブサーフェス契約（`references/art-direction.md` + `references/desktop-os-craft.md`）**：主ウィンドウ面積約 51%・静かな余白 1 箇所を確保し、キャラの足元と手は動的な `topEdge` / `walkEdges` に固定、時計と進捗を全ビューで共有。
5. **ピクセル反証 QA（`references/lyric-sync-qa.md`）**：`--character-sheet`、`--auto-shots`、`--mobile-360 --feed-card --sub-boxes`、`--silhouette`、`--strip --no-decor`、`--no-lyrics --nochar`、`--metrics --audio-map` と連続 MP4 を確認してから納品。

---

## 仕組みとアートディレクション（v4）

### 純粋時間関数＆ライブ幾何サーフェス

すべての動作は正規化区間 `seg(t, start, end)`（`0 → 1`）で記述されます（[`act2.js`](assets/template/src/scenes/act2.js#L45-L48) / [`os_chrome.js`](assets/template/src/os_chrome.js#L185)）：

```js
const writeP = seg(t, 4.42, 5.04); // 罫線入りの手紙を書く
const insP   = seg(t, 4.96, 5.40); // クラフト封筒へ入れる
const flapP  = seg(t, 5.40, 5.62); // ふたを閉じる
const sealP  = seg(t, 5.62, 5.82); // 封蝋を押す
```

各 UI 描画関数（`drawTerminal`、`drawWindow`、`drawDock`、`drawLyricRuns`、`drawCardMorph`）は `{ x, y, w, h, screenRect, topEdge }` を持つ**サーフェスオブジェクト**を返し、キャラはその生きた辺に接地します。30 秒以上は [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md) の 5 役割並列制作に対応します。

### ビジュアル指針と禁止事項

- **リアルな Mac UI**：ダークすりガラスのメニューバー、区切り線＋アクティブドット付き 14 アイコン Dock、炭黒ターミナル `#17171B`、暖色アンバーのスペクトラム。
- **本物らしいウィジェット**：青空へモーフィング可能な天気カード、60 目盛りアナログ時計、ピクセル風景フォトカード、深紅ミュージックカード。
- **控えめな 14×11 ピクセルマスコット**：矩形ボディ・1 マス耳・短い 4 本脚・炭黒の点目・基本は無表情 `deadpan`。落ち着いた配色（`clay / ochre / sage / slate / cobalt / ivory / obsidian`）。**チーク・ちび頭身・虹色パステル禁止。**
- **6 種のエディトリアルタイポ材質**：`editorial_serif`、`cutout_paper`、`accent_highlight`、`ink_stamp`、`pixel_block`、`mono_code`（1 行最大 2 材質・2〜3 色、**太い黒フチをデフォルト禁止**）。
- **明暗のコントラスト連鎖**：炭黒ガラス → 夕暮れ紫の海 → 快晴の青空 → クリーム紙 → 暖かなランプの部屋。2 秒以上の暗転・平坦警告（`dark_void_warning`）はゼロに保つ。

### 同梱 12 秒無音デモ（4 幕）

テンプレートそのままのデモは楽曲・ブランド参照のないオリジナル構成です：`0–3s` 炭黒 CLI ＆ピクセル群衆 → `3–6s` 夕暮れのピクセル海＆封筒 → `6–9s` 青空の 6 ウィンドウグリッド → `9–12s` スタンドライトの部屋で MacBook から飛び出すピクセルキャラ。実制作ではすべて楽曲に合わせて置き換えます。

---

## 動作環境＆ CLI ワークフロー

- Bash、Node.js `>= 22`、Chrome/Chromium（`CHROME_BIN`）、FFmpeg（`FFMPEG_BIN`）、Python 3 + `numpy` + `pillow`
- **外部 JS 依存：なし**

```bash
project=/tmp/my-desktop-studio
bash scripts/new_project.sh "$project"
render() { node scripts/render.mjs --project "$project" --duration 12 "$@"; }
render --character-sheet
render --auto-shots
render --times=0.5,2.2,4.5,7.2,10.2,11.6 --mobile-360 --feed-card --sub-boxes --out "$project/feed.png"
render --auto-shots --silhouette --nosub --out "$project/silhouette.png"
render --strip=3.0:4.2 --fps 6 --no-decor --nosub
render --auto-shots --no-lyrics --nochar --out "$project/backgrounds.png"
render --metrics --audio-map --fps 2
render --video --workers 4 --fps 24
```

本番楽曲は `python3 scripts/analyze_media.py --audio "$audio" --out "$project/analysis"`（LRC がある場合のみ `--lyrics "$lyrics"` を追加）の後、`node scripts/render.mjs --project "$project" --video --duration "$duration" --fps 30 --workers 4 --audio "$audio"` で出力します。

---

## スキル構成マップ

```text
skills/desktop-os-mv/
├── SKILL.md                           # エージェント実行仕様・4+1 不変条件・レッドライン
├── README.md（_zh / _ja / _ko / _es） # ユーザー＆エージェント向けガイド
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, desktop-os-craft, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/template/                   # DESKTOP_GUIDE.md, studio.html, src/
```

> **ライセンス**：`vibe-video-skills` の一部として `MIT` ライセンスで公開（Copyright (c) 2026 大耳朵土匪）。
