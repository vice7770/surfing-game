"""How many tries until a start that breaks comes round (README, "How many tries a start needs"): each start is searched by itself from the found plan in small steps. The button is the hand's and stays as pressed; the throw and the body are free.
usage: again.py <config.json> <out.json>   { as holds.py's, begin (80 numbers or absent), starts (how many, 6), tries (400), step (1) }"""
import json,os,sys
from importlib.machinery import SourceFileLoader
import numpy as np
H=SourceFileLoader('holds',os.path.join(os.path.dirname(os.path.abspath(__file__)),'holds.py')).load_module(); C=H.C; OUT=sys.argv[2]; FREE=np.arange(1,20); n=len(FREE); LAM=10; mu=5; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); me=1/(w**2).sum(); base=np.array(C.get('begin') or [0.]*80,float)
cc=(4+me/n)/(n+4+2*me/n); cs=(me+2)/(n+me+5); c1=2/((n+1.3)**2+me); cmu=min(1-c1,2*(me-2+1/me)/((n+2)**2+me)); c1=min(.5,c1*(n+2)/3); cmu=min(1-c1,cmu*(n+2)/3); damps=1+2*max(0,np.sqrt((me-1)/(n+1))-1)+cs; chi=np.sqrt(n)*(1-1/(4*n)+1/(21*n*n))
keep=H.draw(np.random.default_rng(C.get('fresh',9090)),C['keep'],40); v=H.ride([(base,q) for q in keep]); broken=[(q,d) for q,d in zip(keep,v) if not d.get('whole')][:C.get('starts',6)]; print('as it is',H.tell(v))
class One:
    def __init__(s,q,d,k): s.q,s.d,s.rng=q,d,np.random.default_rng(500+k); s.m,s.pc,s.ps,s.D,s.sig=np.zeros(n),np.zeros(n),np.zeros(n),np.ones(n),.4*C.get('step',1.); s.tries,s.whole,s.good,s.best=0,None,None,None
    def ask(s): s.z=s.rng.normal(0,1,(LAM,n))*np.sqrt(s.D); xs=s.m+s.sig*H.SPREAD[FREE]*s.z; out=[]; s.xs=xs
    def full(s): o=[]; [o.append(np.concatenate([base[:1],base[FREE]+x,base[20:]])) for x in s.xs]; return o
    def told(s,v):
        for i,d in enumerate(v):
            if d.get('whole') and s.whole is None: s.whole=s.tries+i+1
            if d.get('good') and s.good is None: s.good=s.tries+i+1; s.best=dict(nose=d['nose'],high=d['high'],y=[round(float(a),4) for a in s.xs[i]])
        s.tries+=LAM; cost=np.array([d['cost']-2*bool(d.get('whole'))-4*bool(d.get('good')) for d in v]); o=np.argsort(cost)[:mu]; s.low=float(cost.min()); y=(w[:,None]*s.z[o]).sum(0); s.m=s.m+s.sig*H.SPREAD[FREE]*y; s.ps=(1-cs)*s.ps+np.sqrt(cs*(2-cs)*me)*y/np.sqrt(s.D); L=float(np.linalg.norm(s.ps)); s.pc=(1-cc)*s.pc+np.sqrt(cc*(2-cc)*me)*y; s.D=(1-c1-cmu)*s.D+c1*s.pc**2+cmu*(w[:,None]*s.z[o]**2).sum(0); s.sig*=float(np.exp(min(.6,(cs/damps)*(L/chi-1))))
all_=[One(q,d,k) for k,(q,d) in enumerate(broken)]
while True:
    now=[s for s in all_ if s.good is None and s.tries<C.get('tries',400)]
    if not now: break
    for s in now: s.ask()
    v=H.ride([(x,s.q) for s in now for x in s.full()])
    for i,s in enumerate(now): s.told(v[i*LAM:(i+1)*LAM])
out=[dict(start=s.q['s'],miss=s.q['miss'],before={k:s.d.get(k) for k in('nose','high','by','whole')},whole=s.whole,good=s.good,tries=s.tries,best=s.best,low=round(s.low,2)) for s in all_]; json.dump(out,open(OUT,'w'))
for o in out: print(o['start'],o['miss'],o['before'],'| first whole after',o['whole'],'| first good after',o['good'],'of',o['tries'],'tries',o['best'] and {k:o['best'][k] for k in('nose','high')})
