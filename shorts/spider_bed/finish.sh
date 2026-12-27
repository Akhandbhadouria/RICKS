set -eu
cd out/spider_bed
ffmpeg -v error -y -i mix.wav -af 'loudnorm=I=-14:TP=-1.7:LRA=9:measured_I=-19.39:measured_TP=-0.49:measured_LRA=5.6:measured_thresh=-30.16:offset=0.72' -ar 48000 -c:a aac -b:a 224k soundtrack.m4a
for i in {1..180}; do test -s frames/1799.jpg && break; sleep 1; done
test -s frames/1799.jpg
ffmpeg -v error -y -framerate 30 -i frames/%04d.jpg -i soundtrack.m4a -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 5 -preset veryfast -crf 16 -c:a copy -movflags +faststart -metadata title='Spider vs Stickman' Spider-vs-Stickman.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels,r_frame_rate -of compact Spider-vs-Stickman.mp4
ffmpeg -v error -y -i Spider-vs-Stickman.mp4 -vf 'fps=1/2,scale=144:256,tile=6x5' -frames:v 1 final-check.jpg
