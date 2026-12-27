#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p out
bash preview.sh --video --workers 2 --fps 24 --out "$PWD/out/picture.mp4"
ffmpeg -loglevel error -y -i out/picture.mp4 -i ../../../assets/audio/05_xiaozhen_guniang.mp3 -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/final.mp4
ffprobe -loglevel error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration out/final.mp4
