---
name: desktop-os-mv
description: Create original Canvas 2D desktop music videos from supplied audio, lyrics or a creative brief. Use for realistic macOS-style desktops, charcoal CLI terminals, frosted widgets, restrained pixel mascots, editorial kinetic typography and screen-to-room reveals.
---

# Desktop OS music videos

## Core invariants (4 + 1)

1. Verify the recording, words, line times and non-vocal cues. Use the supplied original recording for the final mux.
2. Follow [directing core](references/directing-core.md) and [identity](references/identity.md). Each section can use its own scene, guided by the lyrics and music. A return must change both a causal outcome and the framing.
3. Follow the [text system](references/text-system.md). Give each line one visible interface carrier, route the translation and keep autoDedupe on. Check the entire sentence, including staggered words, at 360px.
4. Follow [art direction](references/art-direction.md) and [engine contracts](references/desktop-os-craft.md). Stage a dominant surface, one quiet region and a visible approach → contact → response. Bind hands and feet to live geometry. Share clocks and counters across views.
5. **QA gate**. Follow [lyric and sync QA](references/lyric-sync-qa.md). Fix clipped or duplicated type, missing words, floating support, double actors and unmotivated repeats. Inspect any 2s dark/flat warning and all distant matches before delivery.

## Anti-childish / anti-cheap red lines (hard rules)

These are non-negotiable art-direction rules for every frame:

- **No candy rainbow.** Each shot carries at most 3 dominant colours (charcoal + cream + one amber/rust accent is the house default). Crowd characters stay in one colour family with 2–3 restrained tints (`clay / ochre / slate`). Never red/orange/yellow/green/blue/purple in one frame.
- **No default thick black cartoon outline.** Typography uses the editorial material presets (`editorial_serif`, `cutout_paper`, `accent_highlight`, `ink_stamp`, `pixel_block`, `mono_code`). Outline only when `stroke` is passed explicitly for a deliberate reason. Never stack black + white double outlines on stickers.
- **Every shot is anchored in a real Mac / desk context.** Characters and type live inside a charcoal frosted window, a real widget, a paper letter/envelope, a pixel wallpaper plate or the physical laptop room. Flat pastel PPT pages with floating blocks are forbidden.
- **Mascot stays a hard-edged pixel sprite.** Wide rectangular body, 1-cell ear tabs, 4 short pixel legs, hard charcoal pixel eyes, no blush cheeks, no round chibi proportions, no candy colours. Deadpan is the default face; expressions are small pixel variants.
- **Cinematic light contrast.** Alternate deep charcoal glass with warm lamplight, dusk sea, clear blue sky and cream paper. Never an all-high-key pastel reel and never a dead-black reel. Keep the 2s dark/flat QA warning at zero.
- **Glass has depth, paper has texture.** Windows, cards, dock and menu bar use layered gradients, 1px outer edge + inner highlight and soft drop shadows; paper uses fiber, ruled lines and crease highlights — not flat fills or cartoon triangles.

## Standard workflow

From this skill directory, scaffold and analyze.

```bash
bash scripts/new_project.sh "$project"
python3 scripts/analyze_media.py --audio "$audio" --lyrics "$lyrics" --out "$project/analysis"
```

Read the project's DESKTOP_GUIDE.md and [emotion mapping](references/emotion-mapping.md). Write STORYBOARD.md with 0–3s Attention Contract, SET-PIECE SCORE, ENERGY LEDGER and an audio-derived Dynamic Range Profile. Log causal shots with plate, focus, shotSize, incoming state, outgoing state and carrier. For coordinated productions use the [role plan](references/multi-agent-workflow.md).

The template's 12s fixture is a generic original demo: dark charcoal CLI desk → violet dusk pixel sea and paper letter → clear-sky six-window grid → warm lamplit MacBook room. Replace its staging and timing for your song. Lock shared_world.js and lyrics.js before implementing pure time-based scenes in src/scenes/act1..act4.js. Start dense desktops near 51% main-window area and below 25% dark pixels. Adapt the layout and pace to the track.

```bash
render() { node scripts/render.mjs --project "$project" --duration "$duration" "$@"; }
render --character-sheet
render --auto-shots
render --times="$times" --mobile-360 --feed-card --sub-boxes --out "$project/feed.png"
render --auto-shots --silhouette --nosub --out "$project/silhouette.png"
render --strip="$span" --fps 10 --no-decor --nosub
render --auto-shots --no-lyrics --nochar --out "$project/plates.png"
render --metrics --audio-map --fps 4
render --metrics --no-lyrics --nochar --fps 4 --out "$project/plates.json"
render --video --workers 4 --fps 30 --audio "$audio"
```

Set times to comma-separated cue seconds and span to start:end. Compare the closest ≥8s pairs and the longest low-motion stretch. Review continuous output after every fix.

## Stop boundaries

- Report missing Chrome/Chromium, Node.js 22+, Python dependencies or FFmpeg.
- If original audio or verified timing is missing, keep the result a preview. Never substitute synthetic music or splice reference footage into output.
