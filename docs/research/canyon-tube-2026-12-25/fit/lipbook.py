"""lipbook.py : the lips of the fine runs as paths. In each run the outline goes from the crest over the lip to its tip and back under it to the throat, the place where it meets the wall again.
Each of ROWS places on it (fixed shares of the way crest to tip, and tip to throat) has a path in time; told in heights of the wave of the moment, from its crest (ahead) and its low water (up), it is a
cubic in the share of the fall, p = 0 upright, 1 the lip lands in the run. Prints how far the cubics are off, and what the lip makes with the approved wall under it."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,numpy as np
from tubegeo import D,target
OUT_,IN_=12,14   # pieces from the crest to the tip, and from the tip to the throat
ROWS=OUT_+IN_+1
# closer together toward the tip, and on the underside toward both ends
SO=1-(1-np.linspace(0,1,OUT_+1))**1.6; SI=.5-.5*np.cos(np.pi*np.linspace(0,1,IN_+1)); SI=.5*SI+.5*np.linspace(0,1,IN_+1)
def arc(P,s):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; L=d[-1]
    if L<1e-6: return np.repeat(P[:1],len(s),0)
    return np.c_[np.interp(s*L,d,P[:,0]),np.interp(s*L,d,P[:,1])]
def frames(case):
    l=json.load(open(D+case+'_library.json')); q=json.load(open(D+case+'_plunge.json')); ts=l['time_scale_s']; h=l['h0_m']; T=q['pre_touchdown']['open_s']; Hv=q['at_vertical']['H_m']; out=[]
    for f in l['frames']:
        t=(f['t']-q['t_vertical'])*ts
        if f['flags'] or t<-1e-6 or t>T: continue
        H=f['H_trough']; P=np.stack([(np.array(f['profile'])[:,0]-f['crest'][0])/H,(np.array(f['profile'])[:,1]-f['trough'])/H],1); out.append((t/T,P,H*h/Hv))
    return T,Hv,out
def rows(P): return np.r_[arc(P[32:65],SO),arc(P[64:89],SI)[1:]]
class Lip:
    def __init__(s,case):
        s.case=case; s.T,s.Hv,F=frames(case); s.p=np.array([f[0] for f in F]); s.R=np.array([rows(f[1]) for f in F]); s.F=F
        keep=s.p>.08; w=np.ones(keep.sum()); A=np.vander(s.p[keep],4); s.C=np.stack([np.linalg.lstsq(A,s.R[keep][:,j],rcond=None)[0] for j in range(ROWS)]); s.fit=np.sqrt(((np.einsum('pk,jkc->pjc',A,s.C)-s.R[keep])**2).sum(2))
    def at(s,p): return np.einsum('k,jkc->jc',np.array([p**3,p**2,p,1.]),s.C)
def wall(H,n=400):
    q=np.linspace(0,1,n); return np.c_[target(q,H)/H,1-q]   # ahead, up, from the crest down, in heights
if __name__=='__main__':
    for c in ('f17','b31f','c14h'):
        L=Lip(c); e=L.fit*L.Hv*100; print(c,'T',round(L.T,2),'Hv',round(L.Hv,2),'frames',len(L.p),'| cubic off, cm: middle %.1f, nine in ten %.1f, most %.1f; at the tip %.1f'%(np.median(e),np.percentile(e,90),e.max(),e[:,OUT_].max()))
        # the rows' chords against the true outline
        off=[]
        for p,P,_ in L.F:
            if p<.15: continue
            R=rows(P); full=np.r_[P[32:65],P[65:89]]
            for a,b in zip(R[:-1],R[1:]):
                pass
            d=np.min([np.linalg.norm(full-(a+np.clip(((full-a)@(b-a))/(((b-a)**2).sum()+1e-12),0,1)[:,None]*(b-a)),axis=1) for a,b in zip(R[:-1],R[1:])],0); off.append(d.max()*L.Hv*1000)
        print('   the drawn pieces against the outline, mm: middle',round(np.median(off)),'most',round(max(off)))
