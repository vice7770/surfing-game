"""onwall.py : the runs' lip (crest over the tip and back to the throat) standing on the APPROVED wall instead of on the run's own: how large is the hollow, and does the join show?
Then the test on runs that were kept out: is the lip of a wave between two fine runs the mean of the two?"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lipbook import frames,rows,wall,OUT_,ROWS
from PIL import Image,ImageDraw
def table(case,ps):
    T,Hv,F=frames(case); p=np.array([f[0] for f in F]); R=np.array([rows(f[1]) for f in F]); return T,Hv,np.stack([[[np.interp(q,p,R[:,j,k]) for k in (0,1)] for j in range(ROWS)] for q in ps]),F
def hollow(R,H,floor=None,S=200):
    """area, longest and shortest way of the air between the lip's underside and the wall, closed by a line straight down from the tip to the wall. metres."""
    W=(wall(H) if floor is None else floor)*H; L=R*H; under=L[OUT_:]; tip=L[OUT_]
    y=W[:,1]; o=np.argsort(y); low=np.array([tip[0],np.interp(tip[0],W[:,0],W[:,1])]); seg=W[(W[:,0]<tip[0])&(W[:,1]<=under[-1][1])]; poly=np.r_[under,seg,low[None]]
    lo=poly.min(0)-.02; im=Image.new('1',tuple(int(v) for v in np.ceil((poly.max(0)+.02-lo)*S))); ImageDraw.Draw(im).polygon([tuple(v) for v in (poly-lo)*S],fill=1); m=np.argwhere(np.array(im))[:,::-1]/S; A=len(m)/S**2
    if len(m)<20: return 0,0,0,0
    c=np.cov(m.T); w,v=np.linalg.eigh(c); return A,4*np.sqrt(w[1]),4*np.sqrt(w[0]),low[1]
PS=np.array([.1,.25,.5,.75,.9,.97])
if __name__=='__main__':
    for c in ('f17','b31f','c14h'):
        T,Hv,R,F=table(c,PS); print('==',c,'H %.2f T %.2f'%(Hv,T))
        for q,r in zip(PS,R):
            k=int(np.argmin([abs(f[0]-q) for f in F])); P=F[k][1]; own=P[88:128]; a=hollow(r,Hv); b=hollow(r,Hv,own); W=wall(Hv); thr=r[-1]; gap=(thr[0]-np.interp(-thr[1],-W[:,1],W[:,0]))*Hv
            print(' share %.2f | on the approved wall %.2f m2, %.2f x %.2f | on its own %.2f m2, %.2f x %.2f | the underside ends %+.2f m before the wall at %.2f m up; lip thick at middle %.2f'%(q,*a[:3],*b[:3],gap,thr[1]*Hv,np.linalg.norm(r[OUT_//2+3]-r[OUT_+5])*Hv))
    # kept-out runs: e16 (1.14), e18 (1.22), d44 (1.34), c14 (1.43)
    B={c:table(c,PS) for c in ('f17','b31f','c14h')}; key={'f17':.92,'b31f':1.22,'c14h':1.50}
    for c,s in (('b31',1.24),('e16',1.14),('e18',1.22),('d36',1.29),('d44',1.34),('c14',1.43)):
        try: T,Hv,R,F=table(c,PS)
        except Exception as e: print(c,'not read',type(e).__name__,e); continue
        a,b=('f17','b31f') if s<=1.22 else ('b31f','c14h'); w=(s-key[a])/(key[b]-key[a]); G=B[a][2]*(1-w)+B[b][2]*w; Tg=(B[a][0]/B[a][1]**.5*(1-w)+B[b][0]/B[b][1]**.5*w)*Hv**.5
        print(c,'H/d %.2f'%s,'fall %.2f, foretold %.2f |'%(T,Tg),' '.join('p%.2f tip off %.2f m, hollow %.2f (its own lip %.2f)'%(q,np.linalg.norm(g[OUT_]-r[OUT_])*Hv,hollow(g,Hv)[0],hollow(r,Hv)[0]) for q,g,r in list(zip(PS,G,R))[2:5]))
