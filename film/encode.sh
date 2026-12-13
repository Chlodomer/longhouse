#!/bin/bash
# Run from film/ once picture.mp4 and mix.wav are in the work directory.
set -euo pipefail
work=${1:?Pass the work directory}
ffmpeg -loglevel error -y -i "$work/picture.mp4" -i "$work/mix.wav" -c:v copy -af volume=3dB -c:a aac -b:a 192k -movflags +faststart "../../House 12 - Walkthrough.mp4"
ffmpeg -loglevel error -y -i "$work/picture.mp4" -i "$work/mix.wav" \
 -filter_complex "[0:v]split[v][s];[s]trim=end_frame=1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.1[still];[v][still]xfade=transition=fade:duration=1:offset=36,format=yuv420p[loop]" \
 -map '[loop]' -map 1:a -t 37 -af volume=3dB -c:v libx264 -preset medium -crf 22 -maxrate 5M -bufsize 7M -g 48 -c:a aac -b:a 160k -movflags +faststart ../docs/house-12.mp4
