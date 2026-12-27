from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
import sys,json,re,textwrap
base=Path('out/train_vs_snail')
files=sorted((base/sys.argv[1]).glob('f*.jpg'))
words=json.loads(re.search(r'= (\[.*?\]);?$',Path('shorts/train_vs_snail/timing.ts').read_text(),re.M)[1])
def font(n,b=True):
 return ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial'+(' Bold' if b else '')+'.ttf',n)
def frame(p):return int(p.stem[1:])
for start in range(0,len(files),12):
 page=Image.new('RGB',(1464,2310),'#101d2b')
 d=ImageDraw.Draw(page)
 d.text((30,24),'TRAIN  /  VS  /  SNAIL',font=font(34),fill='#ffce81')
 d.text((1435,27),'STORYBOARD     /     %02d     —     %02d'%(start+1,min(start+12,len(files))),anchor='ra',font=font(23))
 for j,p in enumerate(files[start:start+12]):
  a=frame(p);idx=start+j
  x=28+j%4*360;y=94+j//4*734
  d.text((x,y),'%02d'%(idx+1),font=font(29),fill='#ffce81')
  d.text((x+324,y+5),'%02d:%05.2f    /    f%04d'%(a//1800,(a%1800)/30,a),anchor='ra',font=font(21))
  page.paste(Image.open(p).resize((324,576),Image.Resampling.LANCZOS),(x,y+42))
  lo=(frame(files[idx-1])+a)/2 if idx else -10
  hi=(a+frame(files[idx+1]))/2 if idx<len(files)-1 else 2200
  q=' '.join(w['t'] for w in words if lo<=w['f0']<hi)
  d.multiline_text((x,y+631),'\n'.join(textwrap.wrap(q or ('[laughter]' if a>2090 else '…'),29)),font=font(22,False),fill='#e7f2fc',spacing=4)
 page.save(base/(sys.argv[1]+'_%02d.jpg'%(start//12+1)),quality=94)
 page.resize((732,1155)).save(base/(sys.argv[1]+'_qa%02d.jpg'%(start//12+1)),quality=86)
