<div align="center">

# `desktop-os-mv`

**Skill de videoclips de escritorio estilo macOS en HTML5 Canvas 2D sin dependencias (`1280×720`) — terminales CLI grafito, widgets translúcidos, cartas en papel, sprites de píxeles sobrios, tipografía editorial y transiciones pantalla-habitación.**

[← Volver a `vibe-video-skills`](../../README_es.md) · [English](README.md) | [简体中文](README_zh.md) | [日本語](README_ja.md) | [한국어](README_ko.md) | [Español](README_es.md)

</div>

---

## Qué produce

`desktop-os-mv` guía a un agente de programación para construir un videoclip `1280×720` dentro de un escritorio macOS realista que reacciona físicamente a sus personajes, solo con HTML5 Canvas 2D nativo — **sin dependencias npm** ni modelos de difusión de vídeo. Una terminal grafito se convierte en escenario, una línea de letra sostiene a un sprite caminante, un widget del tiempo se abre en cielo despejado y la pantalla se aleja hacia un cuarto cálido con lámpara. Cada fotograma se calcula determinísticamente con `window.renderFrame(t)`.

| Vista previa animada (demo silenciosa `12s`) | Fotogramas de la misma canción (*小镇姑娘* · `0:07` / `0:15` / `0:23`) |
| :---: | :---: |
| ![Demo escritorio píxel](../../assets/demos/desktop-os-demo.gif) | [![0:07](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-07.jpg) [![0:15](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-15.jpg) [![0:23](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg)](../../assets/demos/xiaozhen/desktop-os-mv-23.jpg) |
| **Canvas 2D nativo sin npm (`1280×720`)** · UI macOS translúcida, terminal grafito `#17171B`, sobre kraft, cuadrícula de 6 ventanas y cuarto con lámpara | **La interfaz narra** · Noche en Fotos → `offer.pdf` en Correo → arrastrar el archivo como despedida |

---

## Cómo invocarlo

### Para usuarios

1. **Registra la skill:**
   ```bash
   ln -s /path/to/vibe-video-skills/skills/desktop-os-mv ~/.claude/skills/desktop-os-mv
   # O ~/.codex/skills/ o ~/.agents/skills/
   ```
2. **Ejemplo de prompt** (basta con la URL de la canción, el título o el archivo de audio; no necesitas aportar la letra):
   > Usa `$desktop-os-mv` con `[URL de la canción o ./song.mp3]` para crear un MV de escritorio: abre en una terminal CLI grafito de madrugada, pasa por un mar al atardecer y una carta en el verso, abre una cuadrícula de seis ventanas en el estribillo y termina en un cuarto cálido con un MacBook bajo la lámpara.

### Para agentes de programación

Lee primero [`SKILL.md`](SKILL.md) y cumple tanto las **invariantes 4+1** como las **líneas rojas anti-infantil**:

1. **Audio original y tiempos verificados:** Ejecuta `scripts/analyze_media.py` y mezcla siempre la grabación original en el MP4 final (si falta, mantén el resultado explícitamente como vista previa).
2. **Dirección e identidad (`references/directing-core.md` + `references/identity.md`):** Redacta `STORYBOARD.md` con las 3 tablas obligatorias. Cada regreso a una vista debe cambiar tanto el resultado causal como el encuadre.
3. **Foco único de lectura (`references/text-system.md`):** Asigna un soporte UI visible por frase completa, mantén `autoDedupe` activo y revisa legibilidad a 360px.
4. **Contratos de superficie viva (`references/art-direction.md` + `references/desktop-os-craft.md`):** Ventana principal ~51% en escritorios densos + una zona tranquila; ancla manos y pies a `topEdge` / `walkEdges` en vivo y comparte relojes y progreso entre vistas.
5. **QA falsable por píxeles (`references/lyric-sync-qa.md`):** Audita `--character-sheet`, `--auto-shots`, `--mobile-360 --feed-card --sub-boxes`, `--silhouette`, `--strip --no-decor`, `--no-lyrics --nochar`, `--metrics --audio-map` y la reproducción continua antes de entregar.

---

## Cómo funciona por dentro y dirección de arte (v4)

### Tiempo puro y geometría de superficie en vivo

Cada acción usa ventanas normalizadas `seg(t, start, end)` (`0 → 1`), como en [`act2.js`](assets/template/src/scenes/act2.js#L45-L48) y [`os_chrome.js`](assets/template/src/os_chrome.js#L185):

```js
const writeP = seg(t, 4.42, 5.04); // escribir en papel rayado crema
const insP   = seg(t, 4.96, 5.40); // deslizar en sobre kraft
const flapP  = seg(t, 5.40, 5.62); // cerrar solapa
const sealP  = seg(t, 5.62, 5.82); // estampar sello de lacre
```

Cada componente UI (`drawTerminal`, `drawWindow`, `drawDock`, `drawLyricRuns`, `drawCardMorph`) devuelve un objeto **surface** con `{ x, y, w, h, screenRect, topEdge }` para que los personajes se apoyen en bordes animados reales sin flotar. Para MVs `>= 30s`, consulta el flujo multiagente de 5 roles en [`references/multi-agent-workflow.md`](references/multi-agent-workflow.md).

### Columna vertebral visual y líneas rojas

- **Cromo Mac realista:** Barra de menú oscura translúcida, Dock de cristal con 14 iconos + separador, terminal grafito `#17171B` con semáforo, banner CLI, líneas `● Bash(...)` y espectro LED ámbar.
- **Widgets reales:** Clima cielo-Apple transformable a pantalla completa (`drawCardMorph`), reloj analógico de 60 marcas con segundero naranja, tarjeta de foto píxel y reproductor vino oscuro.
- **Mascota píxel sobria (`14×11`):** Cuerpo rectangular duro, orejas de 1 celda, 4 patas cortas, ojos carbón, expresión `deadpan` por defecto y paleta sobria (`clay / ochre / sage / slate / cobalt / ivory / obsidian`). **Sin rubor, sin proporciones chibi, sin arcoíris caramelo.**
- **Tipografía editorial (6 materiales):** `editorial_serif`, `cutout_paper`, `accent_highlight`, `ink_stamp`, `pixel_block` y `mono_code` (máx. 2 materiales y 2–3 colores por línea; **sin contorno negro grueso por defecto**).
- **Contraste lumínico cinematográfico:** Alterna grafito, atardecer violeta, cielo azul, papel crema y lámpara cálida manteniendo `dark_void_warning = 0`.

### Demo silenciosa incluida de 12 segundos (4 actos)

La plantilla trae una demostración original sin música ni marcas: `0–3s` escritorio CLI grafito y multitud píxel → `3–6s` mar violeta al atardecer y sobre kraft → `6–9s` cuadrícula de 6 ventanas bajo cielo despejado → `9–12s` MacBook en cuarto cálido mientras un sprite salta fuera de la pantalla. Sustituye esos 4 actos para tu canción.

---

## Requisitos y flujo CLI

- Bash, Node.js `>= 22`, Chrome/Chromium (`CHROME_BIN`), FFmpeg (`FFMPEG_BIN`), Python 3 + `numpy` + `pillow`
- **Dependencias JS externas:** **Ninguna** (100% offline)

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

Para una canción completa, ejecuta primero `python3 scripts/analyze_media.py --audio "$audio" --out "$project/analysis"` (añade `--lyrics "$lyrics"` opcionalmente si ya tienes LRC) y exporta con `node scripts/render.mjs --project "$project" --video --duration "$duration" --fps 30 --workers 4 --audio "$audio"`.

---

## Mapa de archivos de la skill

```text
skills/desktop-os-mv/
├── SKILL.md                           # Entrada para agentes, invariantes 4+1 y líneas rojas
├── README.md (+ _zh, _ja, _ko, _es)   # Guía para usuarios y agentes
├── scripts/                           # new_project.sh, analyze_media.py, render.mjs
├── references/                        # directing-core, identity, art-direction, desktop-os-craft, text-system, emotion-mapping, lyric-sync-qa, multi-agent-workflow
└── assets/template/                   # DESKTOP_GUIDE.md, studio.html, src/
```

> **Licencia:** Parte de `vibe-video-skills`, bajo licencia `MIT` (Copyright (c) 2026 大耳朵土匪).
