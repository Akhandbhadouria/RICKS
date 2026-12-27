from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
p=Path('out/balloon_rocket')
a,b=[Image.open(p/f'page{i}.png').convert('RGB') for i in (0,1)]
sheet=Image.new('RGB',(2000,1690),'#101c33')
d=ImageDraw.Draw(sheet)
def label(x,y,t,s=27,c='white',anchor='lm'):
 d.text((x,y),t,fill=c,anchor=anchor,font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',s))
label(40,60,'BALLOON ROCKET',48)
label(1960,60,'PLOT TWIST 2407     /     CAST REVIEW',28,'#93dce9','rm')
for i,name in enumerate(['01    THE INVENTOR','02    THE NEIGHBOR']):
 x=40+960*i
 label(x+16,138,name,32,'#ffce69')
 sheet.paste(a.crop((i*960,285,(i+1)*960,795)),(x,180))
 for j,t in enumerate(['Front','Three-quarter','Side','Back','Rear angle']):label(x+96+192*j,723,t,23,'white','mm')
for i,name in enumerate(['01    INVENTOR','02    NEIGHBOR']):
 y=765+i*450
 label(48,y+30,name,26,'#ffce69')
 sheet.paste(b.crop((0,540*i+105,1920,540*i+435)),(40,y+62))
 for j,t in enumerate(['Neutral','Smile','Surprise','Squint','Determined','Blink','Sad','Angry','Laugh']):label(40+int((j+.5)*1920/9),y+422,t,24,'white','mm')
sheet.save(p/'cast_updated.jpg',quality=96)
sheet.resize((800,676)).save('/tmp/balloon_cast_check.jpg')
