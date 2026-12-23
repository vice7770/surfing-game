# follow-map.py stem a b box suffix out : median likeness by patch place, painted over the last picture
import sys,numpy as np
from PIL import Image,ImageDraw
from numpy.lib.stride_tricks import sliding_window_view as sw
s,a,b,bx,suf,out=sys.argv[1:7]; a=int(a); b=int(b); x0,y0,x1,y1=map(int,bx.split(',')); W=16; R=13
P=[np.asarray(Image.open(f'{s}-{n:05d}{suf}.jpg').convert('L')).astype(np.float32) for n in range(a,b+1)]
im=Image.open(f'{s}-{(a+b)//2:05d}{suf}.jpg').convert('RGB'); d=ImageDraw.Draw(im,'RGBA')
for y in range(y0,y1-W+1,W):
    row=[]
    for x in range(x0,x1-W+1,W):
        o=[]
        for p,q in zip(P,P[1:]):
            u=p[y:y+W,x:x+W]; u=u-u.mean(); su=(u*u).sum()**.5
            if su<W*4: continue
            v=sw(q[y-R:y+W+R,x-R:x+W+R],(W,W)).reshape(-1,W*W); v=v-v.mean(1,keepdims=True)
            o.append(((v@u.ravel())/(su*np.sqrt((v*v).sum(1))+1e-6)).max())
        m=np.median(o) if o else 1; row.append(m)
        d.rectangle((x,y,x+W-1,y+W-1),fill=(255,0,0,int(max(0,min(1,(0.95-m)/0.4))*190)))
    print(y,' '.join('%2d'%int(100*min(m,.99)) for m in row))
im.crop((x0-20,y0-20,x1+20,y1+20)).resize(((x1-x0+40)*2,(y1-y0+40)*2),3).save(out)
