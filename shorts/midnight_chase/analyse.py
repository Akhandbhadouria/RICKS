from faster_whisper import WhisperModel
import json,pathlib
for lang,name,model in [('en','english','small.en'),('hi','hindi','medium')]:
 m=WhisperModel(model,device='cpu',compute_type='int8',cpu_threads=5,local_files_only=True)
 s,_=m.transcribe(str(pathlib.Path.home()/f'Downloads/new_year_24_{name}_meme_mix.mp3'),language=lang,word_timestamps=True,beam_size=3,condition_on_previous_text=False)
 w=[]
 for t in s:
  print(t.start,t.end,t.text,flush=True)
  w.extend(dict(w=x.word.strip(),a=x.start,b=x.end) for x in t.words)
 pathlib.Path(__file__).with_name('heard_'+lang+'.json').write_text(json.dumps(w,ensure_ascii=False))
