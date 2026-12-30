# feet.py TAG SEA A B … : from the face's arrival (10 degrees along the board; else the throw) tenth by tenth: hips and body against the rear foot along the board, the front foot's share, tail, wet area, pace, turn. A game of another tag: TAG=ARM; a word after ~: only hands ending in it
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
from joint import *
sea=a[1].split(':') if len(a)>1 else ['']; REAR=-.559
def frame3(r):
    x,y,z,w=(r.c(k) for k in('qx','qy','qz','qw')); r.nose=np.stack([2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)],1); hor=np.maximum(np.hypot(r.nose[:,0],r.nose[:,2]),1e-6)
    r.along=np.degrees(np.arctan((r.c('slopeX')*r.nose[:,0]+r.c('slopeZ')*r.nose[:,2])/hor))
    o=np.stack([r.c(k) for k in 'xyz'],1); r.hip=((np.stack([r.c('h'+k) for k in 'xyz'],1)-o)*r.nose).sum(1)-REAR; r.body=((np.stack([r.c('b'+k) for k in 'xyz'],1)-o)*r.nose).sum(1)-REAR; r.front=(r.c('copz')-REAR)/.63
if __name__=='__main__':
  for g in a[2:]:
    g,word=(g.split('~')+[None])[:2]; tag,arm=g.split('=') if '=' in g else (a[0],g); L=[]
    for r in runs(tag,[sea[0]]):
        if r.arm!=arm or r.name.startswith('trunk') or (len(sea)>1 and r.wave!=int(sea[1])): continue
        if word is not None and not r.name.endswith(' '+word): continue
        d=look(r); st=r.c('stick'); 
        if d['thrown']: frame3(r); L.append((d,r))
    print(f"{tag} {arm} {word or ''}: {len(L)} thrown, 20/45 {sum(d['c20'] is not None for d,_ in L)}/{sum(d['c45'] is not None for d,_ in L)}, down 1 s {sum(d['fell'] is not None and d['fell']-d['over']<1 for d,_ in L)} 2 s {sum(d['fell'] is not None and d['fell']-d['over']<2 for d,_ in L)}")
    for t in(-.4,-.2,0,.1,.2,.3,.4,.5,.6,.8,1.0):
        R=[]
        for d,r in L:
            i=int(np.searchsorted(r.t,d['over']-1e-3))+int(round(t*60)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))
            if 0<=i<n: R.append((r,i))
        if len(R)<3: continue
        m=lambda f,k=0:F(mid([f(r,i) for r,i in R]),k)
        print(f"  {t:4.1f} s {len(R):2d} | nose {m(lambda r,i:r.round[i]):>4s} turning {m(lambda r,i:(r.round[min(i+3,len(r.t)-1)]-r.round[i-3])*10):>5s} deg/s | hips {m(lambda r,i:r.hip[i]*100):>4s} body {m(lambda r,i:r.body[i]*100):>4s} cm before the rear foot, front {m(lambda r,i:r.front[i]*100):>3s} % | face along {m(lambda r,i:r.along[i]):>3s} | tail {m(lambda r,i:r.c('tailUnder')[i]*100):>3s} cm wet {m(lambda r,i:r.c('wetted')[i],2)} m2 | {m(lambda r,i:np.linalg.norm([r.c('v'+k)[i] for k in 'xyz'])*3.6)} km/h load {m(lambda r,i:r.c('load')[i],1)} legs {m(lambda r,i:-r.c('rest')[i]*100)} cm")
