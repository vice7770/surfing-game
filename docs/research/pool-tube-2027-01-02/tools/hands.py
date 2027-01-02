# hands.py <ride.json>...: hand by hand over all files together: rides, down by 5 s, up at 9 s, the middle and the longest stand, covered for a second or more, what ended them
import json,sys
by={}
for f in sys.argv[1:]:
    d=json.load(open(f)); c={k:i for i,k in enumerate(d['columns'])}
    for r in d['rides']:
        if r.get('stand') is None: by.setdefault(r['hand'],[]).append((None,0,'never stood')); continue
        end=(r['fell'] if r.get('fell') is not None else r['stand']+d.get('hold',20))-r['stand']; end=min(end,20.0)
        cov=sum(1 for x in r['rows'] if x[c['covered']])*0.1
        by.setdefault(r['hand'],[]).append((end,cov,(r.get('cause') or 'up') if r.get('fell') is not None else 'up'))
for h,a in by.items():
    t=sorted(x[0] for x in a if x[0] is not None); n=len(t)
    if not n: print(f'{h:42} {len(a)} rides, nobody stood'); continue
    why={}
    for x in a: why[x[2]]=why.get(x[2],0)+1
    print(f"{h:42} {n:3} rides: down by 5 s {sum(x<5 for x in t):2}, up at 9 s {sum(x>=9 for x in t):2}, middle {t[n//2]:4.1f}, longest {t[-1]:4.1f} s, in the tube 1 s+ {sum(x[1]>=1 for x in a)}   {why}")
