from pathlib import Path
from html import escape
import re,json,base64
root=Path('out/train_vs_snail')
words=json.loads(re.search(r'= (\[.*?\]);?$',Path('shorts/train_vs_snail/timing.ts').read_text(),re.M)[1])
pics=sorted((root/'board').glob('f*.jpg'))
assert len(pics)==84
parts=['''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Train vs Snail • 84 frames</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#101c28;color:#f5f6f7;font:16px/1.4 system-ui}header,main{margin:auto;max-width:1250px;padding:22px}header{padding-bottom:0}h1{margin:4px 0;letter-spacing:-1px}small,b,strong{color:#ffd18a}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr));gap:16px}button{border:none;background:#1d2e40;font:inherit;text-align:left;padding:12px;display:flex;color:inherit;flex-direction:column;gap:10px;cursor:zoom-in;border-radius:12px}button:hover,button:focus{outline:2px solid #ffcf82}span{display:flex;width:100%;justify-content:space-between;align-items:center}img{width:100%;border-radius:6px}dialog{background:#142637;color:white;border:1px solid #6f869a;max-width:min(92vw,420px);border-radius:12px;cursor:zoom-out}dialog::backdrop{background:#05101cdf}dialog img{max-height:70vh;object-fit:contain;margin:10px 0}summary{cursor:pointer}pre{white-space:pre-wrap;font-size:12px}
</style><header><small>STORYBOARD &nbsp; / &nbsp; 84 FRAMES &nbsp; / &nbsp; 30 FPS</small><h1>Train vs Snail</h1>Open any frame and use the arrow keys to step through the story. Click again to close.
<details><summary>Kit checks</summary><pre>''',escape((root/'checks.log').read_text()),'</pre></details><details><summary>Environment scan</summary><pre>',escape((root/'env_frames.log').read_text()),'</pre></details></header><main>']
for i,p in enumerate(pics):
 f=int(p.stem[1:])
 w=min(words,key=lambda w:abs(f-(w['f0']+w['f1'])/2))
 msg=' '.join(('<strong>'+escape(k['t'])+'</strong>') if k is w else escape(k['t']) for k in words if k['s']==w['s'])
 if f>2101:msg='[Laughter]'
 parts.append(f'<button><span><b>#{i+1:02d}</b> {f//1800:02d}:{f%1800/30:05.2f} &nbsp; f{f:04d}</span><img alt="Frame {i+1}" src="data:image/jpeg;base64,{base64.b64encode(p.read_bytes()).decode()}"><div>{msg}</div></button>')
parts.append('''</main><dialog></dialog><script>
const frames=[...document.querySelectorAll('button')],dlg=document.querySelector('dialog');let n=0;
function show(i){n=Math.max(0,Math.min(frames.length-1,i));dlg.innerHTML=frames[n].innerHTML;if(!dlg.open)dlg.showModal()}
frames.forEach((b,i)=>b.onclick=()=>show(i));dlg.onclick=()=>dlg.close();document.onkeydown=e=>{if(dlg.open&&['ArrowRight','ArrowLeft'].includes(e.key))show(n+(e.key==='ArrowRight'?1:-1))}</script></html>''')
(root/'storyboard.html').write_text(''.join(parts))
