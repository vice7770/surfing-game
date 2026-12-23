"""What a player can do when the wave catches the surfer up again: the same surfer, at the same moment, once for each. Up 1.5 and 3 s later."""
import json,sys,collections,statistics as st
G=collections.defaultdict(dict)
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
    for l in open(f):
        r=json.loads(l)
        if not r.get('met'): continue
        p=r['plan']; G[(seed,r['wave'],r['x'],p['dir'],p['deg'],r['met']['at'],r['met']['t'])][p['meet']['id']]=r
for at in (6,10):
    q={k:v for k,v in G.items() if k[5]==at and len(v)==9}
    if not q: continue
    print(f"the face under the board passes {at} deg: {len(q)} moments from {len({k[:3] for k in q})} surfers")
    ids=list(next(iter(q.values())))
    for i in ids:
        left=lambda v: v[i]['up']-v[i]['met']['t']
        a=sum(v[i]['end']!='fell' or left(v)>=1.5 for v in q.values()); b=sum(v[i]['end']!='fell' for v in q.values())
        base='R2 centred'; better=sum(v[i]['end']!='fell' and v[base]['end']=='fell' for v in q.values()); worse=sum(v[i]['end']=='fell' and v[base]['end']!='fell' for v in q.values())
        steep=sum(max((c[5] for c in v[i].get('climb',[])[int(v[i]['met']['t']*10):]),default=0)>=28 for v in q.values())
        print(f"   {i:<20} up 1.5 s {a:>3}  3 s {b:>3} | saves {better:>2} loses {worse:>2} against R2 centred | past 28 deg {steep}")
    slow={k:v for k,v in q.items()}
    for lo,hi in ((0,5),(5,6.5),(6.5,12)):
        s=[v for v in q.values() if lo<=(lambda c,t:c[min(len(c)-1,int(t*10))][2])(v['R2 centred']['climb'],v['R2 centred']['met']['t'])<hi]
        if s: print(f"      at {lo} to {hi} m/s ({len(s)}): up 3 s later "+', '.join(f"{i} {sum(v[i]['end']!='fell' for v in s)}" for i in ids))
