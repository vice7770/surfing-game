# line.py <run>[:start index] ...: for each run and start: waves, lifted, stood, up after 5 s, by style; the slope lying down
import json,os,sys,statistics as st
D=os.environ['OUTDIR']+'/'
for a in sys.argv[1:]:
    p,_,only=a.partition(':'); end={}
    for l in open(D+p+'.jsonl'):
        if '"control"' in l: starts=json.loads(l)['starts']
        elif '"end"' in l: d=json.loads(l); end.setdefault((d['start'],d['style']),[]).append(d)
    for i,s in enumerate(starts):
        if only and i!=int(only): continue
        out=[]
        for y in ('straight','along'):
            E=end.get((i,y),[]); L=[e for e in E if e['cue'] or e['fell']]; up=[e for e in E if e['stand']]
            life=[min(e['fell']-e['stand'] if e['fell'] else 99,e['lost'] or 99) for e in up]
            out.append(f"{y}: {len(E)} waves, {len(L)} lifted, {len(up)} stood, {sum(v>=5 for v in life)} up 5 s, median {st.median(life) if life else float('nan'):.1f} s")
        f=sorted(e['felt'] for e in L)
        print(f"{p:5s} x {s['x']:.0f} {-s['z']:.0f} m | {out[0]} | {out[1]} | slope {st.median(f) if f else 0:.1f} ({f[0] if f else 0} to {f[-1] if f else 0})")
