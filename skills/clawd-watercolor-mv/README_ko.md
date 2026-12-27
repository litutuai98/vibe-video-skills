<div align="center">

# `clawd-watercolor-mv`

**손그림 수채화·보일링 잉크 MV 스킬 (`p5.js` + `p5.brush`, `1920×1080`) — 10종 수채화 컬러웨이, 31가지 감정 연기, 5방향 키 뷰, 통합 이중 언어 타이포그래피, 픽셀 반증 QA.**

[← `vibe-video-skills`로 돌아가기](../../README_ko.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 무엇을 만드나요

`clawd-watercolor-mv`는 코딩 에이전트가 동영상 확산 모델 없이 순수 JavaScript만으로 `1920×1080` 손그림 수채화·잉크 뮤직비디오를 제작하도록 돕는 스킬입니다. 모든 프레임은 `renderAt(t)`로 시각 `t`에서 결정론적으로 계산되며, 자동 시각 QA를 통과한 뒤 병렬 Headless Chrome과 FFmpeg로 원곡 오디오 포함 MP4를 출력합니다.

| 애니메이션 미리보기 (`10fps` GIF) | 3막 멀티씬 컨택트 시트 |
| :---: | :---: |
| ![Clawd 수채화 데모](assets/demos/clawd-watercolor-demo.gif) | ![Clawd 수채화 멀티씬](assets/demos/clawd-watercolor-scenes.png) |
| **`1920×1080` WebGL + Canvas 2D 합성** · 불투명 `wash` 전경, 12 fps 보일링 `'ink'` 선, 코튼 수채화지 질감, 감정 연동 이중 언어 자막 | **3막 감정 아크** · 비 오는 밤 기차역 도입 → 비트 동기화 가사 클라이맥스 폭발 → 따뜻한 별밤 엔딩 |

---

## 호출 방법

### 사용자용

1. **스킬 등록**:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/clawd-watercolor-mv ~/.claude/skills/clawd-watercolor-mv
   # Codex는 ~/.codex/skills/, 공용은 ~/.agents/skills/
   ```
2. **프롬프트 예시** (곡 URL, 곡 제목 또는 로컬 오디오만 전달하면 되며 가사 파일은 필요 없습니다):
   > `$clawd-watercolor-mv`로 `[곡 URL 또는 ./song.mp3]`의 20초 수채화 MV를 만들어 줘. 비 오는 밤 기차역에서 잔잔하게 시작해 후렴에서 비트에 맞춘 가사가 터지고 따뜻한 별밤으로 마무리해 줘.

### 코딩 에이전트용

먼저 [`SKILL.md`](SKILL.md)를 읽고 **4+1 핵심 불변 규칙**을 준수합니다:

1. **원곡·가사 게이트**: 정확한 곡과 가사를 확인하고 `scripts/analyze_media.py`를 실행합니다. 실제 곡의 원곡 오디오 대신 합성 음악을 임의 대체하지 않습니다.
2. **연출 코어 (`references/directing-core.md` + `references/identity.md`)**: 코딩 전에 필수 표 3종(`0–3s Attention Contract`, `SET-PIECE SCORE`, `ENERGY LEDGER`)을 포함한 `STORYBOARD.md`를 작성하고 `src/config.js`, `src/shared_world.js`, `src/lyrics.js`를 고정합니다.
3. **단일 읽기 초점 (`references/text-system.md`)**: `SubtitleBus`(`LYRICS_CONFIG.autoDedupe = true`)로 하단 자막과 `CLIMAX_EVENTS` / `StoryFX.drawWorldText` 중복을 차단합니다. 캐릭터 발끝은 `y < 890` 위로 유지합니다.
4. **수채화 기법 및 접지 물리 (`references/art-direction.md` + `references/p5-brush-craft.md`)**: `organicPoly`, `wobbleLine`, `parallaxX`, `drawForegroundPass`, `drawLightPool`, `applyLightResponse`, `clawdAnchors` + `anchorTo()`, `sampleTrajectory` / `handoff()`를 사용하고 정적 레이어마다 고유 `boilSeed(key)`를 호출합니다.
5. **픽셀 반증 QA (`references/lyric-sync-qa.md`)**: `--mobile-360 --feed-card`, `--auto-shots`, `--silhouette`, `--no-decor`, `--sub-boxes`, `--metrics --audio-map`과 연속 MP4 재생을 모두 검수한 뒤 전달합니다.

---

## 내부 원리와 제작 기법

### 순수 시간 함수 파이프라인

1. **스캐폴드 & 오디오 분석**: `scripts/new_project.sh`가 템플릿을 생성하고 `p5` + `p5.brush`를 로컬 설치합니다. `scripts/analyze_media.py`가 BPM, RMS 에너지, Russell 감정 곡선(`analysis/mood_timeline.json`)을 추출합니다.
2. **스토리보드 & 공유 계약**: `STORYBOARD.md`로 각 구간의 리듬과 감정 표현을 정한 뒤 `src/config.js`, `src/shared_world.js`, `src/lyrics.js`를 잠급니다.
3. **무상태 씬 모듈 (`src/scenes/act1..act4.js`)**: 각 샷은 `shots([...])`에 등록하는 순수 함수 `fn(t, lt, dur)`입니다. 프레임 간 상태가 없어 국소 수정과 임의 시점 탐색이 자유롭습니다.
4. **QA & 병렬 렌더 (`scripts/render.mjs`)**: Node.js 22 네이티브 WebSocket CDP로 Headless Chrome을 제어해 `renderAt(t)`를 실행하고, FFmpeg로 최종 MP4/GIF를 출력합니다(`--workers 4`). 30초 이상은 [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md)의 5역할 병렬 파이프라인을 사용합니다.

### 수채화 & 보일링 잉크 기법 (`p5.js` + `p5.brush`)

- **선명한 전경 + 부드러운 배경**: 주인공과 핵심 소품은 불투명 `brush.wash()` + 선명한 `'ink'` 외곽선(`paint()`)을 써서 야경에서도 탁해지지 않으며, 하늘과 배경은 반투명 `brush.fill()`로 번지게 그립니다.
- **코튼 수채화지 질감**: `core.js`가 따뜻한 종이 바탕을 깔고 합성 단계에서 절차적 종이 결을 `multiply`로 얹습니다.
- **가산 발광 (`glow()`)**: 가로등·별·조명은 가산 혼합 `glow()`를 사용해 파란 배경 위 노란 빛이 탁한 녹색으로 변하는 현상을 방지합니다.
- **독립 12 fps 보일링 (`boilSeed(key)`)**: `BOIL = 12` fps로 손그림 특유의 미세한 떨림을 주며 정적 레이어별 시드 분리로 배경 안정성을 지킵니다.

---

## 캐릭터·시점·감정 라이브러리

### 10가지 수채화 컬러웨이 & `cast()` 프리셋

`src/clawd.js`는 **10종 수채화 팔레트**, **12종 `cast()` 프리셋**, 임의 HEX 자동 명암 계산, 체형 비율(`sx` / `sy`)을 제공합니다(`--character-sheet --loop=variants`로 확인).

![10가지 수채화 컬러웨이·프리셋·다중 캐릭터 시트](assets/template/docs/variants.jpg)

| 컬러 키 | 기준 HEX | 분위기 & 역할 | 프리셋 (`cast(...)`) |
| --- | --- | --- | --- |
| **`clay`** | `#D97757` | 클래식 테라코타 마스코트(기본) | `cast('classic')` |
| **`pink`** | `#EC8CA5` | 사쿠라 핑크 — 로맨틱 듀엣·팝 주연 | `cast('sakura')` (리본) |
| **`peach`** | `#F2A07B` | 피치 코랄 — 밝은 일상·청춘 서사 | `cast('peach')` (꽃) |
| **`gold`** | `#EBB94E` | 허니 골드 — 경쾌한 후렴 리드 | `cast('sunny')` (왕관) |
| **`mint`** | `#7DC29E` | 민트 — Lo-Fi·DJ·여름 트랙 | `cast('mint')` (헤드폰) |
| **`sky`** | `#7CB4E2` | 스카이 블루 — 몽환 발라드·별밤 | `cast('sky')` (천사 링) |
| **`lavender`** | `#A78BD6` | 라벤더 — 밤의 마법·신스팝 | `cast('lavender')` (마법사 모자) |
| **`cream`** | `#F2E5CF` | 스노우 크림 — 겨울·고양이 파트너 | `cast('snow')` (고양이 귀/수염) |
| **`berry`** | `#DC5F6E` | 베리 레드 — 록·에너지 넘치는 밴드 | `cast('berry')` (비니) |
| **`charcoal`** | `#5A5872` | 차콜 — 재즈·누아르·심야 분위기 | `cast('noir')` (페도라) |

```js
// 듀엣 예시: 클래식 테라코타 + 사쿠라 핑크
clawd(780, 820, 26, { ...emotions(lt, keysA), color: 'clay', view: 'q' });
clawd(1140, 820, 26, { ...emotions(lt, keysB), ...cast('sakura'), view: 'q', flip: true });
```

### 5방향 키 뷰·샷 스케일 `u`·액세서리

순수 **플랫 2D 모델링**(`10u × 8u`). 5개 시점(`front`, `q`, `side`, `qback`, `back` + `flip`), 샷 스케일(와이드 `10–16`, 미디엄 `20–28`, 클로즈업 `40–70`, 익스트림 `90+`), 12종 비트 댄스, 15종 모자, 3종 얼굴 소품, `draw()` / `armL()` / `armR()` 소품 훅을 지원합니다.

![5방향 뷰·동작 보조·15종 모자 시트](assets/template/docs/views.jpg)

### 31가지 감정 연기 라이브러리

`emotions(t, keys)`가 예비 동작(눈 찡그림)→표정 전환→반응→색조 페이드를 `PROJECT.bpm`에 맞춰 자연스럽게 보간합니다(Joy 9 / Sly 4 / Low 5 / Hot 4 / Alarm 5 / Mind 4).

![31가지 감정 모델 시트](assets/template/docs/emotions.jpg)

### 이중 언어 자막 & 클라이맥스 FX

- **3종 자막 스타일 (`src/bilingual_karaoke.js`)**: `q_sticker`, `ink_ribbon`(빨간 펜 `pun` 지원), `poetry_float`.
- **2종 클라이맥스 (`src/climax_fx.js`)**: 고에너지 곡용 `ClimaxFX.climaxImpact`(원곡 핵심 가사 비트 팝업 + 집중선)와 발라드용 `ClimaxFX.climaxPoetry`(시각 은유 + 부드러운 시구).

---

## 요구 사항 & CLI 워크플로

- Bash, Node.js `>= 22`, Chrome/Chromium(`CHROME_BIN`), FFmpeg(`FFMPEG_BIN`), Python 3 + `numpy` + `pillow`
- 프로젝트 로컬 npm 패키지(`new_project.sh` 자동 설치): `p5` (LGPL-2.1), `p5.brush` (MIT)

```bash
bash scripts/new_project.sh ./my-clawd-mv
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-clawd-mv/analysis

# 픽셀 반증 QA
node scripts/render.mjs --project ./my-clawd-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --silhouette --nosub --duration 12 --out ./my-clawd-mv/audit_silhouette.jpg
node scripts/render.mjs --project ./my-clawd-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-clawd-mv/strip_nodecor.jpg
node scripts/render.mjs --project ./my-clawd-mv --metrics --audio-map --fps 4 --duration 12

# 최종 MP4 / GIF 렌더링
node scripts/render.mjs --project ./my-clawd-mv --video --workers 4 --duration 12 --fps 24 --audio ./song.mp3
node scripts/render.mjs --project ./my-clawd-mv --gif --duration 12
```

---

## 스킬 구조 맵

```text
skills/clawd-watercolor-mv/
├── SKILL.md                           # 에이전트 진입점, 4+1 불변 규칙 및 중단 경계
├── README.md (_zh / _ja / _ko / _es)  # 사용자·에이전트 가이드
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, p5-brush-craft, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/                            # demos/ 및 template/ (ANIMATION_GUIDE.md, studio.html, src/, docs/)
```

> **비공식 헌정 및 라이선스**: `vibe-video-skills` 소속으로 `MIT` 라이선스가 적용됩니다(Copyright (c) 2026 大耳朵土匪). `clawd-watercolor-mv`는 독립적인 비공식 팬 스타일 수채화 마스코트 애니메이션 재현이며 Anthropic, PBC와 무관합니다.
