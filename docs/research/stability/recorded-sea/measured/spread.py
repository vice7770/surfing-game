"""spread.py <rows.jsonl ...>: how alike are the ride's own one-tick rows from moment to moment? Each sample's distance from the median of the samples nearest to it (speed, roll), beside its distance from the balance's own picture (the one its ride used). Shares of the row's size."""
import json,sys,statistics as st
D=57.29578
SIZE=[0.15,0.8,0.12,0.5,0.4,0.05,0.3,0.5,0.06,15,0.06,15]
rows=[]
for f in sys.argv[1:]:
    for l in open(f):
        if l.startswith('{"kind":"lin"'):
            d=json.loads(l)
            if any(v is None for r in d['a'] for v in r) or max(d['miss'])>.02 or d['dep']<.1: continue
            d['key']=(d['script'],d['wave']); rows.append(d)
def dist(a,b): return sum(((x-y)*s)**2 for x,y,s in zip(a,b,SIZE))**.5
def size(a): return sum((x*s)**2 for x,s in zip(a,SIZE))**.5
N=['roll acc','lean acc','turn acc','slide rate']
print(len(rows),'samples')
for lo,hi in ((0,8),(8,16),(16,26),(26,50)):
    q=[d for d in rows if lo<=abs(d['x'][0])*D<hi]
    if len(q)<10: continue
    out=[]
    for r in range(4):
        e=[];p=[]
        for d in q:
            # neighbours from OTHER rides only
            near=sorted((o for o in rows if o['key']!=d['key']),key=lambda o:((o['v']-d['v'])/1.0)**2+((abs(o['x'][0])-abs(d['x'][0]))*D/5)**2)[:9]
            m=[st.median([o['a'][r][c] for o in near]) for c in range(12)]
            z=size(d['a'][r]); e.append(dist(d['a'][r],m)/z); p.append(dist(d['a'][r],d['p'][r])/z)
        out.append(f"{N[r]} {100*st.median(e):.0f}% (picture {100*st.median(p):.0f}%)")
    print(f'roll {lo}-{hi}: {len(q)} | '+' | '.join(out))
