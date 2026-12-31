"""One setting on low turns that no search has seen (step 3). usage: fresh.py <runs folder> <folder with the desks> <list of the fresh low turns, .json> [name]
Of 100 low turns, each setting with button and throw as told and 0.1 s sooner and later: whole, good and pass (`judge.ts`), and the highest nose of the whole ones with its height."""
import json,sys,glob,collections
import numpy as np
R,D,F=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/',json.load(open(sys.argv[3])); name=sys.argv[4] if len(sys.argv)>4 else 'fresh'; above={d['name']:d['above'] for d in F}
V=collections.defaultdict(dict)
for part in (0,1):
    try: L=[json.loads(l) for l in open(R+f'{name}{part}.jsonl') if l.strip()]
    except FileNotFoundError: continue
    if not any(d['kind']=='try' for d in L): continue
    ids=next(json.load(open(f)) for f in [f'{D}jobs/{name}{part}.json'])['ids']; order=[s[0] for i in ids for s in json.load(open(f'{D}desk-{name}{part}/tell-0-{i}.json'))['seeds']]
    for d in L:
        if d['kind']=='try': assert len(d['v'])==len(order),(len(d['v']),len(order)); V[d['form']].update(zip(order,d['v']))
n=len(next(iter(V.values()))); print(n,'low turns')
S=collections.defaultdict(dict)
for f,v in V.items(): *lab,t=f.split('|'); S['|'.join(lab)][int(t)]=v
c=lambda v,q,only=None:sum(1 for k,x in v.items() if x.get(q) and (only is None or only(k)))
print('| setting | whole / good / pass as told | 0.1 s sooner | 0.1 s later | whole of those pointing no more than 35 below | noses of the whole ones, deg at height |'); print('| --- | --- | --- | --- | --- | --- |')
for lab,s in S.items():
    n35=[k for k in s[0] if above[k]>=-35]; W=sorted(((x['nose'],x['high']) for x in s[0].values() if x.get('whole')),reverse=True)
    print(f"| {lab} | "+' | '.join('%d / %d / %d'%tuple(c(s[t],q) for q in('whole','good','pass')) for t in(0,-6,6))+f" | {c(s[0],'whole',lambda k:above[k]>=-35)} of {len(n35)} | "+(', '.join(f'{a:.0f} at {b:.2f}' for a,b in W[:14]) or 'none')+' |')
best=max(S,key=lambda l:(c(S[l][0],'whole'),c(S[l][0],'good'))); w=collections.Counter(k.split('|')[0] for k,x in S[best][0].items() if x.get('whole')); a=collections.Counter(k.split('|')[0] for k in S[best][0]); print('best',best,'by wave',{k:f'{w[k]} of {a[k]}' for k in a})
anyw={k for s in S.values() for v in s.values() for k,x in v.items() if x.get('whole')}; print('low turns that at least one of all these settings brings round:',len(anyw),'of',n,'; the highest nose any of them reaches, middle',f"{np.median([max(v[k]['nose'] for s in S.values() for v in s.values() if k in v) for k in S[best][0]]):.0f}")
