<div align="center">

# `clawd-watercolor-mv`

**Skill de videoclips en acuarela a mano y tinta vibrante (`p5.js` + `p5.brush`, `1920×1080`) — 10 paletas de color, 31 emociones actuadas, 5 vistas clave, tipografía bilingüe unificada y QA por píxeles.**

[← Volver a `vibe-video-skills`](../../README_es.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## Qué produce

`clawd-watercolor-mv` guía a un agente de programación para construir un videoclip completo `1920×1080` en acuarela y tinta únicamente en JavaScript, sin modelos de difusión de vídeo ni imagen. Cada fotograma se calcula de forma determinista mediante `renderAt(t)`, pasa auditorías visuales automáticas y se renderiza en paralelo con Chrome Headless + FFmpeg junto con el audio original.

| Vista previa animada (GIF `10fps`) | Hoja de contacto multiescena (3 actos) |
| :---: | :---: |
| ![Demo Acuarela Clawd](assets/demos/clawd-watercolor-demo.gif) | ![Escenas Acuarela Clawd](assets/demos/clawd-watercolor-scenes.png) |
| **Compuesto WebGL + Canvas 2D `1920×1080`** · Aguada opaca `wash` en primer plano, tinta `'ink'` vibrante a 12 fps, grano de papel algodón y letras bilingües | **Tres actos emocionales** · Estación lluviosa → explosión lírica al compás → cierre cálido bajo estrellas |

---

## Cómo invocarlo

### Para usuarios

1. **Registra la skill** en el directorio de skills de tu agente:
   ```bash
   ln -s /path/to/vibe-video-skills/skills/clawd-watercolor-mv ~/.claude/skills/clawd-watercolor-mv
   # O ~/.codex/skills/ o ~/.agents/skills/
   ```
2. **Ejemplo de prompt** (basta con la URL de la canción, el título o el archivo de audio; no necesitas aportar la letra):
   > Usa `$clawd-watercolor-mv` para crear un MV en acuarela de 20 segundos con `[URL de la canción o ./song.mp3]`. Empieza en una estación lluviosa, estalla en palabras líricas al compás en el estribillo y cierra bajo un cielo estrellado cálido.

### Para agentes de programación

Lee primero [`SKILL.md`](SKILL.md) y cumple las **invariantes 4+1**:

1. **Audio original y letra verificada:** Confirma pista y letra y ejecuta `scripts/analyze_media.py`. Nunca sustituyas un audio original faltante por música sintética.
2. **Dirección y guion (`references/directing-core.md` + `references/identity.md`):** Redacta `STORYBOARD.md` con las 3 tablas obligatorias (`0–3s Attention Contract`, `SET-PIECE SCORE`, `ENERGY LEDGER`) antes de programar, y fija `src/config.js`, `src/shared_world.js` y `src/lyrics.js`.
3. **Foco único de lectura (`references/text-system.md`):** Mantén `SubtitleBus` (`LYRICS_CONFIG.autoDedupe = true`) para evitar duplicar líneas entre subtítulos, `CLIMAX_EVENTS` y `StoryFX.drawWorldText`. Mantén los pies por encima de los subtítulos (`y < 890`).
4. **Oficio en acuarela y física (`references/art-direction.md` + `references/p5-brush-craft.md`):** Usa `organicPoly` / `wobbleLine`, `parallaxX`, `drawForegroundPass`, `drawLightPool`, `applyLightResponse`, `clawdAnchors` + `anchorTo()`, `sampleTrajectory` / `handoff()` y un `boilSeed(key)` único por capa estática.
5. **QA falsable por píxeles (`references/lyric-sync-qa.md`):** Revisa `--mobile-360 --feed-card`, `--auto-shots`, `--silhouette`, `--no-decor`, `--sub-boxes`, `--metrics --audio-map` y el MP4 continuo antes de entregar.

---

## Cómo funciona por dentro

### Pipeline de función pura en el tiempo

1. **Andamiaje y análisis:** `scripts/new_project.sh` crea el proyecto e instala `p5` + `p5.brush` localmente; `scripts/analyze_media.py` extrae BPM, energía RMS y curvas de emoción Russell en `analysis/mood_timeline.json`.
2. **Guion y contratos compartidos:** `STORYBOARD.md` define el ritmo y el tono de cada sección antes de escribir escenas.
3. **Escenas sin estado (`src/scenes/act1..act4.js`):** Cada plano es una función pura `fn(t, lt, dur)` registrada en `shots([...])`, permitiendo ediciones locales y salto instantáneo a cualquier segundo.
4. **QA y render paralelo (`scripts/render.mjs`):** Node.js 22 controla Chrome Headless por WebSocket CDP nativo, invoca `renderAt(t)` y exporta MP4/GIF vía FFmpeg (`--workers 4`). Para MVs `>= 30s`, consulta el flujo multiagente de 5 roles en [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md).

### Técnica de acuarela y tinta vibrante (`p5.js` + `p5.brush`)

- **Primer plano nítido, fondo suave:** Personajes y objetos clave usan `brush.wash()` opaco + contornos `'ink'` (`paint()`); cielos y atmósferas usan `brush.fill()` translúcido.
- **Papel de algodón real:** `core.js` coloca una base cálida y compone fibra procedimental con modo `multiply`.
- **Luz aditiva (`glow()`):** Farolas, estrellas y haces usan mezcla aditiva para evitar tonos verdosos turbios sobre cielos azules.
- **Vibración independiente a 12 fps (`boilSeed(key)`):** Semillas por capa estática para que el movimiento del personaje no altere el fondo.

---

## Sistema de personajes, vistas y emociones

### 10 paletas de acuarela y arquetipos `cast()`

`src/clawd.js` incluye **10 paletas calibradas**, **12 arquetipos `cast()`**, sombreado automático para cualquier HEX y variaciones de proporción (`sx` / `sy`). Inspección local con `--character-sheet --loop=variants`.

![10 paletas de acuarela, arquetipos y dúos](assets/template/docs/variants.jpg)

| Clave | Hex base | Carácter y rol | Preset (`cast(...)`) |
| --- | --- | --- | --- |
| **`clay`** | `#D97757` | Terracota clásico (por defecto) | `cast('classic')` |
| **`pink`** | `#EC8CA5` | Rosa sakura — duetos románticos, pop | `cast('sakura')` (lazo) |
| **`peach`** | `#F2A07B` | Melocotón coral — cotidiano y juvenil | `cast('peach')` (flor) |
| **`gold`** | `#EBB94E` | Dorado miel — estribillos alegres | `cast('sunny')` (corona) |
| **`mint`** | `#7DC29E` | Menta fresca — lo-fi, DJ, verano | `cast('mint')` (auriculares) |
| **`sky`** | `#7CB4E2` | Azul cielo — baladas y motivos celestes | `cast('sky')` (halo) |
| **`lavender`** | `#A78BD6` | Lavanda — magia nocturna, synth-pop | `cast('lavender')` (sombrero mágico) |
| **`cream`** | `#F2E5CF` | Crema nieve — invierno, compañero felino | `cast('snow')` (orejas de gato) |
| **`berry`** | `#DC5F6E` | Rojo fresa — rock, energía rebelde | `cast('berry')` (gorro) |
| **`charcoal`** | `#5A5872` | Pizarra nocturna — jazz, noir | `cast('noir')` (fedora) |

```js
// Dueto romántico: terracota clásico + rosa sakura
clawd(780, 820, 26, { ...emotions(lt, keysA), color: 'clay', view: 'q' });
clawd(1140, 820, 26, { ...emotions(lt, keysB), ...cast('sakura'), view: 'q', flip: true });
```

### 5 vistas clave, escalas `u` y accesorios

Modelado estrictamente **2D plano** (`10u × 8u`). Incluye 5 vistas (`front`, `q`, `side`, `qback`, `back` + `flip`), escalas de plano (general `10–16`, medio `20–28`, primer plano `40–70`, extremo `90+`), 12 bailes al compás, 15 sombreros, 3 accesorios faciales y ganchos `draw()` / `armL()` / `armR()`.

![5 vistas clave, movimiento y 15 sombreros](assets/template/docs/views.jpg)

### 31 emociones actuadas

`emotions(t, keys)` interpola anticipación, cambio de rasgos, reacción y matiz de color sincronizados con `PROJECT.bpm` (Joy 9, Sly 4, Low 5, Hot 4, Alarm 5, Mind 4).

![Hoja de 31 emociones actuadas](assets/template/docs/emotions.jpg)

### Tipografía bilingüe y clímax FX

- **3 estilos de subtítulos (`src/bilingual_karaoke.js`):** `q_sticker`, `ink_ribbon` (con tachado rojo `pun`) y `poetry_float`.
- **2 modos de clímax (`src/climax_fx.js`):** `ClimaxFX.climaxImpact` (palabras clave al compás + líneas de velocidad) y `ClimaxFX.climaxPoetry` (metáforas visuales + versos suaves).

---

## Requisitos y flujo CLI

- Bash, Node.js `>= 22`, Chrome/Chromium (`CHROME_BIN`), FFmpeg (`FFMPEG_BIN`), Python 3 + `numpy` + `pillow`
- Paquetes npm locales (instalados por `new_project.sh`): `p5` (LGPL-2.1) y `p5.brush` (MIT)

```bash
bash scripts/new_project.sh ./my-clawd-mv
python3 scripts/analyze_media.py --audio ./song.mp3 --out ./my-clawd-mv/analysis

# QA falsable por píxeles
node scripts/render.mjs --project ./my-clawd-mv --times=0.2,0.8,1.5,2.5,3.0 --mobile-360 --feed-card --nosub --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --duration 12
node scripts/render.mjs --project ./my-clawd-mv --auto-shots --silhouette --nosub --duration 12 --out ./my-clawd-mv/audit_silhouette.jpg
node scripts/render.mjs --project ./my-clawd-mv --strip=4.0:6.0 --fps 10 --no-decor --nosub --out ./my-clawd-mv/strip_nodecor.jpg
node scripts/render.mjs --project ./my-clawd-mv --metrics --audio-map --fps 4 --duration 12

# Exportación final MP4 / GIF
node scripts/render.mjs --project ./my-clawd-mv --video --workers 4 --duration 12 --fps 24 --audio ./song.mp3
node scripts/render.mjs --project ./my-clawd-mv --gif --duration 12
```

---

## Mapa de archivos de la skill

```text
skills/clawd-watercolor-mv/
├── SKILL.md                           # Entrada para agentes, invariantes 4+1 y límites
├── README.md (+ _zh, _ja, _ko, _es)   # Guía para usuarios y agentes
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, p5-brush-craft, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/                            # demos/ y template/ (ANIMATION_GUIDE.md, studio.html, src/, docs/)
```

> **Homenaje no oficial y licencia:** Parte de `vibe-video-skills`, bajo licencia `MIT` (Copyright (c) 2026 大耳朵土匪). `clawd-watercolor-mv` es un tributo independiente y no oficial, sin afiliación ni respaldo de Anthropic, PBC.
