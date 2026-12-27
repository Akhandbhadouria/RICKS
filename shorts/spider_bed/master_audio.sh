set -eu
D=out/spider_bed/cinema
.venv312/bin/python shorts/spider_bed/master_audio.py
ffmpeg -nostats -i "$D/master.wav" -af loudnorm=I=-14:TP=-1.7:LRA=9:print_format=json -f null - 2>logs/master_loud.log
params=$(.venv312/bin/python -c 'import json;m=json.loads("{"+open("logs/master_loud.log").read().split("{")[-1].split("}")[0]+"}");print(":".join(["measured_"+k+"="+m["input_"+k] for k in ("i","tp","lra","thresh")]+["offset="+m["target_offset"]]))')
ffmpeg -v error -y -i "$D/master.wav" -af "loudnorm=I=-14:TP=-1.7:LRA=9:$params" -ar 48000 -c:a aac -b:a 224k "$D/master.m4a"
