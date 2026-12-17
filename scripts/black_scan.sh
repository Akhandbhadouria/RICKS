#!/bin/sh
# Finds black / near-black stretches in a rendered video (a camera inside a wall, an empty frame): ffmpeg blackdetect.
#   sh scripts/black_scan.sh out/<short>/<short>_en.mp4
ffmpeg -v error -i "$1" -vf "blackdetect=d=0.25:pix_th=0.06" -an -f null - 2>&1 | grep black_start || echo "BLACK: none → PASS"
