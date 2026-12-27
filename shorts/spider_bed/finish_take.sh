set -eu
D=out/spider_bed
.venv312/bin/python shorts/spider_bed/continuous_audio.py
node shorts/spider_bed/checks.ts
ffmpeg -nostats -i "$D/spider_bed_mix.wav" -af loudnorm=I=-14:TP=-1.7:LRA=9:print_format=json -f null - 2>logs/spider_loud.log
params=$(.venv312/bin/python -c 'import json; m=json.loads("{"+open("logs/spider_loud.log").read().split("{")[-1].split("}")[0]+"}");print(":".join(["measured_"+(k.upper() if k!="thresh" else k)+"="+m["input_"+k] for k in ("i","tp","lra","thresh")]+["offset="+m["target_offset"]]))')
ffmpeg -v error -y -framerate 30 -i "$D/one_take/%04d.jpg" -i "$D/spider_bed_mix.wav" -af "loudnorm=I=-14:TP=-1.7:LRA=9:$params" -ar 48000 -c:a aac -b:a 224k -vf 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 6 -preset veryfast -crf 16 -movflags +faststart -metadata title='Spider vs Stickman · One Take' "$D/spider_bed_en.mp4"
sh scripts/black_scan.sh "$D/spider_bed_en.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration,channels,r_frame_rate -of compact "$D/spider_bed_en.mp4"
ffmpeg -v error -y -i "$D/spider_bed_en.mp4" -vf 'fps=1,scale=108:192,tile=7x9' -frames:v 1 -q:v 2 "$D/stills/continuous/final.jpg"
