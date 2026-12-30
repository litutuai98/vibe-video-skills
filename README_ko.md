<div align="center">

# Vibe Video Skills · AI 뮤직비디오 생성기

**Codex 또는 Claude Code로 노래 한 곡을 애니메이션 뮤직비디오로 만들어 보세요. 일곱 가지 스타일 중 하나를 선택하면 스토리보드와 편집 가능한 JavaScript 애니메이션 프로젝트가 생성되고, 로컬에서 MP4로 렌더링됩니다.**

[English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933.svg)](https://nodejs.org/)
[![Renderer](https://img.shields.io/badge/Renderer-Headless%20Chrome%20%2B%20FFmpeg-blue.svg)](https://ffmpeg.org/)

</div>

> `$clawd-watercolor-mv` (또는 아래 원하는 스킬)로 `[곡 링크 또는 로컬 오디오]`의 MV를 만들어 주세요.

**하나의 차창, 네 가지 작별.** 《小镇姑娘》 11.48초 지점에서 한 줄 드로잉은 펜 끝으로 눈물을 그리고, 수묵화는 유리창에 빗줄기를 남기며, 종이 글자 콜라주는 가사로 얼굴을 감싸고, 픽셀 여행은 창 너머로 손을 뻗습니다. 네 작품 모두 같은 31.08초 녹음에 맞춰 JavaScript로 한 프레임씩 그렸습니다.

<div align="center">

[![왼쪽 위부터 시계 방향으로 한 줄 드로잉, 수묵 두루마리, 픽셀 여행, 종이 글자 콜라주](assets/demos/four-styles-demo.gif)](assets/examples/05_xiaozhen_guniang__four-styles.mp4)

**[네 화면 비교 전체 영상 · 1080p MP4 · 무음](assets/examples/05_xiaozhen_guniang__four-styles.mp4)** · [프로젝트와 자막](projects/05_xiaozhen_shared/README.md) · [동기화 검사](projects/05_xiaozhen_shared/checks.json)

</div>

> 로컬에서 비교하려면 [`projects/05_xiaozhen_shared/index.html`](projects/05_xiaozhen_shared/index.html)을 브라우저로 열어 `1–4` 키로 같은 시점의 다른 버전을 전환하세요(`0`은 4분할 복귀).

---

## 일곱 가지 스타일 한눈에 보기 (인기·범용 순)

가장 자주 쓰이는 MV 스타일을 앞쪽에 배치했습니다. **모든 스타일에 움직이는 GIF 미리보기**가 포함됩니다. GIF를 클릭하면 전체 데모를, 스킬 이름을 클릭하면 `SKILL.md`를 확인할 수 있습니다.

| GIF 미리보기 | 스타일 해설 & 어울리는 곡 | 렌더링 엔진 | 스킬 & 예시 |
| :---: | --- | --- | --- |
| [<img src="skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif" width="260" alt="수채화와 잉크">](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) | **1. 수채화와 잉크**<br>코튼지 수채화 번짐과 12 fps 보일링 잉크 선. `10`종 컬러·`31`감정·`5`시점 마스코트가 후렴에 맞춰 연기합니다. **어울리는 곡:** 팝 후렴, 발라드, 몽환적 분위기. | `p5.js` WebGL + `p5.brush`<br>`1920×1080` | [`clawd-watercolor-mv`](skills/clawd-watercolor-mv/SKILL.md)<br>[가이드](skills/clawd-watercolor-mv/README_ko.md) · [GIF](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) |
| [<img src="skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif" width="260" alt="종이 그림책">](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) | **2. 종이 그림책**<br>흰 테두리 다이컷 스티커 캐릭터(`2.5`등신, `13`표정, `14`포즈)가 겹겹이 찢은 종이 무대에서 연기합니다. **어울리는 곡:** 듀엣, 일상, 추억, 이별. | 순수 Canvas 2D<br>`1280×720` | [`storybook-chibi-mv`](skills/storybook-chibi-mv/SKILL.md)<br>[가이드](skills/storybook-chibi-mv/README_ko.md) · [GIF](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) |
| [<img src="assets/demos/desktop-os-demo.gif" width="260" alt="픽셀 데스크톱">](assets/demos/desktop-os-demo.gif) | **3. 픽셀 데스크톱**<br>macOS 스타일 반투명 창, 차콜 CLI 터미널, 위젯, 편지지, 커서가 이야기를 이끌고 픽셀 캐릭터가 UI 경계를 걷습니다. **어울리는 곡:** 채팅, 이메일, 디지털 기억. | 순수 Canvas 2D<br>`1280×720` | [`desktop-os-mv`](skills/desktop-os-mv/SKILL.md)<br>[가이드](skills/desktop-os-mv/README_ko.md) · [GIF](assets/demos/desktop-os-demo.gif) |
| [<img src="assets/demos/pixel-journey-mv.gif" width="260" alt="픽셀 여행">](assets/demos/pixel-journey-mv.mp4) | **4. 픽셀 여행**<br>레트로 RPG 픽셀 세계(`320×180` 4배 정수 확대). 거리와 역에서 추격·손짓·시선 이동을 연출합니다. **어울리는 곡:** 여행, 모험, 공간 이동이 중요한 서사. | 순수 Canvas 2D<br>`1280×720` | [`pixel-journey-mv`](skills/pixel-journey-mv/SKILL.md)<br>[데모 MP4](assets/demos/pixel-journey-mv.mp4) · [곡 MP4](assets/examples/05_xiaozhen_guniang__pixel-journey-mv.mp4) · [JS](projects/05_xiaozhen_guniang__pixel-journey-mv/src/art.js) |
| [<img src="assets/demos/paper-type-mv.gif" width="260" alt="종이 글자 콜라주">](assets/demos/paper-type-mv.mp4) | **5. 종이 글자 콜라주**<br>박자에 맞는 핵심 단어를 가장 큰 찢은 종이 글자로 띄우고 티켓·움직이는 사진으로 화면을 잇습니다. **어울리는 곡:** 강한 훅, 리릭 비디오, 여행 스크랩. | 순수 Canvas 2D<br>`1280×720` | [`paper-type-mv`](skills/paper-type-mv/SKILL.md)<br>[데모 MP4](assets/demos/paper-type-mv.mp4) · [곡 MP4](assets/examples/05_xiaozhen_guniang__paper-type-mv.mp4) · [JS](projects/05_xiaozhen_guniang__paper-type-mv/src/art.js) |
| [<img src="assets/demos/ink-scroll-mv.gif" width="260" alt="수묵 두루마리">](assets/demos/ink-scroll-mv.mp4) | **6. 수묵 두루마리**<br>먹의 농담으로 원근 산수와 나룻배, 낙관, 세로 가사를 여백 속에 펼칩니다. **어울리는 곡:** 동양풍, 포크, 고향과 그리움. | 순수 Canvas 2D<br>`1280×720` | [`ink-scroll-mv`](skills/ink-scroll-mv/SKILL.md)<br>[데모 MP4](assets/demos/ink-scroll-mv.mp4) · [곡 MP4](assets/examples/05_xiaozhen_guniang__ink-scroll-mv.mp4) · [JS](projects/05_xiaozhen_guniang__ink-scroll-mv/src/art.js) |
| [<img src="assets/demos/single-line-mv.gif" width="260" alt="한 줄 드로잉">](assets/demos/single-line-mv.mp4) | **7. 한 줄 드로잉**<br>펜을 떼지 않고 SVG 호 길이를 따라 지붕→시계→인물로 이어지는 미니멀 선화. **어울리는 곡:** 잔잔하고 절제된 발라드. | Canvas 2D + SVG 경로 길이<br>`1280×720` | [`single-line-mv`](skills/single-line-mv/SKILL.md)<br>[데모 MP4](assets/demos/single-line-mv.mp4) · [곡 MP4](assets/examples/05_xiaozhen_guniang__single-line-mv.mp4) · [JS](projects/05_xiaozhen_guniang__single-line-mv/src/art.js) |

<details>
<summary>《小镇姑娘》의 또 다른 3작품(수채화·그림책·데스크톱)을 3개 시점으로 비교</summary>

| 시간 | 수채화와 잉크 | 종이 그림책 | 픽셀 데스크톱 |
| :---: | :---: | :---: | :---: |
| **0:07** | [![종이배를 든 두 인물](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg) | [![편지가 나타남](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg) | [![픽셀 밤하늘 사진](assets/demos/xiaozhen/desktop-os-mv-07.jpg)](assets/demos/xiaozhen/desktop-os-mv-07.jpg) |
| **0:15** | [![별 인장 봉투](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg) | [![붉은 도장 편지](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg) | [![메일의 합격 통지서](assets/demos/xiaozhen/desktop-os-mv-15.jpg)](assets/demos/xiaozhen/desktop-os-mv-15.jpg) |
| **0:23** | [![멀어지는 종이배](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg) | [![버스 옆에서 뻗은 손](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg) | [![파일 드래그](assets/demos/xiaozhen/desktop-os-mv-23.jpg)](assets/demos/xiaozhen/desktop-os-mv-23.jpg) |

</details>

---

## 스타일 선택 가이드

- **종이 그림책 vs 종이 글자 콜라주**: 그림책은 **캐릭터 연기**, 종이 글자는 **타이포그래피와 지면 구성**이 중심입니다.
- **픽셀 데스크톱 vs 픽셀 여행**: 데스크톱은 **컴퓨터 화면 UI 안**, 픽셀 여행은 **캐릭터가 사는 세상 안**으로 카메라를 둡니다.
- **수채화와 잉크 vs 수묵 두루마리**: 수채화는 다채로운 색감과 31종 감정 연기, 수묵은 먹의 농담·여백·세로 서체에 집중합니다.
- **한 줄 드로잉**: 끊어지지 않는 단일 선의 변형만으로 여운을 남깁니다.

상세 비교와 프롬프트 설계는 [`docs/style-guide.zh.md`](docs/style-guide.zh.md)(중국어)에서 볼 수 있습니다.

---

## 각 스타일은 어떤 기술로 만들어졌나요? (JavaScript / Node.js / Remotion?)

**한 줄 요약:** 현재 7개 스타일은 모두 **JavaScript + 브라우저 Canvas(순수 Canvas 2D 또는 `p5.js` WebGL + `p5.brush`) + Node.js + Headless Chrome + FFmpeg**로 구현됩니다. **Remotion, Three.js, 외부 이미지·영상 생성 AI는 사용하지 않습니다.**

| 계층 | 기술 | 역할 |
| --- | --- | --- |
| **애니메이션 로직** | **JavaScript** | `t = 프레임 번호 / fps` 순수 함수로 자세·카메라·자막 계산. |
| **프레임 그리기** | **HTML5 Canvas 2D** (6종) 또는 **`p5.js` + `p5.brush`** (수채화) | 픽셀 렌더링. `single-line-mv`는 SVG 호 길이, `pixel-journey-mv`는 보간 없는 4배 정수 확대 사용. |
| **프레임 캡처** | **Node.js 22+ & Headless Chrome (CDP)** | `scripts/render.mjs`가 네이티브 WebSocket CDP로 병렬 캡처(Puppeteer/Playwright 불필요). |
| **분석 & QA** | **Python 3 (`numpy` + `pillow`)** | 오디오 에너지/BPM 분석 및 컨택트 시트 생성. |
| **인코딩** | **FFmpeg** | 프레임 시퀀스와 원곡 오디오를 MP4 / GIF로 합성. |

> **왜 Remotion이 아닌가요?** 현재 7개 스타일은 별도 번들링 없이 가볍게 돌아가는 절차적 2D/회화 캔버스에 집중했기 때문입니다(7개 중 6개는 **npm 의존성 0개**). React/Remotion과 Three.js는 [로드맵](#로드맵)에 별도 스킬로 예정되어 있습니다.

| 스타일 그룹 | 편집 파일 | 캔버스 및 진입 함수 | 추가 npm 패키지 |
| --- | --- | --- | --- |
| **수채화와 잉크** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | `p5.js` WebGL + `p5.brush` · `1920×1080` · `renderAt(t)` | `p5`, `p5.brush` |
| **종이 그림책, 픽셀 데스크톱** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | 순수 Canvas 2D · `1280×720` · `renderFrame(t)` | 없음 |
| **픽셀 여행, 종이 글자, 수묵, 한 줄** | `src/score.js` (길이·가사·설정), `src/art.js` (씬 그리기) | 순수 Canvas 2D · `1280×720` · `renderFrame(t)` | 없음 |

```js
// Pixel Desktop act2.js#L45-L48 — 각 동작을 시간 t의 0→1 구간으로 제어
const writeP = seg(t, 4.42, 5.04); // 편지 쓰기
const insP   = seg(t, 4.96, 5.40); // 봉투에 넣기
const flapP  = seg(t, 5.40, 5.62); // 덮개 닫기
const sealP  = seg(t, 5.62, 5.82); // 붉은 인장 찍기
```

---

## 사용 방법

### 1. 사전 준비

Bash, Node.js 22+, Chrome/Chromium, FFmpeg, Python 3을 준비하고 아래 패키지를 설치합니다:

```bash
python3 -m pip install numpy pillow
```

### 2. 일곱 개 스킬 한 번에 등록하기

```bash
dest="$HOME/.agents/skills"   # Claude Code는 dest="$HOME/.claude/skills"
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

### 3. 에이전트에게 요청하기 (가사 파일 불필요)

`$스킬명`과 **곡 링크·곡 제목 또는 로컬 오디오**만 전달하세요(가사 파일은 따로 주지 않아도 됩니다):

- > `$clawd-watercolor-mv`로 `[곡 링크 또는 ./song.mp3]`의 20초 수채화 MV를 만들어 줘. 비 오는 역에서 시작해 후렴에서 가사가 터지고 별밤으로 마무리해 줘.
- > `$storybook-chibi-mv`로 `[곡 링크 또는 ./song.mp3]`의 그림책 MV를 만들어 줘. 코트를 입은 두 인물이 길 건너에서 마주 보고 마지막에 풍등이 떠오르게 해 줘.
- > `$pixel-journey-mv`로 `[곡 링크 또는 ./song.mp3]`의 픽셀 MV를 만들어 줘. 해 질 녘 항구를 배경으로 후렴이 반복될 때마다 구도를 바꿔 줘.

### 4. 12초 무음 데모로 동작 확인

```bash
S=skills/pixel-journey-mv
P=./pixel-demo
bash "$S/scripts/new_project.sh" "$P"
node "$S/scripts/render.mjs" --project "$P" --duration 12 --video --fps 24 --workers 2
```

`pixel-demo/out/final.mp4`를 열거나 `pixel-demo/studio.html`을 브라우저에서 바로 탐색할 수 있습니다. 내보내기 전 QA 명령:

```bash
node "$S/scripts/render.mjs" --project "$P" --duration 12 --auto-shots --mobile-360
node "$S/scripts/render.mjs" --project "$P" --duration 12 --strip=3.5:4.1 --no-decor
```

---

## 로드맵

- `remotion-explainer-mv` — React / Remotion 키네틱 타이포그래피 및 설명 영상
- `threejs-cgs-reel` — Three.js / WebGL 셰이더 절차적 3D 음악 비주얼라이저
- `paper-cut-drama` — 다층 시차 종이극장 애니메이션

## 추천 오픈소스 프로젝트

아래 프로젝트들은 본 저장소의 기여물이 아닌 **독립적인 커뮤니티 오픈소스**입니다. 코드 기반 영상 제작과 설명 영상 분야에서 참고할 만한 훌륭한 레퍼런스입니다:

| 분류 | 프로젝트 | 특징 및 기술 스택 |
| --- | --- | --- |
| **선구적 코드 드로잉 MV** | [`JohnHeibel/PDoomVideo`](https://github.com/JohnHeibel/PDoomVideo) | 화제의 코드 제작 뮤직비디오 *"I'm Upping My P(doom)"* 원본 소스. 순수 시간 함수 `p5.js` + `p5.brush`, Headless Chrome, FFmpeg 및 `STORYBOARD.md` / `ANIMATION_GUIDE.md` 워크플로 사례. |
| **멀티 스타일 Canvas 스킬** | [`cth9191/animate`](https://github.com/cth9191/animate) | 단일 파일 HTML `<canvas>` 애니메이션 스킬(Playwright + FFmpeg). 3단계 확인 체크포인트, 7가지 내장 스타일(컷페이퍼·크로스해치·리소그래프·스케치북·수학·픽셀·아이소메트릭), 레퍼런스 기반 커스텀 스타일 생성, `faster-whisper` 음성 동기화 지원. |
| **보이스 스틱맨·설명 영상** | [`doorlessai/stickman-video-director`](https://github.com/doorlessai/stickman-video-director) | MIT 라이선스 에이전트 스킬. 대본·메모로 내레이션·자막·효과음이 포함된 `16:9` / `9:16` 1080p 영상을 20종 이상 스타일(스틱맨·화이트보드·레트로 CRT·픽셀 극장 등)로 로컬 제작. |
| **비디오 스킬 큐레이션 목록** | [`zhuyansen/awesome-claude-video-skills`](https://github.com/zhuyansen/awesome-claude-video-skills#type-story) | 코딩 에이전트용 영상 스킬을 스토리/애니메이션, 설명 영상, 모션 그래픽, 편집, 뮤직비디오 등으로 분류해 정리한 커뮤니티 디렉터리. |

---

## 감사의 글 및 라이선스

[`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase)(MIT) 및 [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills)(MIT)에서 영감을 받았습니다. 서드파티 고지는 [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md)를 참고하세요.

**[MIT License](LICENSE)** — Copyright (c) 2026 **大耳朵土匪**. 곡·음원 및 제3자 자료의 권한은 별도로 확인해 주세요.
