set -eu
D=out/spider_bed
ffmpeg -nostats -i "$D/cinema/hi-premix.wav" -af loudnorm=I=-14:TP=-1.7:LRA=9:print_format=json -f null - 2>logs/spider-hi-loud.log
params=$(.venv312/bin/python -c 'import json;m=json.loads("{"+open("logs/spider-hi-loud.log").read().split("{")[-1].split("}")[0]+"}");print(":".join(["measured_"+k+"="+m["input_"+k] for k in ("i","tp","lra","thresh")]+["offset="+m["target_offset"]]))')
ffmpeg -v error -y -i "$D/cinema/hi-premix.wav" -af "loudnorm=I=-14:TP=-1.7:LRA=9:$params" -ar 48000 -c:a pcm_s24le "$D/spider_bed_mix_hi.wav"
ffmpeg -v error -y -i "$D/Spider-Bed-Relit.mp4" -i "$D/spider_bed_mix_hi.wav" -map 0:v -map 0:a -map 1:a -c copy -c:a:1 aac -b:a:1 224k -metadata:s:a:0 language=eng -metadata:s:a:1 language=hin -metadata:s:a:0 handler_name=English -metadata:s:a:1 handler_name=Hindi -disposition:a:0 default -disposition:a:1 0 -movflags +faststart "$D/Spider-Bed-Dual.mp4"
ffmpeg -v error -y -i "$D/Spider-Bed-Dual.mp4" -map 0:v -map 0:a:1 -disposition:a:0 default -c copy -movflags +faststart "$D/Spider-Bed-Hindi.mp4"
