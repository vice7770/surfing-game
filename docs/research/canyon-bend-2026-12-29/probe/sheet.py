import sys
from PIL import Image, ImageDraw, ImageFont
# sheet.py out cols width file[=label] ...
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',16)
for a in sys.argv[4:]:
    p,_,l=a.partition('='); im=Image.open(p).convert('RGB'); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    d=ImageDraw.Draw(im); l=l or p.split('/')[-1]; b=d.textbbox((8,6),l,font=f); d.rectangle((0,0,b[2]+8,b[3]+6),fill='white'); d.text((8,6),l,fill='black',font=f); ims.append(im)
h=max(i.height for i in ims); rows=-(-len(ims)//cols); s=Image.new('RGB',(cols*w+(cols-1)*6,rows*h+(rows-1)*6),'white')
for k,i in enumerate(ims): s.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
s.save(out,quality=90); print(out,s.size)
