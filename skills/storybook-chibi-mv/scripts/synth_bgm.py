#!/usr/bin/env python3
"""Synthesize a gentle music-box + warm pad demo BGM (44.1kHz stereo WAV) for lyrics-only projects."""

from __future__ import annotations

import argparse
import math
import wave
from pathlib import Path

import numpy as np


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def synthesize(duration: float, out_path: Path, mood: str = "warm") -> None:
    sr = 44100
    n = max(sr, int(sr * duration))
    t = np.linspace(0.0, duration, n, endpoint=False)
    left = np.zeros(n, dtype=np.float64)
    right = np.zeros(n, dtype=np.float64)

    def add_note(start_s: float, midi: float, amp: float = 0.18, dur: float = 2.2, pan: float = 0.0) -> None:
        i0 = int(start_s * sr)
        length = min(int(dur * sr), n - i0)
        if length <= 0 or i0 < 0:
            return
        nt = np.arange(length) / sr
        f = midi_to_hz(midi)
        attack = np.minimum(nt / 0.012, 1.0)
        decay = np.exp(-nt * 2.1)
        sig = (
            1.0 * np.sin(2.0 * np.pi * f * nt)
            + 0.28 * np.sin(2.0 * np.pi * f * 2.0 * nt) * np.exp(-nt * 4.0)
            + 0.08 * np.sin(2.0 * np.pi * f * 3.0 * nt) * np.exp(-nt * 6.5)
        ) * attack * decay * amp
        left[i0 : i0 + length] += sig * math.sqrt(0.5 * (1.0 - pan))
        right[i0 : i0 + length] += sig * math.sqrt(0.5 * (1.0 + pan))

    def add_pad(start_s: float, end_s: float, midis: list[int], amp: float = 0.14) -> None:
        i0 = int(start_s * sr)
        i1 = min(int(end_s * sr), n)
        length = i1 - i0
        if length <= 0:
            return
        nt = np.arange(length) / sr
        env = np.minimum(nt / 0.5, 1.0) * np.minimum((length / sr - nt) / 0.7, 1.0)
        for m in midis:
            f = midi_to_hz(m)
            s_l = np.sin(2.0 * np.pi * (f * 0.999) * nt) + 0.18 * np.sin(2.0 * np.pi * f * 2.0 * nt)
            s_r = np.sin(2.0 * np.pi * (f * 1.001) * nt) + 0.18 * np.sin(2.0 * np.pi * f * 2.0 * nt)
            left[i0:i1] += s_l * env * amp / len(midis)
            right[i0:i1] += s_r * env * amp / len(midis)

    chords = (
        [[53, 57, 60, 64], [55, 59, 62, 64], [52, 55, 59, 62], [48, 55, 60, 64]]
        if mood == "warm"
        else [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64]]
    )
    span = duration / len(chords)
    for idx, ch in enumerate(chords):
        add_pad(max(0.0, idx * span - 0.15), min(duration, (idx + 1) * span + 0.25), ch)

    scale = [72, 74, 76, 79, 81, 79, 76, 74] if mood == "warm" else [69, 72, 74, 76, 79, 76, 74, 72]
    step = 0.42
    cur = 0.22
    idx = 0
    while cur < duration - 0.35:
        midi = scale[idx % len(scale)]
        # Natural gentle energy rise in middle third (climax)
        frac = cur / duration
        amp = 0.16 + (0.08 if 0.33 <= frac <= 0.72 else 0.0)
        pan = -0.14 if idx % 2 == 0 else 0.14
        add_note(cur, midi, amp=amp, dur=2.2, pan=pan)
        if idx % 3 == 0:
            add_note(cur, chords[min(len(chords) - 1, int(frac * len(chords)))][0], amp=0.10, dur=2.4, pan=0.0)
        cur += step
        idx += 1

    delay = int(0.26 * sr)
    left[delay:] += right[:-delay] * 0.22
    right[delay:] += left[:-delay] * 0.22

    fade = np.minimum(t / 0.3, 1.0) * np.minimum((duration - t) / 0.6, 1.0)
    left *= fade
    right *= fade
    peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))), 1e-6)
    stereo = np.stack([left * (0.82 / peak), right * (0.82 / peak)], axis=1)
    pcm = (stereo * 32767.0).astype(np.int16)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize gentle music-box BGM WAV")
    parser.add_argument("--duration", type=float, default=10.0)
    parser.add_argument("--mood", choices=("warm", "melancholy"), default="warm")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    out_path = Path(args.out).expanduser().resolve()
    synthesize(max(2.0, args.duration), out_path, mood=args.mood)
    print(f"OK: generated BGM {out_path} ({args.duration}s, mood={args.mood})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
