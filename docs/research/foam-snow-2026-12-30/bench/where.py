# where.py: at which places small patches go there and back more in one kind than in another: a map over the picture, 32 x 32, summed over the steps (camera's own travel of each tile taken out by today's pictures)
import sys,numpy as np
from PIL import Image
D=__import__('os').environ['N']+'/foamsnow/out/'; A=int(sys.argv[1]); h=sys.argv[2]; B=32
P={k:[np.asarray(Image.open(f'{D}m-{s}-{h}-{k}.png').convert('RGB')).astype(np.float32)@np.array([.2126,.7152,.0722],np.float32) for s in range(A,A+12)] for k in ('today',*sys.argv[3].split(','))}
def follow(a,b,y,x):
    p=a[y:y+B,x:x+B]; p=p-p.mean(); best=(-2,0,0)
    for dy in range(-10,11):
        for dx in range(-12,13):
            if y+dy<0 or y+dy+B>900 or x+dx<0 or x+dx+B>1600: continue
            q=b[y+dy:y+dy+B,x+dx:x+dx+B]; q=q-q.mean(); c=(p*q).sum()/np.sqrt((p*p).sum()*(q*q).sum()+1e-9)
            if c>best[0]: best=(c,dy,dx)
    return best
ys=range(400,880,B); xs=range(0,1600,B); M={k:np.zeros((len(ys),len(xs))) for k in P}
for i in range(1,11,3):
    for r,y in enumerate(ys):
        for c,x in enumerate(xs):
            if P['today'][i][y:y+B,x:x+B].mean()<110: continue
            a,b=follow(P['today'][i],P['today'][i-1],y,x),follow(P['today'][i],P['today'][i+1],y,x)
            if min(a[0],b[0])<.6: continue
            for k in P:
                m=P[k][i][y:y+B,x:x+B]; u=m-P[k][i-1][y+a[1]:y+a[1]+B,x+a[2]:x+a[2]+B]; v=m-P[k][i+1][y+b[1]:y+b[1]+B,x+b[2]:x+b[2]+B]; U,V=(z.reshape(4,8,4,8).mean((1,3)) for z in (u,v)); M[k][r,c]+=((U*V>0)&(np.minimum(abs(U),abs(V))>4)).sum()
t=M['today']; band=slice(5,9) if A==714 else slice(0,4)
print(h,A,'all foam in view:',' | '.join(f"{k} {int(M[k].sum())} ({100*(M[k].sum()/t.sum()-1):+.0f}%)" for k in M),'\n   foot of the pile, rows '+f"{ys[band][0]} to {ys[band][-1]+B}:",' | '.join(f"{k} {int(M[k][band].sum())}" for k in M))
