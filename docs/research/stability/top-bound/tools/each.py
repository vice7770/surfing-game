"""Can the low turns that one body loses be turned at all, each by a body of its own? (README, "One body for many low turns"): for some low turns of the search heap the best of the named beginnings at three moments, then a short search on that one low turn, the hand and the misses drawn anew each generation, then 20 fresh rides.
usage: each.py <config.json of skills.py> <variants.json> <out.jsonl> <generations> <tries> <rides a try> [the draw's number] [an earlier out.jsonl: go on from what it found, with `cross.py`'s pay] [only this group]   One low turn a sea at a time."""
import json,math,os,sys,threading
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module(); L=S.LOWS
X=SourceFileLoader('cross',os.path.join(os.path.dirname(os.path.abspath(__file__)),'cross.py')).load_module(); OLD=[json.loads(l) for l in open(sys.argv[8])] if len(sys.argv)>8 else []; ONLY=sys.argv[9] if len(sys.argv)>9 else None; X.S.NEXT=S.NEXT; pay=X.price if OLD else S.price
V=json.load(open(sys.argv[2])); OUT=sys.argv[3]; G,LAM,R=map(int,sys.argv[4:7]); seed=int(sys.argv[7]) if len(sys.argv)>7 else 1; lock=threading.Lock()
KEPT={'b1-1|a45z175|b0.4','b1-1|a45z175|b0.8','m1-4|a50z170|b0.1'}  # the low turns whose movement was found before, and their twins
fast=lambda n:S.where(n)=='in' and L[n]['through']>=5.3
groups=[('in, fast',fast,2),('in, slower',lambda n:S.where(n)=='in' and not fast(n),1),('near or out',lambda n:S.where(n)!='in',1)]
rng=np.random.default_rng(seed); by={}
for s in S.C['desks']:
    for g,f,k in groups:
        pool=[n for n in S.heap('search') if S.sea(n)==s and f(n) and '|'.join(n.split('|')[:3]) not in KEPT]; by.setdefault(s,[]).extend((g,str(n)) for n in rng.permutation(pool)[:k])
if OLD:
    by={}
    for o in OLD:
        if ONLY in(None,o['group']): by.setdefault(S.sea(o['low']),[]).append((o['group'],o['low']))
def say(o):
    with lock: open(OUT,'a').write(json.dumps(o)+'\n'); print(o.get('low'),o['group'],{k:o[k] for k in o if k not in('y','low','group','plan')},flush=True)
def ends(m,n,plan,rng): v=S.ride([(m,dict(low=n,hand=S.hand(rng),miss={})) for _ in range(16)],plan); return S.tell(v)
def one(s,g,n,rng):
    if OLD: return on(s,g,n,rng)
    asks=[(v,np.array(v['y'],float)+np.concatenate([[k/60/.03]*2,np.zeros(len(v['y'])-2)])) for v in V for k in(-3,0,3)]; q=dict(low=n,hand=dict(off=-.05,gap=.36),miss={}); first=[]
    for v in V: first+=[(o,v,y) for (_,y),o in zip([a for a in asks if a[0] is v],S.ride([(y,q) for w,y in asks if w is v],v['plan']))]
    o,v,m=min(first,key=lambda t:S.price([t[0]])); N=len(m); fe=7 if N==130 else 9; spread=np.array([.6,.6]+[.3]*fe+[.35]*21+[.12]*(14*fe)+[.5,.5]); plan=v['plan']
    begin=S.tell(S.ride([(m,dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n))) for _ in range(20)],plan)); mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); sig=.8; turned=sum(1 for t in first if t[0].get('whole')); reals=sum(1 for t in first if S.real(t[0])); road=[]; D=np.ones(N)
    for i in range(G):
        rides=[dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n)) for _ in range(R)]; z=rng.normal(0,1,(LAM,N))*np.sqrt(D); z[0]=0; xs=m+sig*spread*z; r=S.ride([(x,a) for x in xs for a in rides],plan); own=[r[k*R:(k+1)*R] for k in range(LAM)]; order=np.argsort([S.price(x) for x in own])[:mu]; m=m+sig*spread*(w[:,None]*z[order]).sum(0); road.append([S.W(r,'whole'),S.W(r,'real'),S.W(r,'good')]); sig*=.97
    end=S.ride([(m,dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n))) for _ in range(20)],plan); d=L[n]
    say(dict(low=n,group=g,wave=d['wave'],above=d['above'],through=d['through'],closing=d['closing'],wall=d['wall'],begins=v['name'],of_39=[turned,reals],begin=begin,end=S.tell(end),road=road,plan=v['name'],y=[round(float(x),5) for x in m]))
def climb(m,n,plan,rng,sig,G):
    N=len(m); fe=7 if N==130 else 9; spread=np.array([.6,.6]+[.3]*fe+[.35]*21+[.12]*(14*fe)+[.5,.5]); mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); road=[]
    for i in range(G):
        rides=[dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n)) for _ in range(R)]; z=rng.normal(0,1,(LAM,N)); z[0]=0; xs=m+sig*spread*z; r=S.ride([(x,a) for x in xs for a in rides],plan); own=[r[k*R:(k+1)*R] for k in range(LAM)]; order=np.argsort([pay(x) for x in own])[:mu]; m=m+sig*spread*(w[:,None]*z[order]).sum(0); road.append([S.W(r,'whole'),S.W(r,'real'),S.W(r,'good')]); sig*=.97
    return m,road
def on(s,g,n,rng):
    o=next(o for o in OLD if o['low']==n); plan=next(v for v in V if v['name']==o['plan'])['plan']; m=np.array(o['y'],float); was=ends(m,n,plan,rng); m,road=climb(m,n,plan,rng,.6,G); v=S.ride([(m,dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n))) for _ in range(20)],plan,track=True)
    import collections; say(dict({k:o[k] for k in('low','group','wave','above','through','closing','wall','plan')},hand_only_before=was,before=o['end'],hand_only=ends(m,n,plan,rng),end=S.tell(v),by=collections.Counter(x['by'] for x in v),road=road,y=[round(float(x),5) for x in m]))
def lane(s):
    rng=np.random.default_rng(seed*100+sum(map(ord,s)))
    for g,n in by[s]: one(s,g,n,rng)
T=[threading.Thread(target=lane,args=(s,)) for s in by]; [t.start() for t in T]; [t.join() for t in T]
