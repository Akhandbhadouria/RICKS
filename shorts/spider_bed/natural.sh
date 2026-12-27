set -eu
.venv312/bin/python shorts/spider_bed/natural_audio.py
cd out/spider_bed/cinema/natural
test -s 0569.jpg
ffmpeg -v error -y -framerate 30 -i %04d.jpg -i performance.wav -t 19 -af 'atempo=1.012,atrim=duration=19,afade=t=out:st=18.91:d=0.09,loudnorm=I=-14:TP=-1.8:LRA=8' -ar 48000 -c:a aac -b:a 224k -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 6 -preset veryfast -crf 15 -movflags +faststart Spider-Bed-19s.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels,r_frame_rate -of compact Spider-Bed-19s.mp4
ffmpeg -v error -y -i Spider-Bed-19s.mp4 -vf 'fps=2,scale=99:176,tile=8x5' -frames:v 1 -q:v 2 review.jpg
