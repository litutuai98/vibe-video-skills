<div align="center">

# Vibe Video Skills · AI ミュージックビデオ生成ツール

**Codex や Claude Code で楽曲からアニメーション MV を制作できます。7 種類の画風から 1 つ選ぶと、絵コンテと編集可能な JavaScript アニメーションが生成され、ローカルで MP4 に書き出せます。**

[English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933.svg)](https://nodejs.org/)
[![Renderer](https://img.shields.io/badge/Renderer-Headless%20Chrome%20%2B%20FFmpeg-blue.svg)](https://ffmpeg.org/)

</div>

> `$clawd-watercolor-mv`（または下記の任意スキル）で `[曲のリンク または ローカル音声]` の MV を作ってください。

**一枚の車窓、四つの別れ。** 『小镇姑娘』の 11.48 秒付近を見比べてください。一筆描きはペン先で涙をなぞり、水墨絵巻は雨跡を窓に残し、紙文字コラージュは切り抜き歌詞で顔を縁取り、ピクセルの旅はガラス越しに手を伸ばします。4 作品すべて同じ 31.08 秒の音源に合わせ、JavaScript で 1 フレームずつ描かれています。

<div align="center">

[![左上から時計回りに一筆描き、水墨絵巻、ピクセルの旅、紙文字コラージュ](assets/demos/four-styles-demo.gif)](assets/examples/05_xiaozhen_guniang__four-styles.mp4)

**[4 画面比較のフル動画を再生 · 1080p MP4 · 音声なし](assets/examples/05_xiaozhen_guniang__four-styles.mp4)** · [プロジェクトと字幕](projects/05_xiaozhen_shared/README.md) · [同期チェック](projects/05_xiaozhen_shared/checks.json)

</div>

> ローカルで比較する場合は [`projects/05_xiaozhen_shared/index.html`](projects/05_xiaozhen_shared/index.html) をブラウザで開き、`1–4` キーで同時刻のまま切り替え、`0` で 4 画面に戻れます。

---

## 7 つのスタイル一覧（定番順）

汎用性が高く人気のある MV スタイルから順に並べています。**全スタイルに動く GIF プレビュー付き**——クリックでデモ再生、スキル名から `SKILL.md` を開けます。

| アニメーションプレビュー | 画風と向いている曲 | 描画エンジン | スキル＆作品 |
| :---: | --- | --- | --- |
| [<img src="skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif" width="260" alt="水彩とインク">](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) | **1. 水彩とインク**<br>コットン紙の水彩にじみと 12 fps の揺らぐインク線。`10` 配色・`31` 感情・`5` 視点の 2D 主人公がサビに合わせて演じます。**向く曲：** ポップのサビ、バラード、夢幻的な曲。 | `p5.js` WebGL + `p5.brush`<br>`1920×1080` | [`clawd-watercolor-mv`](skills/clawd-watercolor-mv/SKILL.md)<br>[ガイド](skills/clawd-watercolor-mv/README_ja.md) · [GIF](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) |
| [<img src="skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif" width="260" alt="切り絵の絵本">](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) | **2. 切り絵の絵本**<br>白フチ付きステッカーキャラ（`2.5` 頭身・`13` 表情・`14` ポーズ）がちぎり紙レイヤーの舞台で掛け合います。**向く曲：** デュエット、日常、思い出、別れ。 | ネイティブ Canvas 2D<br>`1280×720` | [`storybook-chibi-mv`](skills/storybook-chibi-mv/SKILL.md)<br>[ガイド](skills/storybook-chibi-mv/README_ja.md) · [GIF](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) |
| [<img src="assets/demos/desktop-os-demo.gif" width="260" alt="ピクセルデスクトップ">](assets/demos/desktop-os-demo.gif) | **3. ピクセルデスクトップ**<br>macOS 風すりガラスウィンドウ、炭黒 CLI、ウィジェット、手紙、カーソルが物語を演じます。**向く曲：** チャット、メール、デジタルの記憶。 | ネイティブ Canvas 2D<br>`1280×720` | [`desktop-os-mv`](skills/desktop-os-mv/SKILL.md)<br>[ガイド](skills/desktop-os-mv/README_ja.md) · [GIF](assets/demos/desktop-os-demo.gif) |
| [<img src="assets/demos/pixel-journey-mv.gif" width="260" alt="ピクセルの旅">](assets/demos/pixel-journey-mv.mp4) | **4. ピクセルの旅**<br>レトロ RPG 風ドット絵世界（`320×180` を最近傍 4 倍拡大）。追いかけっこや手の振り、空間移動を描きます。**向く曲：** 旅・冒険・動きで見せる物語。 | ネイティブ Canvas 2D<br>`1280×720` | [`pixel-journey-mv`](skills/pixel-journey-mv/SKILL.md)<br>[デモ MP4](assets/demos/pixel-journey-mv.mp4) · [楽曲 MP4](assets/examples/05_xiaozhen_guniang__pixel-journey-mv.mp4) · [JS](projects/05_xiaozhen_guniang__pixel-journey-mv/src/art.js) |
| [<img src="assets/demos/paper-type-mv.gif" width="260" alt="紙文字コラージュ">](assets/demos/paper-type-mv.mp4) | **5. 紙文字コラージュ**<br>拍に合うキーワードを画面最大の紙切り抜き文字に。切符や動く写真フレームで印象を残します。**向く曲：** キャッチーなフック、リリック動画、旅スクラップ。 | ネイティブ Canvas 2D<br>`1280×720` | [`paper-type-mv`](skills/paper-type-mv/SKILL.md)<br>[デモ MP4](assets/demos/paper-type-mv.mp4) · [楽曲 MP4](assets/examples/05_xiaozhen_guniang__paper-type-mv.mp4) · [JS](projects/05_xiaozhen_guniang__paper-type-mv/src/art.js) |
| [<img src="assets/demos/ink-scroll-mv.gif" width="260" alt="水墨絵巻">](assets/demos/ink-scroll-mv.mp4) | **6. 水墨絵巻**<br>淡い遠山、濃い近景、小舟、朱印、縦書き歌詞を余白に配した横長の絵巻アニメーション。**向く曲：** 和風・中華風・フォーク・故郷を歌う曲。 | ネイティブ Canvas 2D<br>`1280×720` | [`ink-scroll-mv`](skills/ink-scroll-mv/SKILL.md)<br>[デモ MP4](assets/demos/ink-scroll-mv.mp4) · [楽曲 MP4](assets/examples/05_xiaozhen_guniang__ink-scroll-mv.mp4) · [JS](projects/05_xiaozhen_guniang__ink-scroll-mv/src/art.js) |
| [<img src="assets/demos/single-line-mv.gif" width="260" alt="一筆描き">](assets/demos/single-line-mv.mp4) | **7. 一筆描き**<br>SVG 弧長に沿ってペン先を一度も離さず屋根→時計→横顔へと連続描画。**向く曲：** 静かでミニマルなバラード。 | Canvas 2D + SVG 弧長計算<br>`1280×720` | [`single-line-mv`](skills/single-line-mv/SKILL.md)<br>[デモ MP4](assets/demos/single-line-mv.mp4) · [楽曲 MP4](assets/examples/05_xiaozhen_guniang__single-line-mv.mp4) · [JS](projects/05_xiaozhen_guniang__single-line-mv/src/art.js) |

<details>
<summary>『小镇姑娘』の別 3 作品（水彩・絵本・デスクトップ）を 3 つの時点で比較</summary>

| 時間 | 水彩とインク | 切り絵の絵本 | ピクセルデスクトップ |
| :---: | :---: | :---: | :---: |
| **0:07** | [![星空の下で紙の船を持つ二人](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg) | [![二人の間に手紙が現れる](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg) | [![フォトビューアの中のピクセル夜空](assets/demos/xiaozhen/desktop-os-mv-07.jpg)](assets/demos/xiaozhen/desktop-os-mv-07.jpg) |
| **0:15** | [![星の封印が付いた封筒](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg) | [![赤い印の手紙](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg) | [![メールウィンドウの合格通知](assets/demos/xiaozhen/desktop-os-mv-15.jpg)](assets/demos/xiaozhen/desktop-os-mv-15.jpg) |
| **0:23** | [![遠ざかる紙の船と雨](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg) | [![バス停で手を伸ばす少年](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg) | [![ファイルをドラッグするカーソル](assets/demos/xiaozhen/desktop-os-mv-23.jpg)](assets/demos/xiaozhen/desktop-os-mv-23.jpg) |

</details>

---

## スタイルの使い分け

- **切り絵の絵本 vs 紙文字コラージュ**：前者は**キャラクターの演技**が主役、後者は**文字と紙面レイアウト**が主役です。
- **ピクセルデスクトップ vs ピクセルの旅**：前者は**パソコン画面の UI 操作**の中で語り、後者は**キャラクターが暮らす世界**にカメラを置きます。
- **水彩とインク vs 水墨絵巻**：前者は鮮やかな色彩と 31 種の感情表現、後者は墨の濃淡・余白・縦書き題字に特化します。
- **一筆描き**：余計な要素を削ぎ落とし、途切れない線だけで形が変わっていく美しさを狙います。

詳しい比較やプロンプト設計は [`docs/style-guide.zh.md`](docs/style-guide.zh.md)（中国語）を参照してください。

---

## 各スタイルは何で作られている？（JavaScript / Node.js / Canvas / Remotion？）

**結論：** 現行 7 スタイルはすべて **JavaScript + ブラウザ Canvas（ネイティブ Canvas 2D または `p5.js` WebGL + `p5.brush`）+ Node.js + Headless Chrome + FFmpeg** で動作します。**Remotion・Three.js・外部の画像／動画生成 AI は一切使用していません。**

| レイヤー | 技術 | 役割 |
| --- | --- | --- |
| **アニメーション制御** | **JavaScript** | `t = フレーム番号 / fps` の純粋関数として姿勢・カメラ・字幕を計算。 |
| **フレーム描画** | **HTML5 Canvas 2D**（6 種）または **`p5.js` + `p5.brush`**（水彩） | 実際のピクセルを描画。`single-line-mv` は SVG 弧長、`pixel-journey-mv` は補間オフの整数拡大を併用。 |
| **フレーム撮影** | **Node.js 22+ & Headless Chrome（CDP）** | `scripts/render.mjs` がネイティブ WebSocket CDP で並列キャプチャ（Puppeteer/Playwright 不要）。 |
| **解析・QA** | **Python 3（`numpy` + `pillow`）** | 音響エネルギー・BPM 解析とコンタクトシート生成。 |
| **エンコード** | **FFmpeg** | 連番フレームと原曲音声を MP4 / GIF に合成。 |

> **Remotion を使わない理由：** 現行 7 スタイルはビルド不要の軽量 Canvas 自作描画に特化しているためです（7 種中 6 種は **npm 依存ゼロ**）。React/Remotion や Three.js は別スキルとして[ロードマップ](#ロードマップ)に予定しています。

| スタイル群 | 編集対象ファイル | キャンバス＆エントリ | 追加 npm 依存 |
| --- | --- | --- | --- |
| **水彩とインク** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | `p5.js` WebGL + `p5.brush` · `1920×1080` · `renderAt(t)` | `p5`, `p5.brush` |
| **切り絵の絵本・ピクセルデスクトップ** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | ネイティブ Canvas 2D · `1280×720` · `renderFrame(t)` | なし |
| **ピクセルの旅・紙文字・水墨・一筆描き** | `src/score.js`（時間・歌詞・設定）、`src/art.js`（シーン描画） | ネイティブ Canvas 2D · `1280×720` · `renderFrame(t)` | なし |

```js
// Pixel Desktop act2.js#L45-L48 — 各動作を時刻 t の正規化区間 (0→1) で制御
const writeP = seg(t, 4.42, 5.04); // 手紙を書く
const insP   = seg(t, 4.96, 5.40); // 封筒へ滑り込む
const flapP  = seg(t, 5.40, 5.62); // ふたを閉じる
const sealP  = seg(t, 5.62, 5.82); // 封蝋を押す
```

---

## 使い方

### 1. 動作環境

Bash、Node.js 22+、Chrome/Chromium、FFmpeg、Python 3 を用意し、解析・拼図用パッケージを入れます：

```bash
python3 -m pip install numpy pillow
```

### 2. 7 つのスキルをエージェントへ一括登録

```bash
dest="$HOME/.agents/skills"   # Claude Code は dest="$HOME/.claude/skills"
mkdir -p "$dest"
for file in "$PWD"/skills/*/SKILL.md; do
  [ -f "$file" ] || continue
  dir=$(dirname "$file")
  target="$dest/$(basename "$dir")"
  if [ -e "$target" ] || [ -L "$target" ]; then
    printf 'Skip %s\n' "$target"
  else
    ln -s "$dir" "$target"
  fi
done
```

### 3. エージェントへ依頼する（歌詞ファイルの用意は不要）

`$スキル名` と**楽曲リンク・曲名・ローカル音声**を渡すだけで開始できます（歌詞はエージェントが必要に応じて照合します）：

- > `$clawd-watercolor-mv` で `[曲のリンク または ./song.mp3]` の 20 秒水彩 MV を作って。雨夜の駅からサビで歌詞が弾け、星空で締めて。
- > `$storybook-chibi-mv` で `[曲のリンク または ./song.mp3]` の絵本 MV を作って。コート姿の二人が通りを挟んで向き合い、ラストでランタンが昇る構成にして。
- > `$pixel-journey-mv` で `[曲のリンク または ./song.mp3]` のピクセル MV を作って。夕暮れの港を舞台に、同じサビが繰り返されるたびに景別を変えて。

### 4. 12 秒の無音デモで動作確認

```bash
S=skills/pixel-journey-mv
P=./pixel-demo
bash "$S/scripts/new_project.sh" "$P"
node "$S/scripts/render.mjs" --project "$P" --duration 12 --video --fps 24 --workers 2
```

`pixel-demo/out/final.mp4` を確認するか、`pixel-demo/studio.html` をブラウザで開いてタイムラインを操作できます。書き出し前の QA は以下を実行します：

```bash
node "$S/scripts/render.mjs" --project "$P" --duration 12 --auto-shots --mobile-360
node "$S/scripts/render.mjs" --project "$P" --duration 12 --strip=3.5:4.1 --no-decor
```

---

## ロードマップ

- `remotion-explainer-mv` — React / Remotion によるキネティックタイポグラフィ＆解説動画
- `threejs-cgs-reel` — Three.js / WebGL シェーダーによるプロシージャル 3D 音楽ビジュアライザー
- `paper-cut-drama` — 多層パララックス切り絵シアター風アニメーション

## おすすめの関連オープンソースプロジェクト

以下は**独立したコミュニティ製オープンソースプロジェクト**（本リポジトリの成果物ではありません）です。コード駆動動画や解説動画の異なるアプローチとして参考になります：

| カテゴリ | プロジェクト | 特徴と技術スタック |
| --- | --- | --- |
| **先駆的コード描画 MV** | [`JohnHeibel/PDoomVideo`](https://github.com/JohnHeibel/PDoomVideo) | 話題作 *「I'm Upping My P(doom)」* の完全ソース。時刻の純粋関数による `p5.js` + `p5.brush`、Headless Chrome、FFmpeg、エージェント向け `STORYBOARD.md` / `ANIMATION_GUIDE.md` の好例。 |
| **多スタイル Canvas スキル** | [`cth9191/animate`](https://github.com/cth9191/animate) | 単一ファイル HTML `<canvas>` アニメーションスキル（Playwright + FFmpeg）。3 段階の確認ゲート、7 種の内蔵スタイル（切り絵・クロスハッチ・リソグラフ・スケッチブック・数学解説・ピクセル・アイソメトリック）、参照からのスタイル抽出、`faster-whisper` 同期に対応。 |
| **音声付き棒人間・解説動画** | [`doorlessai/stickman-video-director`](https://github.com/doorlessai/stickman-video-director) | MIT ライセンスの解説動画ディレクタースキル。台本やメモから音声・字幕・効果音付きの `16:9` / `9:16` 1080p 動画を 20 種以上のスタイル（棒人間・ホワイトボード・レトロ CRT・ピクセル劇場など）でローカル生成。 |
| **動画スキルまとめディレクトリ** | [`zhuyansen/awesome-claude-video-skills`](https://github.com/zhuyansen/awesome-claude-video-skills#type-story) | コーディングエージェント向け動画スキルのキュレーション一覧。物語アニメ・解説・モーショングラフィックス・編集・MV などに分類して収録。 |

---

## 謝辞とライセンス

[`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase)（MIT）および [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills)（MIT）に着想を得ています。依存表記は [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md) を参照してください。

**[MIT License](LICENSE)** — Copyright (c) 2026 **大耳朵土匪**. 楽曲・音源および第三者素材の利用権限は別途ご確認ください。
