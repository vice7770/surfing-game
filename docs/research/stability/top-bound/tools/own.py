"""Is a faster arrival turned? (README, "Is a faster arrival turned?"): every low turn of a config's heap first by all movements of a set, 12 rides each with the hand's misses alone, then a movement of its own, searched from the best of them (at three moments) with the hand's and the sea's misses and `cross.py`'s pay, then 16 rides with the hand's misses alone.
usage: own.py <config.json of skills.py> <set.json> <out.jsonl> <generations> <tries> <rides a try> [only these seas with commas]   One low turn a sea at a time; what is in <out.jsonl> already is not ridden again."""
import json,os,sys,threading
import numpy as np
from importlib.machinery import SourceFileLoader
H=os.path.dirname(os.path.abspath(__file__)); S=SourceFileLoader('skills',os.path.join(H,'skills.py')).load_module(); X=SourceFileLoader('cross',os.path.join(H,'cross.py')).load_module(); X.S.NEXT=S.NEXT; L=S.LOWS
V=json.load(open(sys.argv[2])); OUT=sys.argv[3]; G,LAM,R=map(int,sys.argv[4:7]); lock=threading.Lock(); done={json.loads(l)['low'] for l in open(OUT)} if os.path.exists(OUT) else set(); seas=sys.argv[7].split(',') if len(sys.argv)>7 else list(S.C['desks'])
def hands(n,k,rng,miss=False): return [dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n) if miss else {}) for _ in range(k)]
def one(n,rng):
    by={}
    for v in V: y=np.array(v['y'],float); by[v['name']]=S.tell(S.ride([(y,q) for q in hands(n,12,rng)],v['plan'])); print(n,v['name'],by[v['name']],flush=True)
    q=dict(low=n,hand=dict(off=-.05,gap=.36),miss={}); first=[]
    for v in V: ys=[np.array(v['y'],float)+np.concatenate([[k/60/.03]*2,np.zeros(len(v['y'])-2)]) for k in(-3,0,3)]; first+=[(X.price([o])-by[v['name']]['real'],o['cost'],v,y) for y,o in zip(ys,S.ride([(y,q) for y in ys],v['plan']))]
    _,_,v,m=min(first,key=lambda t:t[:2]); N=len(m); fe=7 if N==130 else 9; spread=np.array([.6,.6]+[.3]*fe+[.35]*21+[.12]*(14*fe)+[.5,.5]); mu=LAM//2; w=np.log(LAM/2+.5)-np.log(np.arange(1,mu+1)); w/=w.sum(); sig=.8; road=[]; best=(-1,None)
    for i in range(G):
        rides=hands(n,R,rng,True); z=rng.normal(0,1,(LAM,N)); z[0]=0; xs=m+sig*spread*z; r=S.ride([(x,a) for x in xs for a in rides],v['plan']); own=[r[k*R:(k+1)*R] for k in range(LAM)]; order=np.argsort([X.price(x) for x in own])[:mu]; m=m+sig*spread*(w[:,None]*z[order]).sum(0); road.append([S.W(r,'whole'),S.W(r,'real'),S.W(r,'good')]); sig*=.97
        if i%6==5 or i==G-1:
            e=S.tell(S.ride([(m,q) for q in hands(n,16,rng)],v['plan'])); print(n,'from',v['name'],'generation',i+1,road[-3:],'hand alone',e,flush=True)
            if e['real']+e['good']/100>best[0]: best=(e['real']+e['good']/100,m.copy())
    m=best[1]; end=S.ride([(m,q) for q in hands(n,16,rng)],v['plan'],track=True); sea=S.ride([(m,q) for q in hands(n,20,rng,True)],v['plan'])
    o=dict(low=n,**{k:L[n].get(k) for k in('above','through','closing','wall')},by=by,begins=v['name'],road=road,hand_only=S.tell(end),sea=S.tell(sea),movement=dict(name='own '+n,home=[n],plan=v['plan'],y=[round(float(x),5) for x in m]))
    with lock: open(OUT,'a').write(json.dumps(o)+'\n'); print('===',n,'hand alone, fresh',o['hand_only'],'with the sea',o['sea'],flush=True)
def lane(s):
    rng=np.random.default_rng(500+sum(map(ord,s)))
    for n in [n for n in S.heap('search') if S.sea(n)==s and n not in done]: one(n,rng)
T=[threading.Thread(target=lane,args=(s,)) for s in seas]; [t.start() for t in T]; [t.join() for t in T]
