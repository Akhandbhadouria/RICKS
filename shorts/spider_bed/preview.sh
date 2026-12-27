set -eu
cd out/spider_bed/cinema
test -s preview/0589.jpg
ffmpeg -v error -y -framerate 30 -i preview/%04d.jpg -i ../spider_bed_en.mp4 -map 0:v -map 1:a -t 19.666667 -af 'afade=t=out:st=19.39:d=0.275' -ar 48000 -c:a aac -b:a 224k -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 6 -preset veryfast -crf 15 -movflags +faststart Spider-Cinema-Preview.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels,r_frame_rate -of compact Spider-Cinema-Preview.mp4
ffmpeg -v error -y -i Spider-Cinema-Preview.mp4 -vf 'fps=2,scale=99:176,tile=8x5' -frames:v 1 -q:v 2 review.jpg
../../../.venv312/bin/python sheet.py preview
