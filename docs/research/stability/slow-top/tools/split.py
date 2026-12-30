# split.py <run,…> <arm|-> [hand] [from,to]: the press along the board (from the feet's middle, cm, + toward the nose) split along the pitch ankle's own law, rebuilt from the rows at 60 a second
import sys,numpy as np
from press import load
MID=-.274; D=np.pi/180
def lp(x,T,dt):
    y=np.empty_like(x); y[0]=x[0]; a=1-np.exp(-dt/T)
    for i in range(1,len(x)): y[i]=y[i-1]+a*(x[i]-y[i-1])
    return y
def terms(x,c,cop,L):
    g=lambda k:x[:,c[k]]; dt=1/60; H,P,Rl=g('heading')*D,g('trim')*D,g('roll')*D
    nose=np.stack([-np.cos(H)*np.cos(P),np.sin(P),np.sin(H)*np.cos(P)],1)
    flat=np.stack([nose[:,2],0*H,-nose[:,0]],1); flat/=np.linalg.norm(flat,axis=1)[:,None]; upn=np.cross(nose,flat)
    s=np.clip(-np.sin(Rl)/np.maximum(1e-6,upn[:,1]),-1,1); a=np.arcsin(s); side=flat*np.cos(a)[:,None]+upn*np.sin(a)[:,None]; up=np.cross(nose,side)
    hz=np.stack([nose[:,0],0*H,nose[:,2]],1); hz/=np.linalg.norm(hz,axis=1)[:,None]
    pit=lambda v:np.arctan2((v*hz).sum(1),v[:,1])
    A,B=np.tan(g('wroll')*D),np.tan(g('wtrim')*D); wu=-A[:,None]*side+up+B[:,None]*nose
    F=np.stack([g('fx'),g('fy'),g('fz')],1); deck=pit(up); face=pit(wu); feltR=pit(F); felt=pit(np.stack([lp(F[:,i],.05,dt) for i in range(3)],1))
    dev=lp(felt-face,.5,dt); aim=np.arcsin(cop/L); ref=face+dev+aim
    p=g('copz')-MID; fb=((F*nose).sum(1))/np.maximum(1,(F*up).sum(1)); rel=np.arctan2(p+L*fb,L); lean=deck+rel
    return dict(p=100*p,deck=deck/D,face=face/D,felt=feltR/D,ref=ref/D,lean=lean/D,filt=100*L*(ref-aim-feltR),track=100*L*(lean-ref),hand=100*cop+0*p)
if __name__=='__main__':
    L=.62; run,arm=sys.argv[1:3]; hand=sys.argv[3] if len(sys.argv)>3 else None; T0,T1=[float(v) for v in (sys.argv[4] if len(sys.argv)>4 else '.4,1').split(',')]; G=[]
    for r in run.split(','):
        for d,x,c in load(r):
            if (arm!='-' and d['arm']!=arm) or (hand and d['plan']['hand']!=hand) or (99 if d['fell'] is None else d['fell'])<T1: continue
            t=x[:,c['t']]; q=terms(x,c,float(sys.argv[5]) if len(sys.argv)>5 else .063 if d['plan']['hand']=='forward' else 0.,L); m=(t>T0)&(t<=T1)
            if not m.any(): continue
            row=[np.median(q[k][m]) for k in('p','hand','filt','track','deck','face','felt','ref','lean')]; G.append(row)
            if len(G)<=2: print(f"{r} {d['plan']['name'][5:32]:28s}",' '.join(f'{v:6.1f}' for v in row))
    print(f'median of {len(G):4d}'.ljust(36),' '.join(f'{v:6.1f}' for v in np.median(np.array(G),0)))
