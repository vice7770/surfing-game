# follow.py stem a b x0,y0,x1,y1 [patch] [suffix]: how much of the foam's pattern lasts from one picture to the next.
# Each patch is looked for in the next picture, to a quarter of a point; 1 = the same pattern, moved. "chance": against the picture
# up to 11 later. "ruler": the same picture moved by a part of a point and sent through JPEG again: what this measure can give at best.
import io,sys,numpy as np
from PIL import Image
from numpy.lib.stride_tricks import sliding_window_view as sw
s,a,b,bx=sys.argv[1:5]; W=int(sys.argv[5]) if len(sys.argv)>5 else 16; suf=sys.argv[6] if len(sys.argv)>6 else ''
x0,y0,x1,y1=map(int,bx.split(',')); a=int(a); b=int(b); R=13; M=R+4; box=(x0-M,y0-M,x1+M,y1+M)
load=lambda n:Image.open(f'{s}-{n:05d}{suf}.jpg').convert('L').crop(box)
arr=lambda i:np.asarray(i).astype(np.float32)
def pairs(p,Q):
    q=arr(Q); f=arr(Q.resize((Q.width*4,Q.height*4),Image.BICUBIC)); o=[]
    for y in range(M,p.shape[0]-M-W+1,W):
        for x in range(M,p.shape[1]-M-W+1,W):
            u=p[y:y+W,x:x+W]; u=u-u.mean(); su=(u*u).sum()**.5
            if su<W*4: continue
            v=sw(q[y-R:y+W+R,x-R:x+W+R],(W,W)); n=v.shape[1]; v=v.reshape(-1,W*W); v=v-v.mean(1,keepdims=True)
            c=(v@u.ravel())/(su*np.sqrt((v*v).sum(1))+1e-6); k=int(c.argmax()); best=c[k]; X=4*(x-R+k%n); Y=4*(y-R+k//n)
            for dy in range(-3,4):
                for dx in range(-3,4):
                    w=f[Y+dy+1:Y+dy+1+4*W:4,X+dx+1:X+dx+1+4*W:4]
                    if w.shape!=(W,W): continue
                    w=w-w.mean(); best=max(best,(u*w).sum()/(su*(w*w).sum()**.5+1e-6))
            o.append(best)
    return o
P=[load(n) for n in range(a,b+1)]; g=min(11,b-a)
one=sum((pairs(arr(P[i]),P[i+1]) for i in range(b-a)),[]); far=sum((pairs(arr(P[i]),P[i+g]) for i in range(b-a+1-g)),[])
def moved(i,dx,dy):
    m=i.transform(i.size,Image.AFFINE,(1,0,dx,0,1,dy),Image.BICUBIC); t=io.BytesIO(); m.save(t,'JPEG',quality=93); return Image.open(t)
rul=sum((pairs(arr(P[i]),moved(P[i],dx,dy)) for i,(dx,dy) in enumerate([(1.4,.6),(2.5,1.5),(.3,2.2)][:len(P)])),[])
print(s.split('/')[-1]+suf,'patch',W,'lasts %.2f'%np.median(one),'worst tenth %.2f'%np.percentile(one,10),'chance %.2f'%np.median(far),'ruler %.2f'%np.median(rul),len(one))
