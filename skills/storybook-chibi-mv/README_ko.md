<div align="center">

# `storybook-chibi-mv`

**무의존 HTML5 Canvas 2D 종이 그림책 스티커 치비 MV 스킬 (`1280×720`) — 2.5등신 맞춤 캐릭터 (`4`시점·`13`표정·`14`포즈), 깊이 계층별 흰색 다이컷 테두리, 통합 이중 언어 자막, 픽셀 반증 QA.**

[← `vibe-video-skills`로 돌아가기](../../README_ko.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 무엇을 만드나요

`storybook-chibi-mv`는 **npm 의존성 없이** 순수 네이티브 HTML5 Canvas 2D만으로 따뜻한 `1280×720` 컷페이퍼 그림책 MV를 제작하는 스킬입니다. 모든 프레임은 `window.renderFrame(t)`로 시각 `t`에서 결정론적으로 그려지며, 캐릭터 시트와 픽셀 QA를 통과한 뒤 Headless Chrome CDP + FFmpeg로 원곡 오디오 포함 MP4를 출력합니다.

| 애니메이션 미리보기 (`10fps` GIF) | 3막 멀티씬 컨택트 시트 |
| :---: | :---: |
| ![동화 스티커 치비 데모](assets/demos/storybook-chibi-demo.gif) | ![동화책 멀티씬](assets/demos/storybook-chibi-scenes.png) |
| **무의존 순수 Canvas 2D (`1280×720`)** · 따뜻한 종이 질감, 매끄러운 흰색 다이컷 스티커 테두리, 종이 타일 + 마스킹 테이프 자막 | **다중 샷 스토리텔링** · 광각 배경 도입 → 감정 클로즈업 → 빛·날씨 변화 및 선택형 2×2 추억 퍼즐 |

---

## 호출 방법

### 사용자용

1. **스킬 등록**:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/storybook-chibi-mv ~/.claude/skills/storybook-chibi-mv
   # Codex는 ~/.codex/skills/, 공용은 ~/.agents/skills/
   ```
2. **프롬프트 예시** (곡 URL, 곡 제목 또는 로컬 오디오만 전달하면 되며 가사 파일은 필요 없습니다):
   > `$storybook-chibi-mv`로 `[곡 URL 또는 ./song.mp3]`의 15초 그림책 MV를 만들어 줘. 비 오는 길 건너에서 마주 보는 코트 차림 두 인물과 후렴에 떠오르는 풍등을 담아 줘.

### 코딩 에이전트용

먼저 [`SKILL.md`](SKILL.md)를 읽고 **4+1 핵심 불변 규칙**을 준수합니다:

1. **원곡·가사 게이트**: 정확한 곡과 가사를 확인하고 `scripts/analyze_media.py`를 실행합니다. 최종 MP4는 반드시 로컬 원곡 오디오를 합칩니다.
2. **연출 코어 (`references/directing-core.md` + `references/identity.md`)**: 코딩 전에 필수 표 3종을 포함한 `STORYBOARD.md`를 작성하고 `src/shared_world.js`, `src/lyrics.js`를 고정하며 `--character-sheet`로 캐릭터를 검수합니다.
3. **단일 읽기 초점 (`references/text-system.md`)**: `SubtitleBus`(`LYRICS_CONFIG.autoDedupe = true`)를 유지하고 캐릭터 발끝은 하단 자막 위(`y < 605`)에 둡니다.
4. **깊이 계층 컷페이퍼 기법 (`references/art-direction.md` + `references/chibi-character-bible.md`)**: `depth: 'fg' | 'mg' | 'bg'`, `parallaxX` / `drawForegroundPass` / `drawLightPool` / `applyLightResponse`, `anchors()` + `anchorTo()`, `actAfter()`, `sampleTrajectory()` / `handoff()`를 적용합니다.
5. **픽셀 반증 QA (`references/lyric-sync-qa.md`)**: `character_sheet.png`, `--mobile-360 --feed-card`, `--auto-shots`, `--silhouette`, `--no-decor`, `--sub-boxes`, `--metrics --audio-map` 및 연속 MP4 재생을 모두 확인합니다.

---

## 내부 원리와 제작 기법

### 순수 시간 함수 파이프라인

1. **무의존 초기화 & 분석**: `scripts/new_project.sh`로 프로젝트를 생성하고 `scripts/analyze_media.py`로 BPM, RMS, 감정 곡선(`analysis/mood_timeline.json`)을 추출합니다.
2. **스토리보드 & 캐릭터 확정**: `STORYBOARD.md`와 `--character-sheet`로 연출과 조형을 확정합니다.
3. **무상태 씬 (`src/scenes/act1..act4.js`)**: `window.StorybookTimeline.shots([...])`에 순수 함수 `fn(ctx, t, lt, dur)`를 등록합니다. 30초 이상은 [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md)의 5역할 병렬 파이프라인을 사용합니다.
4. **QA & 병렬 렌더 (`scripts/render.mjs`)**: Node.js 22 네이티브 WebSocket CDP로 Headless Chrome을 제어해 `window.renderFrame(t)`를 호출하고 `30 fps` MP4 / GIF를 출력합니다(`--workers 4`).

### 오프스크린 무결점 흰색 스티커 테두리 (`drawAsSticker`)

부위별로 흰 테두리를 그리면 팔·목도리·머리카락 경계에 이음선이 생깁니다. 대신 `480×480` 오프스크린 캔버스에서 3단계로 합성합니다:
1. 컬러 캐릭터를 `stickerSrc`에 그립니다.
2. `stickerMask`에 `source-in`으로 따뜻한 미백색(`#f8f5ee`) 실루엣을 생성합니다.
3. 부드러운 그림자 뒤 원주 **20개 각도**로 `borderPx`(`5–6.5 px`, `depth`별 조정)만큼 오프셋 스탬핑하고 원본 컬러를 올립니다.

### 컷페이퍼 레이어 & 선택형 2×2 퍼즐

찢은 종이 언덕/파도(`drawTornLayer`), 하늘 찢기 전환(`drawPaperSkyPeel`), 폴라로이드(`drawPolaroidFrame`), 풍등 가사(`drawLanternLyrics`), 분할선(`drawSplitSeam`)을 제공합니다. 2×2 퍼즐은 흩어진 추억을 맞추는 가사에 적합할 때만 선택적으로 사용합니다.

---

## 2.5등신 치비 캐릭터 시스템 & 자막

![2.5등신 치비 리깅 v2 — 13표정·14포즈·맞춤 의상과 소품](assets/demos/storybook-character-sheet.png)

| 항목 | 내장 옵션 | 서사 역할 |
| --- | --- | --- |
| **4시점 & 연기** | `front`, `q`, `side`, `back` + `turn()`, `emotions()`, `jump()`, 접지 그림자 | 측면 달리기, 3/4 마주 보기, 자연스러운 깜빡임 |
| **13표정** | `smile`, `happy`, `excited`, `love`, `shy`, `dot`, `sad`, `teary`, `cry`, `surprised`, `sing`, `pout`, `closed` | 2~4초마다 살아 움직이는 감정 변화 |
| **14포즈** | `stand`, `walk`, `run`, `jump`, `dance`, `wave`, `point`, `reach`, `kneel`, `sit`, `bike`, `kite`, `umbrella`, `hug` + `beatBounce` | 비트 점프, 추격, 우산, 듀엣 동작 |
| **6의상 & 6헤어** | `coat`, `summer_dress`, `hoodie`, `school`, `jacket`, `tee` / `short`, `spiky`, `long`, `ponytail`, `bob`, `twin_tails` | 계절·장르별 맞춤 코디 |
| **7모자 & 9소품** | `bow`, `flower`, `sunhat`, `cap`, `headphones`, `crown`, `beanie` / `guitar`, `balloon`, `bouquet`, `umbrella`, `lantern`, `mic`, `phone`, `suitcase`, `shell` | 가사 모티프 즉각 시각화 |

- **자막 (`src/bilingual_climax.js`)**: `q_tiles`(종이 타일 + 마스킹 테이프)와 `poetry_washi`(반투명 종이 리본).
- **클라이맥스**: `drawClimaxImpact`(비트 연동 스티커 대문자)와 `drawClimaxPoetry`(풍등·종이비행기·노을 연출).

---

## 요구 사항 & CLI 워크플로

- Bash, Node.js `>= 22`, Chrome/Chromium(`CHROME_BIN`), FFmpeg(`FFMPEG_BIN`), Python 3 + `numpy` + `pillow`
- **외부 JS 의존성: 없음** (100% 오프라인 실행)

```bash
bash scripts/new_project.sh ./my-storybook-mv
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-storybook-mv/analysis

# 캐릭터 시트 & 픽셀 QA
node scripts/render.mjs --project ./my-storybook-mv --character-sheet
node scripts/render.mjs --project ./my-storybook-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --silhouette --nosub --duration 15 --out ./my-storybook-mv/audit_silhouette.png
node scripts/render.mjs --project ./my-storybook-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-storybook-mv/strip_nodecor.png
node scripts/render.mjs --project ./my-storybook-mv --metrics --audio-map --fps 4 --duration 15

# 최종 30fps MP4 / GIF
node scripts/render.mjs --project ./my-storybook-mv --video --workers 4 --duration 15 --fps 30 --audio ./song.mp3
node scripts/render.mjs --project ./my-storybook-mv --gif --duration 15
```

---

## 스킬 구조 맵

```text
skills/storybook-chibi-mv/
├── SKILL.md                           # 에이전트 진입점, 4+1 불변 규칙 및 중단 경계
├── README.md (_zh / _ja / _ko / _es)  # 사용자·에이전트 가이드
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, chibi-character-bible, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/                            # demos/ 및 template/ (STORYBOOK_GUIDE.md, studio.html, src/)
```

> **라이선스**: `vibe-video-skills` 소속, `MIT` 라이선스 (Copyright (c) 2026 大耳朵土匪).
