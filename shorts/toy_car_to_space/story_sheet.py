from PIL import Image,ImageFont,ImageDraw
import json,textwrap,sys
variant=sys.argv[1] if len(sys.argv)>1 else "review"
prefix="" if variant=="review" else variant+"_"
from pathlib import Path
p=Path('out/toy_car_to_space')
data=json.load(open('shorts/toy_car_to_space/sheet_frames.json'))
lines=Path('shorts/toy_car_to_space/voice_en.txt').read_text().splitlines()
sections=['Balloon power','The runaway tube','Launch and stabilization','Stage separation','Leaving Earth','The return home']
fonts='/System/Library/Fonts/Supplemental/Arial'
def font(s,b=True):return ImageFont.truetype(fonts+(' Bold' if b else '')+'.ttf',s)
for page,title in enumerate(sections):
 im=Image.new('RGB',(1840,2210),'#0d182b')
 d=ImageDraw.Draw(im)
 d.text((42,31),title,font=font(53),fill='white')
 d.text((1798,42),'TOY CAR TO SPACE    /    %02d  OF  06'%(page+1),anchor='ra',font=font(29),fill='#78dfde')
 d.text((42,103),'PLOT TWIST 2407     •     FRAME REVIEW     /     ESTIMATED ENGLISH TIMING',font=font(23),fill='#a7b9d3')
 for j in range(8):
  i=8*page+j;m=data[i];f=m['f'];t=f/30
  x=42+j%4*444;y=165+j//4*1014
  d.rounded_rectangle((x,y,x+420,y+985),radius=15,fill='#1d2c43')
  d.text((x+14,y+11),'%02d    /    %02d:%04.1f'%(i+1,t//60,t%60),font=font(25),fill='#ffc368')
  d.text((x+406,y+12),m['word'].upper(),anchor='ra',font=font(22),fill='#86e3df')
  src=p/variant/('f%04d.jpg'%f)
  q=Image.open(src if src.exists() else p/'review'/src.name).resize((414,736),Image.Resampling.LANCZOS)
  im.paste(q,(x+3,y+52))
  txt=lines[m['line']-1];words=txt.split();row='';rows=[]
  for w in words:
   if d.textlength(row+' '+w,font=font(25,False))>382:rows.append(row);row=''
   row=(row+' '+w).strip()
  rows.append(row)
  assert len(rows)<=5,rows
  d.multiline_text((x+17,y+808),'\n'.join(rows),font=font(25,False),fill='#f8fbff',spacing=6)
 im.save(p/(prefix+'story_%02d.jpg'%(page+1)),quality=94,subsampling=0)
