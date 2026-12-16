# persist-drawn.py: the coordinator's reader of how long a broken crest stays white (the sea's breaking strength over 0.3), with one
# more row: the drawn white on the same crests and moments.
"""persist.py <rows...>: does the foam stay once a column of the start peak's outer arm has broken? For each whole wave and column: from its first
white to the crest 25 m out, the share of readings (0.5 s) with white on that crest, by the crest's distance from the beach; the longest gap."""
import json,sys,statistics as st,collections
for p in sys.argv[1:]:
    cfg=None; rows=[]
    for l in open(p):
        if l.startswith('{"kind":"config"'): cfg=json.loads(l)
        elif l.startswith('{"kind":"line"'): rows.append(json.loads(l))
    xs=cfg['xs']; x0=cfg['x0']; col=lambda x:int(round(x-x0)); i0=xs.index(min(xs,key=lambda x:abs(x+112)))
    arm=[i for i,x in enumerate(xs) if -195<=x<=-112]
    waves=[]
    for r in rows:
        for c in r['cols'][i0]:
            L={i0:c}; z=c[0]
            for i in range(i0-1,-1,-1):
                k=[q for q in r['cols'][i] if abs(q[0]-z)<=5]
                if not k: break
                b=min(k,key=lambda q:abs(q[0]-z)); L[i]=b; z=b[0]
            best=None
            for w in waves:
                dt=r['t']-w[-1][0]
                if 0<dt<=1.6:
                    v=(c[0]-w[-1][1][i0][0])/dt
                    if 1<v<10 and (best is None or abs(v-5.5)<best[0]): best=(abs(v-5.5),w)
            (best[1] if best else waves.append([]) or waves[-1]).append((r['t'],L,r['white'],r['drawn']))
    waves=[w for w in waves if len(w)>=6 and w[0][1][i0][0]<=-150 and max(q[1][i0][1] for q in w)>=0.6]
    by=collections.defaultdict(list); drawn=collections.defaultdict(list); gaps=[]; H=collections.defaultdict(list); never=0; tot=0
    for w in waves:
        for i in arm:
            first=None; gap=0; worst=0
            for t,L,wh,dr in w:
                if i not in L: continue
                z=L[i][0]
                if z>-25: break
                on=wh[col(xs[i])] is not None and -3<=wh[col(xs[i])]-z<=9
                if first is None:
                    if on: first=t
                    else: continue
                b=int(-z//20*20); by[b].append(on); H[b].append(L[i][1])
                if dr: drawn[b].append(dr[col(xs[i])] is not None and -3<=dr[col(xs[i])]-z<=9)
                gap=0 if on else gap+1; worst=max(worst,gap)
            tot+=1
            if first is None: never+=1
            else: gaps.append(worst*0.5)
    print(f"{p.split('/')[-1]:22s} {len(waves)} waves | columns that never break {never} of {tot} | longest time with no white after breaking: median {st.median(gaps):.1f} s, one in ten {sorted(gaps)[int(0.9*len(gaps))]:.1f} s")
    print('    DRAWN white on the same crests and moments:',' '.join(f'{b}-{b+20}: {100*st.mean(drawn[b]):.0f}% ({len(drawn[b])});' for b in sorted(drawn,reverse=True) if len(drawn[b])>0))
    print('    white on the crest after it broke, by metres from the beach:',' '.join(f'{b}-{b+20}: {100*st.mean(by[b]):.0f}% ({len(by[b])}), bore {st.median(H[b]):.2f} m;' for b in sorted(by,reverse=True) if len(by[b])>=10))
