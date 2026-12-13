#!/bin/bash
# Run from film/ on a ray-tracing capable Apple silicon Mac with Python, NumPy and ffmpeg.
set -euo pipefail
work=${1:?Pass a directory for the intermediate files}
mkdir -p "$work"
clang++ -std=c++17 -fobjc-arc -O3 -framework Metal -framework Foundation render.mm -o "$work/render"
python3 scene.py "$work/scene.bin"
python3 camera.py | "$work/render" "$work/scene.bin" shader.metal 1920 1080 24 |
  ffmpeg -y -loglevel error -f rawvideo -pixel_format rgba -video_size 1920x1080 -framerate 24 -i - \
    -vf 'scale=out_color_matrix=bt709,format=yuv420p,hqdn3d=2:2:3:3' -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:v libx264 -preset fast -crf 15 -g 48 "$work/picture.mp4"
