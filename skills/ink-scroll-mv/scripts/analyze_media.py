#!/usr/bin/env python3
"""Multimodal audio, video, and lyric emotion + timeline analyzer.

Outputs `mood_timeline.json` (Russell Circumplex Model: valence x arousal)
and, when `--video` is provided, extracts a 3x3 `ref_video_contact_sheet.png`.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

try:
    from PIL import Image
except ImportError:
    Image = None  # type: ignore[assignment]


LRC_LINE_RE = re.compile(r"^((?:\[\d{1,2}:\d{2}(?:\.\d{1,3})?\])+)(.*)$")
LRC_TAG_RE = re.compile(r"\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]")

POS_WORDS = (
    "晴", "光", "暖", "笑", "星", "甜", "幸", "爱", "春", "花", "梦", "飞", "亮", "风筝", "拥抱", "一起", "重逢",
    "sun", "light", "warm", "smile", "star", "love", "bright", "dream", "hope", "happy", "fly", "shine", "bloom",
)
NEG_WORDS = (
    "雨", "泪", "哭", "冷", "暗", "黑", "别", "散", "痛", "怕", "孤", "失", "旧", "遗憾", "骗", "碎", "夜", "叹",
    "rain", "tear", "cry", "cold", "dark", "lost", "alone", "pain", "break", "gone", "goodbye", "sad", "night",
)
HIGH_AROUSAL_WORDS = (
    "跑", "奔", "冲", "飞", "燃", "炸", "喊", "跳", "风", "浪", "火", "亮", "绽", "!", "！", "?", "？",
    "run", "fly", "burn", "jump", "shout", "fire", "rush", "rise", "burst", "dance",
)


def find_ffmpeg() -> str | None:
    env_bin = os.environ.get("FFMPEG_BIN")
    if env_bin and Path(env_bin).is_file():
        return env_bin
    in_path = shutil.which("ffmpeg")
    if in_path:
        return in_path
    candidates = [
        "/opt/homebrew/bin/ffmpeg",
        "/usr/local/bin/ffmpeg",
        "/Applications/EVCapture.app/Contents/Frameworks/ffmpeg",
        "/Applications/VideoFusion-macOS.app/Contents/Resources/ffmpeg",
    ]
    for c in candidates:
        if Path(c).is_file():
            return c
    return None


def decode_to_mono_wav(media_path: Path, sr: int = 22050) -> tuple[np.ndarray, int, float]:
    """Read WAV directly or decode audio/video to mono float32 array via ffmpeg."""
    if media_path.suffix.lower() == ".wav":
        with wave.open(str(media_path), "rb") as wf:
            n_ch = wf.getnchannels()
            sampwidth = wf.getsampwidth()
            orig_sr = wf.getframerate()
            n_frames = wf.getnframes()
            raw = wf.readframes(n_frames)
        if sampwidth == 2:
            arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        elif sampwidth == 4:
            arr = np.frombuffer(raw, dtype=np.int32).astype(np.float32) / 2147483648.0
        else:
            arr = np.frombuffer(raw, dtype=np.uint8).astype(np.float32) / 128.0 - 1.0
        if n_ch > 1:
            arr = arr.reshape(-1, n_ch).mean(axis=1)
        duration = len(arr) / float(orig_sr) if orig_sr else 0.0
        return arr, orig_sr, duration

    ffmpeg = find_ffmpeg()
    if not ffmpeg:
        raise RuntimeError(
            "FFmpeg is required to decode non-WAV audio/video files. "
            "Install ffmpeg or set FFMPEG_BIN."
        )
    with tempfile.TemporaryDirectory() as tmp:
        out_wav = Path(tmp) / "decoded.wav"
        cmd = [
            ffmpeg, "-y", "-v", "error",
            "-i", str(media_path),
            "-vn", "-ac", "1", "-ar", str(sr), "-f", "wav",
            str(out_wav),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode != 0 or not out_wav.exists():
            raise RuntimeError(f"FFmpeg failed to extract audio from {media_path}: {res.stderr.strip()}")
        return decode_to_mono_wav(out_wav, sr=sr)


def estimate_bpm(envelope: np.ndarray, hop_sec: float) -> float:
    """Estimate BPM from onset-flux autocorrelation in [60, 170] BPM."""
    if len(envelope) < 16:
        return 96.0
    flux = np.maximum(0.0, np.diff(envelope, prepend=envelope[0]))
    flux = flux - np.mean(flux)
    if np.std(flux) < 1e-6:
        return 96.0
    ac = np.correlate(flux, flux, mode="full")[len(flux) - 1 :]
    min_lag = max(1, int(round((60.0 / 170.0) / hop_sec)))
    max_lag = min(len(ac) - 1, int(round((60.0 / 60.0) / hop_sec)))
    if max_lag <= min_lag:
        return 96.0
    best_lag = min_lag + int(np.argmax(ac[min_lag : max_lag + 1]))
    bpm = 60.0 / (best_lag * hop_sec)
    return round(float(bpm), 1)


def analyze_acoustic(samples: np.ndarray, sr: int, win_sec: float = 0.5) -> dict:
    duration = len(samples) / float(sr) if sr else 0.0
    if duration <= 0.05:
        raise RuntimeError("Audio stream is empty or shorter than 0.05s.")

    # Fine onset envelope for BPM (50ms hop)
    fine_hop = max(1, int(sr * 0.05))
    n_fine = max(1, len(samples) // fine_hop)
    fine_rms = np.array([
        float(np.sqrt(np.mean(samples[i * fine_hop : (i + 1) * fine_hop] ** 2) + 1e-12))
        for i in range(n_fine)
    ])
    bpm = estimate_bpm(fine_rms, fine_hop / float(sr))

    # Windowed features (0.5s)
    win_n = max(256, int(sr * win_sec))
    n_bins = max(1, math.ceil(len(samples) / win_n))
    rms_list: list[float] = []
    centroid_list: list[float] = []
    zcr_list: list[float] = []

    freqs = np.fft.rfftfreq(win_n, d=1.0 / sr)
    hann = np.hanning(win_n)

    for i in range(n_bins):
        seg = samples[i * win_n : (i + 1) * win_n]
        if len(seg) < win_n:
            seg = np.pad(seg, (0, win_n - len(seg)))
        rms = float(np.sqrt(np.mean(seg ** 2) + 1e-12))
        spec = np.abs(np.fft.rfft(seg * hann)) + 1e-9
        centroid = float(np.sum(freqs * spec) / np.sum(spec))
        zcr = float(np.mean(np.abs(np.diff(np.signbit(seg).astype(np.float32)))))
        rms_list.append(rms)
        centroid_list.append(centroid)
        zcr_list.append(zcr)

    rms_arr = np.array(rms_list)
    cent_arr = np.array(centroid_list)
    rms_lo, rms_hi = float(np.percentile(rms_arr, 5)), float(np.percentile(rms_arr, 95))
    c_lo, c_hi = float(np.percentile(cent_arr, 5)), float(np.percentile(cent_arr, 95))

    def norm(v: float, lo: float, hi: float) -> float:
        if hi - lo < 1e-6:
            return 0.5
        return float(max(0.0, min(1.0, (v - lo) / (hi - lo))))

    timeline = []
    for i in range(n_bins):
        t0 = round(i * win_sec, 2)
        t1 = round(min(duration, (i + 1) * win_sec), 2)
        energy_n = norm(rms_list[i], rms_lo, rms_hi)
        bright_n = norm(centroid_list[i], c_lo, c_hi)
        bpm_bias = max(0.0, min(1.0, (bpm - 65.0) / 85.0))
        arousal = round(0.75 * energy_n + 0.25 * bpm_bias, 3)
        valence = round(0.65 * bright_n + 0.35 * (1.0 - abs(zcr_list[i] - 0.12) * 2.0), 3)
        valence = max(0.05, min(0.95, valence))
        timeline.append({
            "start": t0,
            "end": t1,
            "rms": round(rms_list[i], 5),
            "spectral_centroid_hz": round(centroid_list[i], 1),
            "arousal": arousal,
            "valence": valence,
        })

    # Divide into 3-5 macro sections based on duration
    n_sec = 3 if duration <= 14 else (4 if duration <= 28 else 5)
    sec_len = duration / n_sec
    sections = []
    peak_idx = int(np.argmax([b["arousal"] for b in timeline]))
    peak_time = timeline[peak_idx]["start"]

    for s_idx in range(n_sec):
        s0 = round(s_idx * sec_len, 2)
        s1 = round(min(duration, (s_idx + 1) * sec_len), 2)
        bins = [b for b in timeline if b["start"] >= s0 - 1e-3 and b["start"] < s1 + 1e-3] or timeline
        avg_a = round(float(np.mean([b["arousal"] for b in bins])), 3)
        avg_v = round(float(np.mean([b["valence"] for b in bins])), 3)
        if s0 <= peak_time <= s1 and avg_a >= 0.52:
            label = "climax"
        elif s_idx == 0:
            label = "intro_verse"
        elif s_idx == n_sec - 1:
            label = "outro"
        else:
            label = "build" if avg_a >= 0.45 else "verse"
        sections.append({
            "index": s_idx + 1,
            "start": s0,
            "end": s1,
            "section": label,
            "arousal": avg_a,
            "valence": avg_v,
        })

    return {
        "duration_sec": round(duration, 2),
        "estimated_bpm": bpm,
        "climax_peak_sec": peak_time,
        "timeline_bins": timeline,
        "sections": sections,
    }


def analyze_video_visuals(video_path: Path, out_dir: Path, duration: float) -> dict:
    """Extract 9 evenly spaced frames, stitch contact sheet, and measure warmth/brightness."""
    ffmpeg = find_ffmpeg()
    if not ffmpeg:
        return {"contact_sheet": None, "warning": "FFmpeg not found; skipped video frame extraction."}

    frame_stats = []
    images = []
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        for i in range(9):
            ts = max(0.05, min(max(0.1, duration - 0.1), duration * (i + 0.5) / 9.0))
            out_png = tmp_dir / f"v_{i}.png"
            cmd = [
                ffmpeg, "-y", "-v", "error",
                "-ss", f"{ts:.3f}",
                "-i", str(video_path),
                "-frames:v", "1",
                "-vf", "scale=426:240:force_original_aspect_ratio=decrease,pad=426:240:(ow-iw)/2:(oh-ih)/2",
                str(out_png),
            ]
            res = subprocess.run(cmd, capture_output=True, text=True, check=False)
            if res.returncode == 0 and out_png.exists() and Image is not None:
                im = Image.open(out_png).convert("RGB")
                images.append(im.copy())
                arr = np.asarray(im, dtype=np.float32) / 255.0
                r_m, g_m, b_m = float(arr[:, :, 0].mean()), float(arr[:, :, 1].mean()), float(arr[:, :, 2].mean())
                brightness = round(0.299 * r_m + 0.587 * g_m + 0.114 * b_m, 3)
                warmth = round(max(0.0, min(1.0, 0.5 + (r_m - b_m) * 1.4)), 3)
                sat = round(float((arr.max(axis=2) - arr.min(axis=2)).mean()), 3)
                frame_stats.append({
                    "time_sec": round(ts, 2),
                    "brightness": brightness,
                    "warmth": warmth,
                    "saturation": sat,
                })

        sheet_path = out_dir / "ref_video_contact_sheet.png"
        if images and Image is not None:
            sheet = Image.new("RGB", (426 * 3, 240 * 3), (20, 22, 28))
            for idx, im in enumerate(images[:9]):
                sheet.paste(im, ((idx % 3) * 426, (idx // 3) * 240))
            sheet.save(sheet_path)
            saved_sheet = str(sheet_path)
        else:
            saved_sheet = None

    return {
        "contact_sheet": saved_sheet,
        "avg_brightness": round(float(np.mean([f["brightness"] for f in frame_stats])), 3) if frame_stats else None,
        "avg_warmth": round(float(np.mean([f["warmth"] for f in frame_stats])), 3) if frame_stats else None,
        "avg_saturation": round(float(np.mean([f["saturation"] for f in frame_stats])), 3) if frame_stats else None,
        "sampled_frames": frame_stats,
    }


def score_lyric_mood(text: str) -> tuple[float, float]:
    """Estimate (valence, arousal) from lyric text cues."""
    low = text.lower()
    pos = sum(1 for w in POS_WORDS if w in low)
    neg = sum(1 for w in NEG_WORDS if w in low)
    hi_a = sum(1 for w in HIGH_AROUSAL_WORDS if w in low)
    valence = 0.5 + 0.14 * pos - 0.14 * neg
    arousal = 0.36 + 0.12 * hi_a + (0.08 if len(text.strip()) <= 8 else 0.0)
    return (
        round(max(0.1, min(0.95, valence)), 3),
        round(max(0.15, min(0.95, arousal)), 3),
    )


def parse_lyrics(lyrics_path: Path, total_duration: float) -> list[dict]:
    raw_lines = [ln.strip() for ln in lyrics_path.read_text(encoding="utf-8").splitlines() if ln.strip()]
    timed: list[tuple[float, str]] = []
    plain: list[str] = []

    for line in raw_lines:
        m = LRC_LINE_RE.match(line)
        if m:
            tags_str, content = m.group(1), m.group(2).strip()
            if not content:
                continue
            for tm in LRC_TAG_RE.finditer(tags_str):
                mins = int(tm.group(1))
                secs = int(tm.group(2))
                frac = tm.group(3) or "0"
                ms = int(frac.ljust(3, "0")[:3])
                timed.append((mins * 60.0 + secs + ms / 1000.0, content))
        else:
            # Skip LRC metadata tags like [ar:...] [ti:...]
            if re.fullmatch(r"\[[a-zA-Z]+:.*\]", line):
                continue
            plain.append(line)

    entries: list[dict] = []
    if timed:
        timed.sort(key=lambda x: x[0])
        for idx, (st, txt) in enumerate(timed):
            nxt = timed[idx + 1][0] if idx + 1 < len(timed) else max(total_duration, st + 3.0)
            end = round(min(nxt - 0.05, st + 6.0), 2)
            end = max(round(st + 0.8, 2), end)
            v, a = score_lyric_mood(txt)
            entries.append({
                "index": idx + 1,
                "start": round(st, 2),
                "end": end,
                "text": txt,
                "text_valence": v,
                "text_arousal": a,
                "timed_source": "lrc",
            })
    elif plain:
        usable_start = 0.35
        usable_dur = max(1.0, total_duration - 0.7)
        weights = [max(4, len(t)) for t in plain]
        total_w = float(sum(weights))
        cursor = usable_start
        for idx, (txt, w) in enumerate(zip(plain, weights)):
            span = usable_dur * (w / total_w)
            st = round(cursor, 2)
            end = round(cursor + max(0.9, span - 0.18), 2)
            cursor += span
            v, a = score_lyric_mood(txt)
            entries.append({
                "index": idx + 1,
                "start": st,
                "end": min(round(total_duration - 0.25, 2), end),
                "text": txt,
                "text_valence": v,
                "text_arousal": a,
                "timed_source": "estimated_even",
            })
    return entries


def main() -> int:
    parser = argparse.ArgumentParser(description="Analyze audio, video, and lyrics into mood_timeline.json")
    parser.add_argument("--audio", default="", help="Path to audio file (mp3/wav/m4a/flac)")
    parser.add_argument("--video", default="", help="Path to reference MV video (mp4/mov)")
    parser.add_argument("--lyrics", default="", help="Path to .lrc or plain .txt lyrics")
    parser.add_argument("--duration", type=float, default=12.0, help="Fallback duration in seconds when text-only")
    parser.add_argument("--out", required=True, help="Output directory for mood_timeline.json")
    args = parser.parse_args()

    audio_path = Path(args.audio).expanduser() if args.audio.strip() else None
    video_path = Path(args.video).expanduser() if args.video.strip() else None
    lyrics_path = Path(args.lyrics).expanduser() if args.lyrics.strip() else None

    if not any([audio_path, video_path, lyrics_path]):
        print("ERROR: Provide at least one of --audio, --video, or --lyrics.", file=sys.stderr)
        return 2

    for label, p in [("audio", audio_path), ("video", video_path), ("lyrics", lyrics_path)]:
        if p is not None and not p.is_file():
            print(f"ERROR: {label} file not found: {p}", file=sys.stderr)
            return 2

    out_dir = Path(args.out).expanduser().resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    acoustic = None
    video_visual = None
    media_source = audio_path or video_path

    if media_source is not None:
        try:
            samples, sr, _ = decode_to_mono_wav(media_source)
            acoustic = analyze_acoustic(samples, sr)
        except Exception as exc:
            print(f"ERROR: Failed to analyze media audio: {exc}", file=sys.stderr)
            return 1

    total_duration = acoustic["duration_sec"] if acoustic else max(3.0, float(args.duration))

    if video_path is not None:
        video_visual = analyze_video_visuals(video_path, out_dir, total_duration)

    lyrics = parse_lyrics(lyrics_path, total_duration) if lyrics_path else []

    if video_path is not None:
        mode = "video_plus_audio"
    elif audio_path is not None:
        mode = "audio_plus_lyrics" if lyrics else "audio_only"
    else:
        mode = "lyrics_only"

    # Build unified sections (acoustic-led if audio exists, else lyrics-led)
    if acoustic:
        sections = acoustic["sections"]
        # Blend lyric text valence into matching sections
        for sec in sections:
            matched = [l for l in lyrics if l["start"] < sec["end"] and l["end"] > sec["start"]]
            if matched:
                txt_v = float(np.mean([l["text_valence"] for l in matched]))
                sec["valence"] = round(0.55 * sec["valence"] + 0.45 * txt_v, 3)
                sec["lyrics"] = [l["text"] for l in matched]
            else:
                sec["lyrics"] = []
    else:
        sections = []
        for idx, l in enumerate(lyrics):
            # Natural dramatic arc uplift near 2/3 mark when text-only
            arc_boost = 0.16 if (len(lyrics) >= 3 and idx == len(lyrics) - 2) else 0.0
            sections.append({
                "index": idx + 1,
                "start": l["start"],
                "end": l["end"],
                "section": "climax" if arc_boost > 0 else ("intro_verse" if idx == 0 else "verse"),
                "arousal": round(min(0.95, l["text_arousal"] + arc_boost), 3),
                "valence": l["text_valence"],
                "lyrics": [l["text"]],
            })

    payload = {
        "mode": mode,
        "duration_sec": total_duration,
        "acoustic_metrics": acoustic,
        "video_visual_mood": video_visual,
        "sections": sections,
        "lyrics": lyrics,
    }

    out_json = out_dir / "mood_timeline.json"
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK: wrote {out_json} (mode={mode}, duration={total_duration}s, sections={len(sections)}, lyrics={len(lyrics)})")
    if video_visual and video_visual.get("contact_sheet"):
        print(f"OK: wrote {video_visual['contact_sheet']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
