<div align="center">

# `storybook-chibi-mv`

**Skill de videoclips chibi estilo pegatina de cuento en papel en HTML5 Canvas 2D sin dependencias (`1280×720`) — personajes de 2.5 cabezas (`4` vistas, `13` emociones, `14` poses), borde blanco troquelado por capas, tipografía bilingüe y QA por píxeles.**

[← Volver a `vibe-video-skills`](../../README_es.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## Qué produce

`storybook-chibi-mv` guía a un agente de programación para crear videoclips `1280×720` con estética de papel recortado usando únicamente HTML5 Canvas 2D nativo — **sin dependencias npm** ni modelos de difusión de vídeo. Cada fotograma se calcula determinísticamente mediante `window.renderFrame(t)`, pasa hojas de personaje y QA visual, y se exporta en paralelo con Chrome Headless CDP + FFmpeg junto al audio original.

| Vista previa animada (GIF `10fps`) | Hoja de contacto multiescena (3 actos) |
| :---: | :---: |
| ![Demo Storybook Chibi](assets/demos/storybook-chibi-demo.gif) | ![Escenas Storybook Chibi](assets/demos/storybook-chibi-scenes.png) |
| **Canvas 2D nativo sin npm (`1280×720`)** · Grano de papel cálido, bordes blancos troquelados continuos, fichas de papel + cinta washi | **Narrativa multiescena** · Plano general → primeros planos expresivos → luz, clima y montaje 2×2 opcional |

---

## Cómo invocarlo

### Para usuarios

1. **Registra la skill:**
   ```bash
   ln -s /path/to/vibe-video-skills/skills/storybook-chibi-mv ~/.claude/skills/storybook-chibi-mv
   # O ~/.codex/skills/ o ~/.agents/skills/
   ```
2. **Ejemplo de prompt** (basta con la URL de la canción, el título o el archivo de audio; no necesitas aportar la letra):
   > Usa `$storybook-chibi-mv` para crear un MV de 15 segundos estilo cuento en papel con `[URL de la canción o ./song.mp3]`: dos personajes en abrigo mirándose a través de una calle lluviosa y farolillos elevándose en el estribillo.

### Para agentes de programación

Lee primero [`SKILL.md`](SKILL.md) y cumple las **invariantes 4+1**:

1. **Audio original y letra verificada:** Confirma pista y letra y ejecuta `scripts/analyze_media.py`. El MP4 final debe usar siempre el audio original local.
2. **Dirección y guion (`references/directing-core.md` + `references/identity.md`):** Redacta `STORYBOARD.md` con las 3 tablas obligatorias, fija `src/shared_world.js` y `src/lyrics.js`, y aprueba `--character-sheet` antes de programar escenas.
3. **Foco único de lectura (`references/text-system.md`):** Mantén `SubtitleBus` (`LYRICS_CONFIG.autoDedupe = true`) y deja los pies por encima de los subtítulos (`y < 605`).
4. **Papel recortado por profundidad (`references/art-direction.md` + `references/chibi-character-bible.md`):** Asigna `depth: 'fg' | 'mg' | 'bg'`, usa `parallaxX` / `drawForegroundPass` / `drawLightPool` / `applyLightResponse`, `anchors()` + `anchorTo()`, `actAfter()` y `sampleTrajectory()` / `handoff()`.
5. **QA falsable por píxeles (`references/lyric-sync-qa.md`):** Verifica `character_sheet.png`, `--mobile-360 --feed-card`, `--auto-shots`, `--silhouette`, `--no-decor`, `--sub-boxes`, `--metrics --audio-map` y el MP4 continuo antes de entregar.

---

## Cómo funciona por dentro

### Pipeline de función pura en el tiempo

1. **Andamiaje sin dependencias y análisis:** `scripts/new_project.sh` crea el proyecto; `scripts/analyze_media.py` extrae BPM, RMS y curvas emocionales en `analysis/mood_timeline.json`.
2. **Guion y bloqueo de reparto:** `STORYBOARD.md` y `--character-sheet` aseguran coherencia antes de animar.
3. **Escenas sin estado (`src/scenes/act1..act4.js`):** Funciones puras `fn(ctx, t, lt, dur)` registradas en `window.StorybookTimeline.shots([...])`. Para MVs `>= 30s`, consulta [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md).
4. **QA y render paralelo (`scripts/render.mjs`):** Node.js 22 controla Chrome Headless vía WebSocket CDP nativo, invoca `window.renderFrame(t)` y exporta MP4 a `30 fps` o GIF (`--workers 4`).

### Borde blanco troquelado sin costuras (`drawAsSticker`)

En lugar de perfilar extremidades sueltas, cada personaje se compone en 3 pasadas en un lienzo oculto `480×480`:
1. Pinta el personaje completo en color sobre `stickerSrc`.
2. Genera una silueta crema (`#f8f5ee`) en `stickerMask` con `source-in`.
3. Estampa `stickerMask` con sombra suave en **20 ángulos** a radio `borderPx` (`5–6.5 px`, según `depth`) y superpone el dibujo a color.

### Capas de papel y puzle 2×2 opcional

Incluye colinas y olas de papel rasgado (`drawTornLayer`), cielo rasgado (`drawPaperSkyPeel`), Polaroid (`drawPolaroidFrame`), farolillos con letra (`drawLanternLyrics`) y pantalla dividida (`drawSplitSeam`). El puzle 2×2 solo se usa cuando la letra evoca recomponer recuerdos.

---

## Sistema chibi 2.5 cabezas y tipografía

![Rig Chibi v2 — 13 emociones, 14 poses, vestuario y accesorios](assets/demos/storybook-character-sheet.png)

| Dimensión | Opciones integradas | Función narrativa |
| --- | --- | --- |
| **4 vistas y actuación** | `front`, `q`, `side`, `back` + `turn()`, `emotions()`, `jump()`, sombras | Carreras de perfil, diálogos en 3/4 y parpadeo natural |
| **13 emociones** | `smile`, `happy`, `excited`, `love`, `shy`, `dot`, `sad`, `teary`, `cry`, `surprised`, `sing`, `pout`, `closed` | Progresión expresiva cada 2–4 s |
| **14 poses** | `stand`, `walk`, `run`, `jump`, `dance`, `wave`, `point`, `reach`, `kneel`, `sit`, `bike`, `kite`, `umbrella`, `hug` + `beatBounce` | Saltos al compás, persecuciones y duetos |
| **6 atuendos y 6 peinados** | `coat`, `summer_dress`, `hoodie`, `school`, `jacket`, `tee` / `short`, `spiky`, `long`, `ponytail`, `bob`, `twin_tails` | Vestuario adaptado a estación y género |
| **7 gorros y 9 accesorios** | `bow`, `flower`, `sunhat`, `cap`, `headphones`, `crown`, `beanie` / `guitar`, `balloon`, `bouquet`, `umbrella`, `lantern`, `mic`, `phone`, `suitcase`, `shell` | Siluetas memorables y guiños líricos |

- **Subtítulos (`src/bilingual_climax.js`):** `q_tiles` (fichas de papel + cinta washi) y `poetry_washi` (cinta translúcida poética).
- **Clímax:** `drawClimaxImpact` (palabras pegatina al compás) y `drawClimaxPoetry` (farolillos, aviones de papel y atardeceres).

---

## Requisitos y flujo CLI

- Bash, Node.js `>= 22`, Chrome/Chromium (`CHROME_BIN`), FFmpeg (`FFMPEG_BIN`), Python 3 + `numpy` + `pillow`
- **Dependencias JS externas:** **Ninguna** (100% offline)

```bash
bash scripts/new_project.sh ./my-storybook-mv
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-storybook-mv/analysis

# Hoja de personaje y QA por píxeles
node scripts/render.mjs --project ./my-storybook-mv --character-sheet
node scripts/render.mjs --project ./my-storybook-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --duration 15
node scripts/render.mjs --project ./my-storybook-mv --auto-shots --silhouette --nosub --duration 15 --out ./my-storybook-mv/audit_silhouette.png
node scripts/render.mjs --project ./my-storybook-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-storybook-mv/strip_nodecor.png
node scripts/render.mjs --project ./my-storybook-mv --metrics --audio-map --fps 4 --duration 15

# Exportación final 30fps MP4 / GIF
node scripts/render.mjs --project ./my-storybook-mv --video --workers 4 --duration 15 --fps 30 --audio ./song.mp3
node scripts/render.mjs --project ./my-storybook-mv --gif --duration 15
```

---

## Mapa de archivos de la skill

```text
skills/storybook-chibi-mv/
├── SKILL.md                           # Entrada para agentes, invariantes 4+1 y límites
├── README.md (+ _zh, _ja, _ko, _es)   # Guía para usuarios y agentes
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, chibi-character-bible, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/                            # demos/ y template/ (STORYBOOK_GUIDE.md, studio.html, src/)
```

> **Licencia:** Parte de `vibe-video-skills`, bajo licencia `MIT` (Copyright (c) 2026 大耳朵土匪).
