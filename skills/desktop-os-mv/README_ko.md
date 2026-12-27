<div align="center">

# `desktop-os-mv`

**무의존 HTML5 Canvas 2D macOS 스타일 픽셀 데스크톱 MV 스킬 (`1280×720`) — 차콜 CLI 터미널, 반투명 위젯, 종이 편지, 하드엣지 픽셀 스프라이트, 에디토리얼 키네틱 타이포그래피, 화면 밖 방 연출.**

[← `vibe-video-skills`로 돌아가기](../../README_ko.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## 무엇을 만드나요

`desktop-os-mv`는 **npm 의존성 없이** 순수 HTML5 Canvas 2D만으로 캐릭터의 동작에 반응하는 사실적인 macOS 스타일 데스크톱 MV(`1280×720`)를 제작하는 스킬입니다. 차콜 CLI 창이 무대가 되고, 가사 줄 위를 픽셀 캐릭터가 걸으며, 날씨 위젯이 맑은 하늘로 확장되고, 마지막엔 따뜻한 스탠드 조명 방의 노트북으로 화면이 물러납니다. 모든 프레임은 `window.renderFrame(t)`로 시간 `t`에서 결정론적으로 계산됩니다.

| 애니메이션 미리보기 (12초 무음 데모) | 같은 곡 스틸컷 (*小镇姑娘* · `0:07` / `0:15` / `0:23`) |
| :---: | :---: |
| ![픽셀 데스크톱 데모](../../assets/demos/desktop-os-demo.gif) | [![0:07](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg) [![0:15](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg) [![0:23](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg) |
| **무의존 순수 Canvas 2D (`1280×720`)** · macOS 반투명 UI, 차콜 CLI `#17171B`, 크라프트 봉투, 6창 그리드, 스탠드 조명 방 | **UI가 서사가 되는 연출** · 사진 뷰어 밤하늘 → 메일에서 `offer.pdf` 열기 → 파일 드래그로 이별 표현 |

---

## 호출 방법

### 사용자용

1. **스킬 등록**:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/desktop-os-mv ~/.claude/skills/desktop-os-mv
   # Codex는 ~/.codex/skills/, 공용은 ~/.agents/skills/
   ```
2. **프롬프트 예시** (곡 URL, 곡 제목 또는 로컬 오디오만 전달하면 되며 가사 파일은 필요 없습니다):
   > `$desktop-os-mv`로 `[곡 URL 또는 ./song.mp3]`의 데스크톱 MV를 만들어 줘. 늦은 밤 차콜 CLI 터미널에서 시작해 벌스에서 노을 바다와 편지로 이어지고, 후렴에서 6분할 창 그리드가 켜지며, 마지막엔 따뜻한 조명 방의 MacBook으로 빠져나오게 해 줘.

### 코딩 에이전트용

먼저 [`SKILL.md`](SKILL.md)를 읽고 **4+1 핵심 불변 규칙**과 **Anti-Childish 레드라인**을 준수합니다:

1. **원곡·타이밍 게이트**: `scripts/analyze_media.py`로 원곡·가사·비보컬 큐를 확인하고 최종 MP4는 반드시 원곡 오디오를 합칩니다.
2. **연출 코어 & 데스크톱 정체성 (`references/directing-core.md` + `references/identity.md`)**: 필수 표 3종을 포함한 `STORYBOARD.md`를 작성합니다. 같은 화면으로 돌아올 때는 반드시 인과 결과와 프레이밍을 모두 바꿉니다.
3. **단일 읽기 초점 (`references/text-system.md`)**: 각 가사 줄에 하나의 가시적 UI 캐리어를 지정하고 `autoDedupe`를 켠 상태로 360px 가독성을 검증합니다.
4. **라이브 서피스 계약 (`references/art-direction.md` + `references/desktop-os-craft.md`)**: 밀집 데스크 기준 주 창 면적 ~51%와 조용한 읽기 영역 1곳을 확보하고, 캐릭터 손발을 실시간 측정 경계(`topEdge` / `walkEdges`)에 결합하며 시계·진행 상태를 공유합니다.
5. **픽셀 반증 QA (`references/lyric-sync-qa.md`)**: `--character-sheet`, `--auto-shots`, `--mobile-360 --feed-card --sub-boxes`, `--silhouette`, `--strip --no-decor`, `--no-lyrics --nochar`, `--metrics --audio-map` 및 연속 재생을 검증합니다.

---

## 내부 원리와 아트 디렉션 (v4)

### 순수 시간 함수 & 라이브 서피스 기하

모든 동작은 정규화 구간 `seg(t, start, end)`(`0 → 1`)로 제어됩니다([`act2.js`](assets/template/src/scenes/act2.js#L45-L48) / [`os_chrome.js`](assets/template/src/os_chrome.js#L185)):

```js
const writeP = seg(t, 4.42, 5.04); // 줄 노트 편지 쓰기
const insP   = seg(t, 4.96, 5.40); // 크라프트 봉투에 넣기
const flapP  = seg(t, 5.40, 5.62); // 덮개 닫기
const sealP  = seg(t, 5.62, 5.82); // 붉은 봉랍 도장 찍기
```

각 UI 렌더 함수(`drawTerminal`, `drawWindow`, `drawDock`, `drawLyricRuns`, `drawCardMorph`)는 `{ x, y, w, h, screenRect, topEdge }`를 담은 **서피스 객체**를 반환해 캐릭터가 움직이는 경계 위에 정확히 서도록 보장합니다. 30초 이상은 [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md)의 5역할 병렬 워크플로를 사용합니다.

### 비주얼 기준 & 금지선

- **사실적인 Mac 크롬**: 다크 반투명 메뉴 막대, 구분선·활성 점이 있는 14아이콘 유리 Dock, 차콜 터미널 `#17171B`, 따뜻한 호박색 LED 스펙트럼.
- **위젯**: 전체 하늘로 모핑 가능한 날씨 카드, 60눈금 주황 초침 아날로그 시계, 픽셀 풍경 사진 카드, 딥와인 음악 카드.
- **절제된 14×11 픽셀 마스코트**: 직사각형 몸체·1셀 귀 탭·짧은 다리 4개·차콜 픽셀 눈·기본 `deadpan` 표정. 절제된 팔레트(`clay / ochre / sage / slate / cobalt / ivory / obsidian`). **볼터치·치비 비율·무지개 파스텔 금지.**
- **6종 에디토리얼 타이포 재질**: `editorial_serif`, `cutout_paper`, `accent_highlight`, `ink_stamp`, `pixel_block`, `mono_code` (한 줄 최대 2재질·2~3색, **기본 굵은 검정 만화 외곽선 금지**).
- **영화적 명암 대비**: 차콜 유리 → 노을 보라 바다 → 맑은 하늘 → 크림 편지지 → 따뜻한 스탠드 조명 방을 교차해 2초 이상 암전/평면 경고(`dark_void_warning`)를 0으로 유지합니다.

### 기본 내장 12초 무음 데모 (4막)

템플릿을 그대로 실행하면 곡·브랜드 참조 없는 오리지널 12초 데모가 출력됩니다: `0–3s` 차콜 CLI & 픽셀 군중 → `3–6s` 노을 픽셀 바다 & 봉투 → `6–9s` 맑은 하늘 6창 그리드 → `9–12s` 조명 방의 MacBook 화면에서 튀어나오는 픽셀 캐릭터. 실제 곡 제작 시 4막 전체를 새 스토리보드로 교체합니다.

---

## 요구 사항 & CLI 워크플로

- Bash, Node.js `>= 22`, Chrome/Chromium(`CHROME_BIN`), FFmpeg(`FFMPEG_BIN`), Python 3 + `numpy` + `pillow`
- **외부 JS 의존성: 없음**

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

실제 곡은 `python3 scripts/analyze_media.py --audio "$audio" --out "$project/analysis"` (LRC가 있을 때만 `--lyrics "$lyrics"` 추가) 실행 후 `node scripts/render.mjs --project "$project" --video --duration "$duration" --fps 30 --workers 4 --audio "$audio"`로 내보냅니다.

---

## 스킬 구조 맵

```text
skills/desktop-os-mv/
├── SKILL.md                           # 에이전트 진입점, 4+1 불변 규칙 및 레드라인
├── README.md (_zh / _ja / _ko / _es)  # 사용자·에이전트 가이드
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, desktop-os-craft, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/template/                   # DESKTOP_GUIDE.md, studio.html, src/
```

> **라이선스**: `vibe-video-skills` 소속, `MIT` 라이선스 (Copyright (c) 2026 大耳朵土匪).
