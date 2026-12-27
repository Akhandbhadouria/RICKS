#!/bin/sh
# joins the rendered chunks of a short (no re-encoding) and lays the English mix (out/<short>/mix_en.wav) under them: sh scripts/assemble.sh <short>
set -e; [ -n "$1" ] || { echo "usage: sh scripts/assemble.sh <short>"; exit 1; }; O=out/$1; N=$(node -p "require('./$O/render/chunks.json').length"); L=$O/render/list.txt; : > $L
[ "$(ls $O/render/c*_*[0-9].mp4 | wc -l | tr -d ' ')" = "$N" ] || { echo "chunks missing"; exit 1; }
for f in $O/render/c*_*[0-9].mp4; do echo "file '$(basename $f)'" >> $L; done
mkdir -p $O/final; ffmpeg -v error -y -f concat -safe 0 -i $L -i $O/mix_en.wav -map 0:v -map 1:a -c:v copy -af "volume=0.35dB,aresample=192000,alimiter=limit=0.74:attack=3:release=80:level=false,aresample=48000" -c:a aac -b:a 320k -ar 48000 -movflags +faststart $O/final/final_english_video.mp4
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,nb_read_packets,duration,sample_rate -of compact $O/final/final_english_video.mp4; ls -la $O/final
