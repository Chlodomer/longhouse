#!/bin/bash
# Input stems are the project's original ElevenLabs generations.
set -euo pipefail
cd "${1:?Supply the audio stem directory}"
ffmpeg -y -loglevel error -i music.mp3 -i wind.mp3 -i hearth.mp3 -i wood.mp3 -filter_complex "
[0:a]aresample=48000,highpass=f=50,acompressor=threshold=0.07:ratio=2.5:attack=60:release=400,volume=3dB,afade=t=in:d=1,afade=t=out:st=34:d=3[score];
[1:a]aresample=48000,lowpass=f=6700,volume=16dB,afade=t=in:d=1,afade=t=out:st=6.9:d=3.4,atrim=end=11,asplit=2[wind][tail];
[tail]areverse,volume=0.56,afade=t=out:st=9:d=2,adelay=26000:all=1[air];
[2:a]aresample=48000,highpass=f=50,volume=14dB,alimiter=limit=0.27:level=0:attack=3:release=80,afade=t=in:d=5.5,afade=t=out:st=10:d=7,adelay=9500:all=1[fire];
[3:a]aresample=48000,volume=9dB,asplit=2[w1][w2];
[w1]adelay=7400:all=1[door];
[w2]asetrate=40000,aresample=48000,volume=.72,adelay=26900:all=1[stall];
[score][wind][air][fire][door][stall]amix=inputs=6:normalize=0,alimiter=limit=.79:level=0:latency=1,atrim=end=37[mix]" -map '[mix]' -c:a pcm_s24le mix.wav
