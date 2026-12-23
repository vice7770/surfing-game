# track.py stem a b x0,y0,x1,y1 [suffix]: patches of 24 px followed to the next frame: how alike (1 = the same pattern moved), how far (px)
import sys,numpy as np
from PIL import Image
s,a,b,bx=sys.argv[1:5]; suf=sys.argv[5] if len(sys.argv)>5 else ''; x0,y0,x1,y1=map(int,bx.split(',')); W=24; R=9; out=[]; mv=[]; br=[]
g=lambda n:np.asarray(Image.open(f'{s}-{n:05d}{suf}.jpg').convert('L')).astype(float)
p=g(int(a))
for n in range(int(a)+1,int(b)+1):
    q=g(n); br.append(q[y0:y1,x0:x1].mean())
    for y in range(y0,y1-W,W):
        for x in range(x0,x1-W,W):
            u=p[y:y+W,x:x+W]; u=u-u.mean(); su=(u*u).sum()**.5
            if su<W*4: continue
            best=(-1,0,0)
            for dy in range(-R,R+1):
                for dx in range(-R,R+1):
                    v=q[y+dy:y+dy+W,x+dx:x+dx+W]; v=v-v.mean(); c=(u*v).sum()/(su*(v*v).sum()**.5+1e-9)
                    if c>best[0]: best=(c,dx,dy)
            out.append(best[0]); mv.append(best[1:])
    p=q
out=np.array(out); mv=np.array(mv); br=np.array(br)
print(s.split('/')[-1]+suf,bx,'patches',len(out),'alike median %.2f, worst tenth %.2f'%(np.median(out),np.percentile(out,10)),'moved px median',np.median(mv,0),'edge of search %.0f%%'%(100*(np.abs(mv).max(1)>=R).mean()),'brightness step %% mean %.2f max %.2f'%(100*np.abs(np.diff(br)/br[1:]).mean(),100*np.abs(np.diff(br)/br[1:]).max()))
