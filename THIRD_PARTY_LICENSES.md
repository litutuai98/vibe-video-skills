# Third-Party Dependencies & Upstream Notices

## External Runtime Dependencies (Not Vendored)

`clawd-watercolor-mv` declares the following JavaScript packages in its template `package.json`, installed locally via `npm install` (not vendored into git):

| Package | Upstream Repository | License | Usage |
| --- | --- | --- | --- |
| `p5` | [processing/p5.js](https://github.com/processing/p5.js) | **LGPL-2.1** | WebGL/2D creative coding canvas runtime |
| `p5.brush` | [acamposuribe/p5.brush](https://github.com/acamposuribe/p5.brush) | **MIT** | Hand-painted watercolor wash, bleed, hatch, and ink brush strokes |

`storybook-chibi-mv` uses native browser HTML5 Canvas 2D with zero external npm dependencies.

## Upstream MIT Components Integrated in `clawd-watercolor-mv`

The base WebGL engine and Clawd model-sheet kit inside `skills/clawd-watercolor-mv/assets/template/` (`src/core.js`, `src/clawd.js`, `src/timeline.js`, `src/sheets.js`, `ANIMATION_GUIDE.md`, `docs/emotions.jpg`, `docs/views.jpg`) are adapted from the following MIT-licensed upstream projects, whose copyright notices and MIT permissions are preserved below:

- **John Heibel** — [`JohnHeibel/ClaudeAnimationBase`](https://github.com/JohnHeibel/ClaudeAnimationBase) (MIT License)
- **tuzhechen2005** — [`tuzhechen2005/opus-video-skills`](https://github.com/tuzhechen2005/opus-video-skills) (`skills/painted-animation`, MIT License)

Original additions authored by **大耳朵土匪** in this repository include the `storybook-chibi-mv` skill, multimodal emotion analyzer (`analyze_media.py`), zero-dependency CDP renderer (`render.mjs`), stylized bilingual subtitle engines (`bilingual_karaoke.js`, `bilingual_climax.js`), emotion-aware climax centerpiece FX (`climax_fx.js`), and bilingual documentation.

```text
MIT License (Upstream Base Notice)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
