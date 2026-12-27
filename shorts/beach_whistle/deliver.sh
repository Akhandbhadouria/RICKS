#!/bin/bash
set -eu
cd "$(dirname "$0")/../.."
d=out/beach_whistle
if [[ $1 = video ]];then
 ffmpeg -v error -y -framerate 30 -start_number 0 -i "$d/render/%05d.jpg" -i "$d/master_en.wav" -c:v libx264 -preset veryfast -crf 15 -threads 6 -pix_fmt yuv420p -vf 'scale=out_color_matrix=bt709:out_range=tv' -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -ar 48000 -metadata:s:a:0 language=eng -movflags +faststart "$d/approved.mp4"
 mv "$d/approved.mp4" "$d/final/final_english_video.mp4"
else
 (cd shorts/beach_whistle && ../../.venv312/bin/python mix.py "$1")
 ffmpeg -y -v error -i "$d/mix_$1.wav" -af 'volume=3dB,alimiter=limit=0.86:attack=5:release=80:level=false:latency=true' -ar 48000 -c:a pcm_s24le "$d/master_$1.wav"
 if [[ $1 = hi ]];then
  ffmpeg -y -v error -i "$d/master_hi.wav" -c:a libmp3lame -b:a 256k -ar 48000 -ac 2 -metadata language=hin "$d/final/hindi_audio_track.mp3"
 fi
fi
