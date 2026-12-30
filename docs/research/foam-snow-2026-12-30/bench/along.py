# along.py: there and back in the standing foam, counted along with the foam: each 64 x 40 tile is followed over three steps by TODAY's pictures, and the same places are read in every kind
import os,sys,numpy as np
A=int(os.environ.get('FROM',1190)); HOURS=os.environ.get('HOURS','midday,sunset,dawn').split(','); X0,X1,Y0,Y1=(int(v) for v in os.environ.get('BOX','1060,1510,335,456').split(','))
KINDS=('today',*sys.argv[1:])
from PIL import Image
D=__import__('os').environ['N']+'/foamsnow/out/'; H,W,R=40,64,24
cc=lambda x,y:float((x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum()+1e-9))
def follow(a,b,y,x):
  p=a[y:y+H,x:x+W]; p=p-p.mean(); best=(-2,0,0)
  for dy in range(-12,13):
    for dx in range(-R,R+1):
      if y+dy<0 or x+dx<0 or x+dx+W>1600: continue
      q=b[y+dy:y+dy+H,x+dx:x+dx+W]; c=cc(p,q-q.mean())
      if c>best[0]: best=(c,dy,dx)
  return best
for h in HOURS:
  P={k:[np.asarray(Image.open(f'{D}m-{s}-{h}-{k}.png').convert('RGB')).astype(np.float32)@np.array([.2126,.7152,.0722],np.float32) for s in range(A,A+12)] for k in KINDS}
  out={k:[] for k in P}; tiles={k:[] for k in P}
  for i in range(1,11,2):
    for y in range(Y0,Y1,40):
      for x in range(X0,X1,64):
        a,b=follow(P['today'][i],P['today'][i-1],y,x),follow(P['today'][i],P['today'][i+1],y,x)
        if min(a[0],b[0])<.6: continue
        for k in P:
          m=P[k][i][y:y+H,x:x+W]; u=m-P[k][i-1][y+a[1]:y+a[1]+H,x+a[2]:x+a[2]+W]; v=m-P[k][i+1][y+b[1]:y+b[1]+H,x+b[2]:x+b[2]+W]
          out[k].append(((u*v>0)&(np.minimum(abs(u),abs(v))>12)).mean()); U,V=(z.reshape(5,8,8,8).mean((1,3)) for z in (u,v)); tiles[k].append(((U*V>0)&(np.minimum(abs(U),abs(V))>4)).mean())
  t=np.mean(out['today']),np.mean(tiles['today']); print(h,len(out['today']),'tiles followed:','\n    '.join(f'{k.ljust(6)} spread {np.mean([np.percentile(a[Y0:Y1,X0:X1],90)-np.percentile(a[Y0:Y1,X0:X1],10) for a in P[k]]):.0f}, there and back {100*np.mean(out[k]):.2f}% ({100*(np.mean(out[k])/t[0]-1):+.0f}%), 8 x 8 means {100*np.mean(tiles[k]):.2f}% ({100*(np.mean(tiles[k])/t[1]-1):+.0f}%)' for k in P))
