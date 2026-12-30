<div align="center">

# Vibe Video Skills · Generador de vídeos musicales con IA

**Convierte una canción en un vídeo musical animado con Codex o Claude Code. Elige uno de los siete estilos para generar un guion gráfico, un proyecto de animación editable en JavaScript y un MP4 renderizado en tu equipo.**

[English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22-339933.svg)](https://nodejs.org/)
[![Renderer](https://img.shields.io/badge/Renderer-Headless%20Chrome%20%2B%20FFmpeg-blue.svg)](https://ffmpeg.org/)

</div>

> Usa `$clawd-watercolor-mv` (o cualquier skill de abajo) para crear un videoclip de `[enlace a la canción o audio local]`.

**Una ventanilla, cuatro despedidas.** Hacia el segundo 11,48 de *小镇姑娘*, un trazo continuo dibuja una lágrima, la tinta deja lluvia sobre el cristal, las letras de papel enmarcan un rostro y dos personajes de píxeles acercan las manos a través de la ventana. Los cuatro cortes siguen la misma grabación de 31,08 segundos y se dibujan fotograma a fotograma en JavaScript.

<div align="center">

[![Desde arriba a la izquierda, en sentido horario: trazo continuo, paisaje en tinta, viaje en píxeles y letras de papel](assets/demos/four-styles-demo.gif)](assets/examples/05_xiaozhen_guniang__four-styles.mp4)

**[Ver comparativa completa · MP4 1080p · sin audio](assets/examples/05_xiaozhen_guniang__four-styles.mp4)** · [Proyectos y subtítulos](projects/05_xiaozhen_shared/README.md) · [Sincronización](projects/05_xiaozhen_shared/checks.json)

</div>

> Para comparar en local, abre [`projects/05_xiaozhen_shared/index.html`](projects/05_xiaozhen_shared/index.html) en el navegador y pulsa `1–4` para cambiar de corte en el mismo instante (`0` vuelve a la cuadrícula).

---

## Siete estilos de un vistazo (de los más versátiles a los más específicos)

**Cada estilo incluye una vista previa animada en GIF.** Haz clic en el GIF para abrir la demo completa o en el nombre de la skill para leer su `SKILL.md`.

| Vista previa GIF | Estilo y mejor uso | Motor | Skill y ejemplos |
| :---: | --- | --- | --- |
| [<img src="skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif" width="260" alt="Tinta y acuarela">](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) | **1. Tinta y acuarela**<br>Tinta vibrante a 12 fps sobre aguadas de acuarela en papel algodón. Mascota 2D (`10` paletas, `31` emociones, `5` vistas) que cambia pose y luz con el estribillo. **Ideal para** pop, baladas y escenas oníricas. | `p5.js` WebGL + `p5.brush`<br>`1920×1080` | [`clawd-watercolor-mv`](skills/clawd-watercolor-mv/SKILL.md)<br>[Guía](skills/clawd-watercolor-mv/README_es.md) · [GIF](skills/clawd-watercolor-mv/assets/demos/clawd-watercolor-demo.gif) |
| [<img src="skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif" width="260" alt="Cuento de papel">](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) | **2. Cuento de papel**<br>Personajes pegatina con borde blanco (`2.5` cabezas, `13` emociones, `14` poses) sobre capas de papel rasgado. **Ideal para** duetos, escenas cotidianas, recuerdos y despedidas. | Canvas 2D nativo<br>`1280×720` | [`storybook-chibi-mv`](skills/storybook-chibi-mv/SKILL.md)<br>[Guía](skills/storybook-chibi-mv/README_es.md) · [GIF](skills/storybook-chibi-mv/assets/demos/storybook-chibi-demo.gif) |
| [<img src="assets/demos/desktop-os-demo.gif" width="260" alt="Escritorio de píxeles">](assets/demos/desktop-os-demo.gif) | **3. Escritorio de píxeles**<br>Ventanas macOS translúcidas, terminal CLI grafito, widgets, cartas y cursor narran la historia con un sprite sobrio. **Ideal para** chats, correos y recuerdos digitales. | Canvas 2D nativo<br>`1280×720` | [`desktop-os-mv`](skills/desktop-os-mv/SKILL.md)<br>[Guía](skills/desktop-os-mv/README_es.md) · [GIF](assets/demos/desktop-os-demo.gif) |
| [<img src="assets/demos/pixel-journey-mv.gif" width="260" alt="Viaje en píxeles">](assets/demos/pixel-journey-mv.mp4) | **4. Viaje en píxeles**<br>Mundo RPG retro (`320×180` escalado 4× sin suavizado) con persecuciones, saludos y paralaje por calles y estaciones. **Ideal para** viajes, aventuras y movimiento narrativo. | Canvas 2D nativo<br>`1280×720` | [`pixel-journey-mv`](skills/pixel-journey-mv/SKILL.md)<br>[Demo MP4](assets/demos/pixel-journey-mv.mp4) · [Canción MP4](assets/examples/05_xiaozhen_guniang__pixel-journey-mv.mp4) · [JS](projects/05_xiaozhen_guniang__pixel-journey-mv/src/art.js) |
| [<img src="assets/demos/paper-type-mv.gif" width="260" alt="Letras de papel">](assets/demos/paper-type-mv.mp4) | **5. Letras de papel**<br>La palabra al compás domina la pantalla con recortes tipográficos, billetes y fotos animadas. **Ideal para** estribillos pegadizos, lyric videos y álbumes de viaje. | Canvas 2D nativo<br>`1280×720` | [`paper-type-mv`](skills/paper-type-mv/SKILL.md)<br>[Demo MP4](assets/demos/paper-type-mv.mp4) · [Canción MP4](assets/examples/05_xiaozhen_guniang__paper-type-mv.mp4) · [JS](projects/05_xiaozhen_guniang__paper-type-mv/src/art.js) |
| [<img src="assets/demos/ink-scroll-mv.gif" width="260" alt="Paisaje en tinta">](assets/demos/ink-scroll-mv.mp4) | **6. Paisaje en tinta**<br>Rollo tradicional en tinta china con montañas suaves, pinos, barcas, sellos bermellón y caligrafía vertical en espacio negativo. **Ideal para** folk, estética oriental y nostalgia. | Canvas 2D nativo<br>`1280×720` | [`ink-scroll-mv`](skills/ink-scroll-mv/SKILL.md)<br>[Demo MP4](assets/demos/ink-scroll-mv.mp4) · [Canción MP4](assets/examples/05_xiaozhen_guniang__ink-scroll-mv.mp4) · [JS](projects/05_xiaozhen_guniang__ink-scroll-mv/src/art.js) |
| [<img src="assets/demos/single-line-mv.gif" width="260" alt="Trazo continuo">](assets/demos/single-line-mv.mp4) | **7. Trazo continuo**<br>Una sola línea continua recorre una ruta SVG de un tejado a un reloj y a un rostro sin levantar la pluma. **Ideal para** baladas minimalistas y revelaciones lentas. | Canvas 2D + longitud SVG<br>`1280×720` | [`single-line-mv`](skills/single-line-mv/SKILL.md)<br>[Demo MP4](assets/demos/single-line-mv.mp4) · [Canción MP4](assets/examples/05_xiaozhen_guniang__single-line-mv.mp4) · [JS](projects/05_xiaozhen_guniang__single-line-mv/src/art.js) |

<details>
<summary>Comparar Tinta y acuarela, Cuento de papel y Escritorio de píxeles en tres momentos de 小镇姑娘</summary>

| Tiempo | Tinta y acuarela | Cuento de papel | Escritorio de píxeles |
| :---: | :---: | :---: | :---: |
| **0:07** | [![Barco de papel bajo estrellas](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-07.jpg) | [![Carta entre dos figuras](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-07.jpg) | [![Noche en visor de fotos](assets/demos/xiaozhen/desktop-os-mv-07.jpg)](assets/demos/xiaozhen/desktop-os-mv-07.jpg) |
| **0:15** | [![Sobre con sello de estrella](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-15.jpg) | [![Carta sellada](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-15.jpg) | [![Admisión en Correo](assets/demos/xiaozhen/desktop-os-mv-15.jpg)](assets/demos/xiaozhen/desktop-os-mv-15.jpg) |
| **0:23** | [![Barco alejándose bajo lluvia](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg)](assets/demos/xiaozhen/clawd-watercolor-mv-23.jpg) | [![Chico extendiendo la mano](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg)](assets/demos/xiaozhen/storybook-chibi-mv-23.jpg) | [![Cursor arrastrando archivo](assets/demos/xiaozhen/desktop-os-mv-23.jpg)](assets/demos/xiaozhen/desktop-os-mv-23.jpg) |

</details>

---

## Cómo elegir estilo

- **Cuento de papel vs. Letras de papel:** el primero prioriza la **actuación de personajes**; el segundo prioriza la **tipografía gigante y el collage**.
- **Escritorio de píxeles vs. Viaje en píxeles:** el primero narra **dentro de una interfaz**; el segundo sitúa la cámara **en el mundo del personaje**.
- **Tinta y acuarela vs. Paisaje en tinta:** el primero usa color y 31 emociones; el segundo apuesta por monocromía, espacio negativo y caligrafía vertical.
- **Trazo continuo:** minimalismo puro donde una sola línea enlaza todas las metáforas.

Consulta [`docs/style-guide.zh.md`](docs/style-guide.zh.md) (en chino) para el análisis detallado de referencias y arquitectura.

---

## ¿Con qué está hecho cada estilo? (JavaScript, Node.js, Canvas, Remotion?)

**Respuesta corta:** Los siete estilos actuales funcionan con **JavaScript + Canvas del navegador (`Canvas 2D` o `p5.js` WebGL + `p5.brush`) + Node.js + Chrome Headless + FFmpeg**. **Ninguno utiliza Remotion, Three.js ni modelos de difusión de vídeo/imagen.**

| Capa | Tecnología | Función |
| --- | --- | --- |
| **Lógica de animación** | **JavaScript** | Función pura `t = fotograma / fps` que calcula poses, cámara y subtítulos sin estado entre fotogramas. |
| **Dibujo de fotogramas** | **HTML5 Canvas 2D** (6 estilos) o **`p5.js` + `p5.brush`** (Acuarela) | Dibuja los píxeles de cada instante. `single-line-mv` usa longitud de arco SVG y `pixel-journey-mv` desactiva el suavizado para escalar 4× con nitidez. |
| **Captura** | **Node.js 22+ y Chrome Headless (CDP)** | `scripts/render.mjs` captura fotogramas en paralelo por WebSocket CDP nativo (sin Puppeteer/Playwright). |
| **Análisis y QA** | **Python 3 (`numpy` + `pillow`)** | Extrae energía RMS/BPM y genera hojas de contacto visuales. |
| **Codificación** | **FFmpeg** | Combina la secuencia y el audio original en MP4 o GIF. |

> **¿Por qué no Remotion?** Estos siete estilos priorizan dibujo procedimental ligero sin compilación (seis de siete tienen **cero dependencias npm**). Remotion y Three.js están previstos en la [Hoja de ruta](#hoja-de-ruta) como skills separadas.

| Grupo de estilos | Archivos editables | Lienzo y punto de entrada | Paquetes npm extra |
| --- | --- | --- | --- |
| **Tinta y acuarela** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | `p5.js` WebGL + `p5.brush` · `1920×1080` · `renderAt(t)` | `p5`, `p5.brush` |
| **Cuento de papel, Escritorio de píxeles** | `src/scenes/act*.js`, `src/shared_world.js`, `src/lyrics.js` | Canvas 2D nativo · `1280×720` · `renderFrame(t)` | Ninguno |
| **Viaje en píxeles, Letras de papel, Paisaje en tinta, Trazo continuo** | `src/score.js` (duración, letra, parámetros) y `src/art.js` (escenas) | Canvas 2D nativo · `1280×720` · `renderFrame(t)` | Ninguno |

```js
// Pixel Desktop act2.js#L45-L48 — cada acción se controla en una ventana 0→1 de t
const writeP = seg(t, 4.42, 5.04); // escribir la carta
const insP   = seg(t, 4.96, 5.40); // deslizar dentro del sobre
const flapP  = seg(t, 5.40, 5.62); // cerrar solapa
const sealP  = seg(t, 5.62, 5.82); // estampar sello rojo
```

---

## Cómo usar las skills

### 1. Requisitos

Bash, Node.js 22+, Chrome o Chromium, FFmpeg y Python 3, más los paquetes de análisis:

```bash
python3 -m pip install numpy pillow
```

### 2. Registrar las siete skills en tu agente

```bash
dest="$HOME/.agents/skills"   # Para Claude Code: dest="$HOME/.claude/skills"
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

### 3. Pedir un videoclip al agente (sin necesidad de entregar la letra)

Indica `$nombre-de-skill` y un **enlace, título o archivo de audio local** (no hace falta adjuntar archivo de letras):

- > Usa `$clawd-watercolor-mv` para crear un MV de 20 s de `[enlace o ./song.mp3]`, empezando en una estación lluviosa y cerrando bajo un cielo estrellado.
- > Usa `$storybook-chibi-mv` para `[enlace o ./song.mp3]` con dos personajes en abrigo mirándose a través de la calle y farolillos en el estribillo final.
- > Usa `$pixel-journey-mv` para `[enlace o ./song.mp3]` en un puerto al atardecer, cambiando de plano cada vez que se repite el estribillo.

### 4. Probar con una demo silenciosa de 12 segundos

```bash
S=skills/pixel-journey-mv
P=./pixel-demo
bash "$S/scripts/new_project.sh" "$P"
node "$S/scripts/render.mjs" --project "$P" --duration 12 --video --fps 24 --workers 2
```

Abre `pixel-demo/out/final.mp4` o inspecciona el tiempo en vivo con `pixel-demo/studio.html`. Auditorías QA antes de exportar:

```bash
node "$S/scripts/render.mjs" --project "$P" --duration 12 --auto-shots --mobile-360
node "$S/scripts/render.mjs" --project "$P" --duration 12 --strip=3.5:4.1 --no-decor
```

---

## Hoja de ruta

- `remotion-explainer-mv` — Tipografía cinética y vídeos explicativos con React / Remotion
- `threejs-cgs-reel` — Visualizadores musicales 3D procedimentales con Three.js y shaders WebGL
- `paper-cut-drama` — Animaciones de teatro de papel con paralaje multicapa

## Proyectos open-source recomendados

Los siguientes son **proyectos independientes de la comunidad** (no forman parte ni son contribuciones de `vibe-video-skills`), pero ofrecen enfoques complementarios excelentes para vídeo guiado por código:

| Categoría | Proyecto | Puntos fuertes y stack |
| --- | --- | --- |
| **MV pionero por código** | [`JohnHeibel/PDoomVideo`](https://github.com/JohnHeibel/PDoomVideo) | Código fuente del videoclip viral *"I'm Upping My P(doom)"*: `p5.js` + `p5.brush` como función pura del tiempo, Chrome Headless, FFmpeg y guías `STORYBOARD.md` / `ANIMATION_GUIDE.md`. |
| **Skill Canvas multiestilo** | [`cth9191/animate`](https://github.com/cth9191/animate) | Skill de animación `<canvas>` en un solo archivo HTML (Playwright + FFmpeg) con 3 puntos de revisión (historia → estética → guion), 7 estilos integrados (papel recortado, tramado, Riso, cuaderno, matemáticas tipo Manim, píxel, isométrico), extracción de estilos desde referencias y sincronización opcional con `faster-whisper`. |
| **Director stickman y explicativos** | [`doorlessai/stickman-video-director`](https://github.com/doorlessai/stickman-video-director) | Skill MIT que convierte guiones o notas en vídeos 1080p (`16:9` / `9:16`) locales con voz, subtítulos y efectos en más de 20 estilos (stickman, pizarra trazo a trazo, CRT retro, teatro píxel, cómic), con librería de audio y vista previa de 20 s. |
| **Directorio curado de skills** | [`zhuyansen/awesome-claude-video-skills`](https://github.com/zhuyansen/awesome-claude-video-skills#type-story) | Índice comunitario de skills de vídeo para agentes, clasificado por historias y animación, explicativos, motion graphics, edición y videoclips. |

---

## Agradecimientos y licencia

Inspirado en [`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase) (MIT) y [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills) (MIT). Dependencias de terceros en [`THIRD_PARTY_LICENSES.md`](THIRD_PARTY_LICENSES.md).

Bajo **[Licencia MIT](LICENSE)** — Copyright (c) 2026 **大耳朵土匪**. Verifica por separado los permisos de canciones, grabaciones y material de terceros.
