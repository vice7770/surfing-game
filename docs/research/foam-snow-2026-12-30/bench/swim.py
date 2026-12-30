# swim.py <hour> [steps a b]: does the swells' shade stay on the pile? Out of the strip's pictures m-<step>-<hour>-{today,flat,new}.png
# S = new less flat (the swells' own shade). The pile's travel between two steps comes from the FLAT pictures alone (best match of 64 x 40 tiles, up to 24 pixels), in the standing foam right of the surfer.
# Then: how alike S is at the next step at that travel (1 = it went with the foam), against S left where it was; and how much of its strength changes from step to step.
import sys,numpy as np
from PIL import Image
D=__import__('os').environ['N']+'/foamsnow/out/'; hour=sys.argv[1]; a,b=(int(v) for v in sys.argv[2:4]) if len(sys.argv)>3 else (1190,1201)
def L(s,k): return np.asarray(Image.open(f'{D}m-{s}-{hour}-{k}.png').convert('RGB')).astype(np.float32)@np.array([.2126,.7152,.0722],np.float32)
flat={s:L(s,'flat') for s in range(a,b+1)}; new={s:L(s,'new') for s in range(a,b+1)}; H,W=40,64; R=24
cc=lambda x,y:float((x*y).sum()/np.sqrt((x*x).sum()*(y*y).sum()+1e-9))
tot=[]
for s in range(a,b):
    S0,S1=new[s]-flat[s],new[s+1]-flat[s+1]; rows=[]
    for y in range(330,500-H,H//2):
        for x in range(1040,1600-W-R,W//2):
            t=S0[y:y+H,x:x+W]
            if np.sqrt((t*t).mean())<4: continue
            p=flat[s][y:y+H,x:x+W]; p=p-p.mean(); best=(-2,0,0)
            for dy in range(-12,13,2):
                for dx in range(-R,R+1,2):
                    q=flat[s+1][y+dy:y+dy+H,x+dx:x+dx+W]
                    if q.shape!=p.shape: continue
                    c=cc(p,q-q.mean())
                    if c>best[0]: best=(c,dy,dx)
            c,dy,dx=best
            if c<0.5: continue
            u=S1[y+dy:y+dy+H,x+dx:x+dx+W]; rows.append((c,cc(t,u),cc(t,S1[y:y+H,x:x+W]),np.sqrt((t*t).mean()),np.sqrt(((u-t)**2).mean()),np.hypot(dx,dy)))
    r=np.array(rows); tot.append(r); print(f'{s}->{s+1}: {len(r)} tiles, foam itself alike {r[:,0].mean():.2f}, travel {r[:,5].mean():.1f} px | shade alike along with it {r[:,1].mean():.2f}, left in place {r[:,2].mean():.2f} | strength {r[:,3].mean():.1f}, change a step {r[:,4].mean():.1f}')
r=np.concatenate(tot); print(f'{hour} all: shade alike along with the foam {r[:,1].mean():.2f}, in place {r[:,2].mean():.2f}, foam itself {r[:,0].mean():.2f}; strength {r[:,3].mean():.1f}, change a step {r[:,4].mean():.1f} of 255')
# blinks: a pixel of the band that goes one way and back over three steps by more than 12
for k,P in (('flat',flat),('new',new)):
    n=[]; 
    for s in range(a+1,b): u=P[s][330:500,1040:1600]-P[s-1][330:500,1040:1600]; v=P[s][330:500,1040:1600]-P[s+1][330:500,1040:1600]; n.append(((u*v>0)&(np.minimum(abs(u),abs(v))>12)).mean())
    print(f'  {k}: there and back by more than 12 within three steps: {100*np.mean(n):.2f} % of the pixels')
