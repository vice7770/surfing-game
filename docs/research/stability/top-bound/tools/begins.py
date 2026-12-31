"""Which plan the search for one body begins from (README, "One body for many low turns"): every plan on the same low turns, hands and misses, with its two moments sooner and later. usage: begins.py <config.json of skills.py> <plans.json> <out.json> [rides]
plans.json: { name: { x, free, button, gap (s from the crest being 4.5 m behind; or cb, ct told), y (or absent), mean, s0, raw } }. Writes every plan's counts, and the tracks of the rides that came round."""
import json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module(); C=S.C
P=json.load(open(sys.argv[2])); OUT=sys.argv[3]; n=int(sys.argv[4]) if len(sys.argv)>4 else 24; crest={}
for d in C['desks'].values():
    f=[f for f in os.listdir(d) if f.startswith('here-')]; 
    for h in json.load(open(d+'/'+f[0])): crest[h['name']]=np.array(h['crest'],float)
pool=[x for x in S.heap(C['heap']) if x in crest]
def at(s,k): q=[crest[x][min(len(crest[x])-1,21+round(s*60)),k] for x in pool]; return float(np.median(q))
rides=S.draw(np.random.default_rng(31),pool,n); jobs=[]; key=[]; plans={}
for name,p in P.items():
    cb,ct=(p['cb'],p['ct']) if 'cb' in p else (at(p['button'],0),at(p['button']+p['gap'],1)); print(name,'the crest away at the button',round(cb,2),'at the throw, as felt',round(ct,2),flush=True)
    for after in C.get('afters',['throw','crest']): plans[name,after]=dict(x=p['x'],free=p['free'],rule=dict(clock='crest',after=after,wait=.15,clip=4,raw=bool(p.get('raw'))),gap=p['gap'],cb=round(cb,4),ct=round(ct,4),s0=p.get('s0',0),mean=p.get('mean'))
def go(which,rs,track=False):
    """which: [(name, after, button later, throw later)] in ticks of 1/60 s"""
    asked={}; res=[]
    for w in which: asked.setdefault((w[0],w[1]),[]).append(w)
    # every plan's asks laid out at once, so that all places have work
    import threading; got={}; lock=[]
    for k,ws in asked.items():
        js=[]
        for w in ws: y=np.array(P[w[0]].get('y') or np.zeros(S.N),float).copy(); y[0]+=w[2]/60/.03; y[1]+=w[3]/60/.03; js+=[(y,q) for q in rs]
        v=S.ride(js,plans[k],track=track)
        for i,w in enumerate(ws): got[w]=v[i*len(rs):(i+1)*len(rs)]
    return got
first=go([(a,b,m,m) for a,b in plans for m in(-3,0,3)],rides); rows=sorted(((S.price(v),w,S.tell(v)) for w,v in first.items()),key=lambda r:r[0])
print('first round, of',n); [print(round(a,3),w,t) for a,w,t in rows[:30]]; sys.stdout.flush()
top=[]; 
for _,w,_ in rows:
    if w[:2] not in top: top.append(w[:2])
second=go([(a,b,m,k) for a,b in top[:C.get('keep',5)] for m in(-3,0,3) for k in(-6,-3,0,3)],rides); rows2=sorted(((S.price(v),w,S.tell(v)) for w,v in second.items()),key=lambda r:r[0]); print('second round'); [print(round(a,3),w,t) for a,w,t in rows2[:24]]
# How the whole rides went: ridden again with everything felt.
both={**first,**second}; tracks=[]
for w,v in both.items():
    good=[q for q,o in zip(rides,v) if o.get('whole')]
    if good: tracks+=[dict(by=w,low=q['low'],v={k:o[k] for k in o if k!='track'},track=o['track'][:o['n']-o['from']]) for q,o in zip(good,go([w],good,True)[w])]
turned={t['low'] for t in tracks}; print('low turns that came round under at least one of all these:',len(turned),'of',len({q['low'] for q in rides}),'| whole rides',len(tracks))
json.dump(dict(rides=rides,first=[[a,list(w),t] for a,w,t in rows],second=[[a,list(w),t] for a,w,t in rows2],plans={'|'.join(k):v for k,v in plans.items()},tracks=tracks),open(OUT,'w'))
