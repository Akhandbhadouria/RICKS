import re,sys,base64,pathlib
from PIL import Image,ImageDraw,ImageFont
p=pathlib.Path(sys.argv[1])
board=Image.new('RGB',(1000,4*375),'#131922')
d=ImageDraw.Draw(board)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',17)
for i,f in enumerate(sorted(p.glob("*.png"))):
 im=Image.open(f)
 x=i%5*200;y=i//5*375
 board.paste(im.resize((189,336)),(x+5,y+3))
 d.text((x+8,y+344),f'00:{3*i:02d}',font=font,fill='#ffcd65')
board.save(p/'preview.jpg',quality=94)
