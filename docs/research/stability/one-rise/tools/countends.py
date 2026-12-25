"""countends.py <ends.jsonl.gz>: down by 5 s for every hand and form, counted from the stored ends alone. A ride counts if today's surfer of the same wave and hand is there too."""
import sys,json,gzip,collections
E={}
for l in gzip.open(sys.argv[1],'rt'):
    o=json.loads(l)
    if o['stand'] is None: continue
    x=[v for v in((o['fell']-o['stand']) if o['fell'] is not None else None,o['lost']) if v is not None]; E[(o['form'],o['size'],o['sea'],o['wave'],o['hand'])]=min(x) if x else 99
forms=[f for f in dict.fromkeys(k[0] for k in E) if f!='today']
for form in forms:
    T=collections.defaultdict(lambda:[0,0,0])
    for k,v in E.items():
        if k[0]!='today': continue
        o=E.get((form,)+k[1:])
        if o is None: continue
        for size in(k[1],'both'): t=T[(size,k[4])]; t[0]+=1; t[1]+=v<5; t[2]+=o<5
    print(form)
    for size in('both','medium','big'):
        for h in sorted({h for s,h in T if s==size}): print(f'  {size:6s} {h:16s} {T[(size,h)][1]:3d} -> {T[(size,h)][2]:3d} of {T[(size,h)][0]}')
