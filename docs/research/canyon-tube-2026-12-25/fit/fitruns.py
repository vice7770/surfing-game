"""fitruns.py CASE[:HEIGHT] ... : the folded surfer (true size) in each run's own tube at its own height (or scaled to HEIGHT), laid along the wave at the pace of a
recorded wave. Room to spare in cm every 0.25 m along the wave, and the longest unbroken time with 0 cm or more. Needs the recorded wave and the body's points."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as p
from wave import *
q=load('b2L',3,87.4); NBx=p.NB; STEP=float(os.environ.get('STEP','.25'))
def test(case,H=None,say=True):
    r=Run(case); H=H or r.Hv; T=Tube(q,r,dx=.0625,ahead=4,behind=9,scaleH=1.); T=Tube(q,r,dx=.0625,ahead=4,behind=9,scaleH=H/T.Hb); S,Y=zip(*(T.full(i) for i in range(len(T.x))))
    p.S,p.Y,p.A=np.array(S),np.array(Y),T.a; out=[]
    for a in np.arange(-.5,T.land+.01,-STEP):
        i=int(np.argmin(abs(T.a-a))); X=p.S[i][NBx+88:NBx+122]; V=p.Y[i][NBx+88:NBx+122]; tip=p.S[i][NBx+32:NBx+88].max(); best=-9
        for yaw in (.2,.45):
          for j in range(4,34):
            for roll in (0,.15,.3,.5):
              M=p.rot(yaw,roll,0); o=np.array([-a,V[j]+.05,X[j]]); W=p.P@M.T+o; up=p.P[:,1]>.35
              if np.median(W[up,2])>tip-.1: continue
              best=max(best,min(p.gap(W[up],a).min(),p.gap(W[(p.P[:,1]>.18)&~up],a).min()+.15))
        out.append((-a/T.V,float(best)*100))
    run=best=0
    for t,g in out: run=run+1 if g>=0 else 0; best=max(best,run)
    hold=best*STEP/T.V
    if say: print(case,'wave',round(T.Hb,2),'m, falls',round(T.T,2),'s | holds the body for',round(hold,2),'s | cm to spare by time:',' '.join(f'{t:.2f}:{g:+.0f}' if g>-800 else f'{t:.2f}:out' for t,g in out),flush=True)
    return hold,max(g for _,g in out)
if __name__=='__main__':
    for c in sys.argv[1:]: n,_,h=c.partition(':'); test(n,float(h) if h else None)
