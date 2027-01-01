"""A set of movements for the turn at the top, and the feeling that picks one (README, "A small set of movements"): the cross table of every movement on every low turn of the search heap, how many of them are turned by any (coverage) and by the one that feels nearest (choice).
usage: cross.py <config.json of skills.py> <set.json: [{ name, home: [low turns], plan, y }]> <table.json> [heaps with commas, 'search'] ['fast': only arrivals of 5.3 m/s or more, 14 to 42 deg below the crest's line] [rides a low turn, 1]   Rides only what the table does not hold yet; gives each movement its `own` wall first (the mean way of its whole rides at home)."""
import collections,json,math,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module(); STEP=1/60; FROM=-30
UP=.5
def paid(d):
    """What one ride costs a movement's search (the coordinator, 31 December): a lost one never less than one that comes round. Real 0 to 4, whole but flat or low 5 to 8, lost 9 to 16: first how long the surfer stays on the feet after the highest nose (half a second counts, and none when that nose came before the throw), then the older price."""
    c=d['cost']
    if S.real(d): return min(4.,c)
    if d.get('whole'): return 5+min(3.,max(0,20-d['nose'])/10+max(0,.5-(d['high'] or 0))/.15)
    up=d.get('up') if d.get('th') is not None and d.get('at') is not None and d['at']>=d['th'] else 0
    return 9+3*(1-min(1.,(up or 0)/UP))+min(4.,c/5)
def price(v): return float(np.mean([paid(d) for d in v]))
def draws(names,k,rng): return [dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n)) for n in names for _ in range(k)]
def rows(t):
    """[plan tick, the nine feels] of a ride with its track: before the button the plan's time runs back from its first."""
    r=t; k=next((i for i,x in enumerate(r) if x[1] is not None),None); out={}
    if k is None: return out
    for i,x in enumerate(r):
        s=x[1] if x[1] is not None else r[k][1]-(k-i)*STEP if i<k else None
        if s is not None: out.setdefault(round(s/STEP),[]).append(x[2:11])
    return {s:np.mean(v,axis=0) for s,v in out.items()}
def way(tracks):
    """The mean way of rides, a tick a row from FROM on: until 1.5 s after the plan's beginning."""
    R=[rows(t) for t in tracks]; M=[]
    for s in range(FROM,91):
        v=[r[s] for r in R if s in r]; M.append(np.mean(v,axis=0) if v else None)
    first=next(i for i,m in enumerate(M) if m is not None); last=M[first]; out=[]
    for i,m in enumerate(M): last=m if m is not None else last; out.append([round(float(x),3) for x in last])
    return dict(s0=FROM*STEP,mean=out)
def own(m,rng):
    """The movement's own wall, from its rides at home (its whole ones, or all when fewer than three are whole), and what it does there."""
    v=S.ride([(np.array(m['y'],float),q) for q in draws(m['home'],max(4,24//len(m['home'])),rng)],m['plan'],track=True); g=[o for o in v if S.real(o)] or [o for o in v if o.get('whole')]; g=g if len(g)>=3 else v
    m['plan']['own']=way([o['track'] for o in g]); m['at_home']=S.tell(v); return m
KEEP=('nose','high','cost','up','at','th','b','by','far','does','whole','good','pass','level','end')
def fast(n):
    """Arrives fast and well pointed: 5.3 m/s or more over the water, the board 14 to 42 deg below the crest's line."""
    return S.where(n)=='in' and S.LOWS[n]['through']>=5.3
def table(M,T,heaps=('search',),only=None,times=1,save=None):
    """Fills T ({ rides, of: { name: [a verdict a ride] } }) for the movements not in it. `only`: which low turns."""
    if 'rides' not in T: rng=np.random.default_rng(247); T.update(rides=draws([n for h in heaps for n in sorted(S.heap(h)) if only is None or only(n)],times,rng),of={})
    for m in M:
        if m['name'] in T['of']: continue
        v=S.ride([(np.array(m['y'],float),q) for q in T['rides']],m['plan']); T['of'][m['name']]=[{k:o.get(k) for k in KEEP if o.get(k) is not None} for o in v]
        if save: json.dump(T,open(save,'w'))
    return T
def full(d): return {**dict(whole=None,high=0,at=None,th=None,by=''),**d}
def count(M,T,theirs=False):
    """Coverage and choice; a movement does not count on the low turns it was searched on, unless `theirs`."""
    n=[q['low'] for q in T['rides']]; ok=np.array([[S.real(full(o)) and (theirs or l not in m['home']) for l,o in zip(n,T['of'][m['name']])] for m in M]); far=np.array([[o.get('far',9) if theirs or l not in m['home'] else 99 for l,o in zip(n,T['of'][m['name']])] for m in M]); k=far.argmin(0); own_=[l for l in n if any(l in m['home'] for m in M)]
    c=ok[k,np.arange(len(n))]; w=np.array([S.where(l) for l in n]); return dict(of=len(n),movements=len(M),coverage=int(ok.any(0).sum()),choice=int(c.sum()),best_one=int(ok.sum(1).max()),each=[int(x) for x in ok.sum(1)],taken=[int((k==i).sum()) for i in range(len(M))],right=[int(c[k==i].sum()) for i in range(len(M))],coverage_in=int((ok.any(0)&(w=='in')).sum()),choice_in=int((c&(w=='in')).sum()),of_in=int((w=='in').sum()),homes=len(own_)),ok,far
if __name__=='__main__':
    M=json.load(open(sys.argv[2])); T=json.load(open(sys.argv[3])) if os.path.exists(sys.argv[3]) else {}; rng=np.random.default_rng(11)
    for m in M:
        if 'own' not in m['plan']: own(m,rng); print(m['name'],'at home',m['at_home'],flush=True)
    json.dump(M,open(sys.argv[2],'w')); table(M,T,(sys.argv[4] if len(sys.argv)>4 else 'search').split(','),fast if 'fast' in sys.argv[5:6] else None,int(sys.argv[6]) if len(sys.argv)>6 else 1,sys.argv[3]); json.dump(T,open(sys.argv[3],'w')); c,ok,far=count(M,T); print(json.dumps(c))
    for i,m in enumerate(M): d=far[i][far[i]<90]; o=ok[i][far[i]<90]; q=np.argsort(d); print(m['name'].ljust(34),'real by nearness, 25 a step',[int(o[q[j:j+25]].sum()) for j in range(0,len(q),25)],'far',np.percentile(d,[10,50,90]).round(1))
