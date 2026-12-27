from pathlib import Path
import json
from faster_whisper import WhisperModel
for lang,model,code in [('english','small.en','en'),('hindi','base','hi')]:
 m=WhisperModel(model,device='cpu',compute_type='int8',cpu_threads=4,local_files_only=True)
 segments,_=m.transcribe(str(Path.home()/f'Downloads/train_vs_snail_{lang}.mp3'),language=code,word_timestamps=True,beam_size=2,temperature=0,condition_on_previous_text=False)
 w=[]
 for s in segments:
  print(lang,s.start,s.end,s.text,flush=True)
  w.extend(dict(w=x.word.strip(),a=x.start,b=x.end) for x in s.words)
 Path(__file__).with_name('words_'+code+'.json').write_text(json.dumps(w,ensure_ascii=False))
 del m
