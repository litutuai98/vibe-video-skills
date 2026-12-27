# Directing a desktop

## Stage and light

- Start a busy desk with dense_desk. Its main window uses 50.9% of the frame (target 46–56%), four cards align to its right and a 14-icon glass Dock (plus divider) sits below. Keep one quiet patch around the phrase or face. Design the primary action first, then decide how much secondary information survives.
- Build a **cinematic light chain** across the piece: deep charcoal glass terminal (`#17171B`) → warm violet dusk pixel sea → clear sky blue weather plate → warm lamplit room. Alternate dark and bright plates; never run pastel high-key for more than one act and never stay dead-black. Aim for less than 25% Y′ < 25 on ordinary desks; a dark plate still needs separation between edge, actor and destination.
- Wallpaper themes: `sunset_warm`, `dawn_peach`, `studio_paper`, `twilight_dusk` (dim violet dusk), `midnight_glow` (stars + moon), `clear_sky` (Apple-Weather blue), `lamplit_night` (warm dark room backdrop). Skies use dithered pixel bands; suns use stepped halos and thin cross rays; hills carry a rim light; clouds are three-tone.
- Pair `lamplit_night` / `midnight_glow` with the charcoal terminal, `twilight_dusk` with the dusk sea + letter, `clear_sky` with multi-window daylight grids, and a warm dark wall + lamp pool with the physical laptop room.
- Draw each sky after translating into its clipped viewport. Test all four corners of a nonzero-origin window. Draw a morph through its clipped callback, inspect both endpoints and midpoint in both directions. Hide the old text before the moving edge slices it.
- Derive clock hands, elapsed labels and progress from the same state. Use the live terminal freeRect for staged content. Long logs consume that space, so scroll or reduce rows before putting words there.

## Type and physical action

- Use the six material presets deliberately. `editorial_serif` for calm lead words, `cutout_paper` for one anchor word on cream, `accent_highlight` for amber/rust emphasis, `ink_stamp` for a single stamped word, `pixel_block` for a retro beat word (optionally `enter:'flip'`), `mono_code` for geek/terminal words. Mix at most two materials per line and 2–3 colours (cream + amber + rust on charcoal; deep ink + rust on sky blue).
- Make the main word larger and particles (`的 / 了 / 在`) smaller and quieter. Leave breathing room: `gap` 14–20 on large words, one hero line per sentence. Never draw a thick black outline unless `stroke` is passed explicitly for a deliberate reason.
- Create a row per lyric with start, end, full wording, ID, carrier, translation destination and measured boxes. At 360px aim for at least 16px on key words. Interface metadata may be smaller if no story information relies on it.
- Review each line on entry, full reveal and exit. Compare --nosub and --no-lyrics. Reject missing full lines, words covering faces, repeated translations or a surface that depends on a bottom caption to explain every action.
- For each important verb, inspect −0.2, 0, +0.1, +0.3 and +0.6s around contact with decor disabled. Keep stationary support within one pixel cell. Use the animated topEdge, never the original layout rectangle. Keep foreground occluders in front and one owner for a crossing actor.

## Realism checklist (macOS feel)

- Menu bar: translucent dark glass with bottom hairline, bold app name, `文件 编辑 视图 窗口 帮助`, right cluster of date + time, control-center toggles, battery gauge, Wi-Fi fan.
- Dock: frosted tray with inner specular, 14 recognisable icons (Finder, Launchpad, Terminal, Calendar, Notes, Messages, Mail, Music, Photos, Weather, Clock, Settings, separator, Folder, Trash), active indicator dot.
- Terminal: charcoal glass, red/yellow/green traffic lights, centred dim title (`workspace — zsh — 120×40`), CLI welcome banner, `● Bash(...)` / `● Task(...)` tool lines with `└─` sub-lines, bottom status hints (`▸▸ accept edits on (shift+tab to cycle)` / `Context left: 42%`), warm amber segmented spectrum.
- Widgets: music card with deep wine album gradient + pixel cover + fine waveform; weather card with `#4A90D9 → #87CEFA` sky gradient, big thin temperature, soft pixel sun; analog clock with 60 ticks, 12 numerals, thin hands and orange second hand; photo card with pixel landscape and a thin translucent date caption bottom-left.
- Paper: cream ruled letter with serif heading, mono body, highlighted line; kraft envelope with fiber, fold creases, soft shadow and wax seal — no black outlines.

## Recurrence and QA

- Two consecutive lines in the same framing need a visible change of relationship. Compare the strongest ≥8s pairs and both chorus plates with text, characters and decoration disabled, then restore actors. If over half of the aligned views and actions repeat, change a consequence and a framing condition.
- Inspect the longest low-motion stretch as a 3s strip. A dark_void_warning means over 65% dark and over 65% flat together for at least 2s. Fix dead space or document what moves and what the hold reveals. Use the audio-derived contrast axes when highlights saturate. Warnings guide review and cannot establish emotional quality.
- A `sat_mean` spike paired with candy-coloured paper tiles or a rainbow crowd is a red flag for the cheap cartoon look; recut with the restraint palette before delivery.
