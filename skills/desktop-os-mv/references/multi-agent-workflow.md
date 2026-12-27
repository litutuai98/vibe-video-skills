# Multi-Agent MV Production Workflow (`desktop-os-mv`)

Because every shot `fn(ctx, t, lt, dur)` is a stateless pure function of `t` and `timeline.js` merges/sorts `DesktopOSTimeline.shots([...])`, full MVs (`>= 30s`) scale across 5 specialized roles.

## Pipeline Overview

1. **Phase 1 · Music & Lyric Auditor**: Produces verified lyrics, exact line/SFX timestamps, and `analysis/mood_timeline.json`.
2. **Phase 2 · Single-Brain Showrunner**: Authors `STORYBOARD.md` with all 3 mandatory tables (`0–3s Attention Contract`, `SET-PIECE SCORE`, `ENERGY LEDGER` + audio-derived `Dynamic Range Profile` per [directing-core.md](directing-core.md) and [identity.md](identity.md)) plus a **Plate Plan** (which acts use terminal / modal / window grid / pixel sky / room zoom — adjacent acts never share a Plate ID). Then locks `src/shared_world.js` (palettes, mascot colorways, derived-state helpers, wallpaper parts), `src/lyrics.js` (`LYRICS_CONFIG.autoDedupe = true`), and verifies `character_sheet.png`.
   - *Same-Song Divergence Check*: If the same song is also produced in `clawd-watercolor-mv` or `storybook-chibi-mv`, verify the storyboards diverge on at least 3 of 5 axes before coding.
3. **Phase 3 · Parallel Act Animators (`src/scenes/act1..act4.js`)**: Each animator owns one file exclusively. Plan plate changes around action and change both framing and outcome on returns; never re-stamp one desktop screenshot across acts. Keep derived state single-sourced (`OSChrome.clockState`, `playbackState`); reserve bottom space only when captions are visible and bind feet to live edges.
4. **Phase 4 · Parallel Adversarial Critics**:
   - **Critic A (Blind Mobile, Silent & Silhouette Auditor — NO `STORYBOARD.md`)**: Inspects `--mobile-360 --feed-card --nosub`, `--auto-shots --nosub`, `--auto-shots --no-lyrics --nochar`, and `--auto-shots --silhouette --nosub`.
   - **Critic B (Physics, No-Decor & Audio-Map Tech Auditor)**: Inspects `--strip --no-decor`, `--sub-boxes` (sample every world text at `start + 0.3s`), and `--metrics --audio-map`, filing root-cause tickets tagged with `F-*` codes mapped to `act1..act4.js`.
   - **Critic C (Blind Continuous-Video Audience Reviewer — NO `STORYBOARD.md`)**: Watches continuous MP4 and scores the 5 blind audience questions in [lyric-sync-qa.md](lyric-sync-qa.md).
5. **Phase 5 · Producer**: Routes defect tickets to owning Act Animators, re-verifies fixed sheets/metrics, renders `out/final.mp4` (`--video --workers 4`), and delivers final assets.
