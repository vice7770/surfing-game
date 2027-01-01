"""Would more movements help, and what does trying one cost? (README, "More movements?"): on the arrivals of a cross table, without misses, so many candidates round named movements; the share of arrivals with a real turn after so many tries, by wave, and the time a ride takes to compute from the throw on.
usage: tries.py <config.json of skills.py> <set.json> <table.json of cross.py> <out.json> <movements with commas> <candidates each> [step, 0.67: the middle generations of `each.py`]"""
import json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module()
M={m['name']:m for m in json.load(open(sys.argv[2]))}; names=sys.argv[5].split(','); K=int(sys.argv[6]); sig=float(sys.argv[7]) if len(sys.argv)>7 else .67; lows=sorted({q['low'] for q in json.load(open(sys.argv[3]))['rides']}); rng=np.random.default_rng(77); out=dict(lows=lows,of={}); ms=[]; steps=[]
spread=lambda N: np.array([.6,.6]+[.3]*(7 if N==130 else 9)+[.35]*21+[.12]*(14*(7 if N==130 else 9))+[.5,.5])
for name in names:
    m=M[name]; y0=np.array(m['y'],float); ys=[y0]+[y0+sig*spread(len(y0))*rng.normal(0,1,len(y0)) for _ in range(K-1)]; hit=[]
    for k in range(0,K,5):
        part=ys[k:k+5]; v=S.ride([(y,dict(low=l,hand=dict(off=0.,gap=m['plan']['gap']),miss={})) for y in part for l in lows],m['plan'],clock=True); ms+=[o['ms'] for o in v if o.get('steps')]; steps+=[o['steps'] for o in v if o.get('steps')]
        for i in range(len(part)): hit.append([[bool(o.get('whole')),S.real(o),bool(o.get('good'))] for o in v[i*len(lows):(i+1)*len(lows)]])
        out['of'][name]=dict(hit=hit,ys=[[round(float(a),4) for a in y] for y in ys]); json.dump(out,open(sys.argv[4],'w')); print(name,k+len(part),'tries: real on',int(np.array(hit)[:,:,1].any(0).sum()),'of',len(lows),flush=True)
H={n:np.array(out['of'][n]['hit'])[:,:,1] for n in names}; w=np.array([l.split('|')[0] for l in lows]); two=np.array([l in {h for m in M.values() for h in m['home']} for l in lows]); A=np.stack([H[n] for n in names],1).reshape(-1,len(lows))
print('tries, taken in turn from',len(names),'movements | share of the',len(lows),'arrivals with a real turn | not counting',int(two.sum()),'home low turns | by wave')
for n in(3,10,30,len(A)): h=A[:n].any(0); print(f'{n:4d} | {h.mean():.2f} | {h[~two].mean():.2f} |',{x:f'{int(h[w==x].sum())} of {int((w==x).sum())}' for x in sorted(set(w))})
for n in names: print(n,{k:int(H[n][:k].any(0).sum()) for k in(1,3,10,30) if k<=len(H[n])}); 
print('a ride from the throw to its end: steps, middle',np.median(steps),'computing time, middle',round(float(np.median(ms)),1),'ms, a step',round(float(np.sum(ms)/np.sum(steps)),2),'ms (in asks of',S.C.get('chunk'),'rides that share the water they look up)')
