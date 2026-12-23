"""Turns by the clock (snapDrive's `sticks`): the same waves and places, a surfer for each board. Up by time after the stand, how far round, and how fast it comes back when the stick is thrown the other way."""
import json,sys,collections,statistics as st
A=[]
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1].split('.')[0] if c.isdigit()))
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        if r['kind']=='approach' and r['plan'] and r['plan'].get('sticks') and r['end']!='cut off': A.append(r)
B=collections.defaultdict(dict)
for r in A:
    p=r['plan']; B[(p['name'],p.get('stance') or 'R2')].setdefault((r['seed'],r['wave'],r['x'],p['dir']),{})[r['face']]=r
up=lambda r,t: r['end']!='fell' or r['up']>=t
def nose(r,t):
    c=r['climb']; i=round(t*10); return r['plan']['dir']*c[i][0] if len(c)>i and up(r,t) else None
med=lambda x: f"{st.median(x):5.0f}" if len(x)>2 else '    -'
faces=sorted({r['face'] for r in A}, key=lambda s:(s!='now',s))
for (name,stance),W in sorted(B.items()):
    q=[v for v in W.values() if all(f in v for f in faces)]
    if not q: continue
    print(f"{name}, {stance}: {len(q)} matched rides")
    for f in faces:
        R=[v[f] for v in q]
        # headings only on starts where every board is still up at that time
        both=lambda t: [v for v in q if all(up(v[g],t) for g in faces)]
        h=lambda t: med([x for v in both(t) for x in (nose(v[f],t),) if x is not None])
        back=lambda t: med([a-b for v in both(t) for a,b in ((nose(v[f],1.2),nose(v[f],t)),) if a is not None and b is not None])
        line=f"   {f:<24} up 1.5 s {sum(up(r,1.5) for r in R):>3}  2.5 s {sum(up(r,2.5) for r in R):>3}  4 s {sum(up(r,4) for r in R):>3}  5.9 s {sum(up(r,5.9) for r in R):>3} | round at 1.2 s {h(1.2)}, 1.7 s {h(1.7)}, 2.2 s {h(2.2)}, 3 s {h(3)} ({len(both(3))})"
        if name in ('across','weave'): line+=f" | back 0.5 s after the throw {back(1.7)}, 1.0 s {back(2.2)}, 1.5 s {back(2.7)}"
        lost=sum(up(v['now'],2.5) and not up(v[f],2.5) for v in q); won=sum(not up(v['now'],2.5) and up(v[f],2.5) for v in q)
        lost4=sum(up(v['now'],4) and not up(v[f],4) for v in q); won4=sum(not up(v['now'],4) and up(v[f],4) for v in q)
        print(line+(f" | 2.5 s: saves {won}, loses {lost}; 4 s: {won4}, {lost4}" if f!='now' else ''))
