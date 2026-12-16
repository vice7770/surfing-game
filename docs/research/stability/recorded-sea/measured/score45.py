"""score45.py <seas> <label=root/arm>... [t0]: Codex's score for the first turn: of the full-stick starts (surf<t0>-60-4), how many have turned 45 degrees toward the stick, from standing, by 2.5 s and are still up at 8 s; with the mean time up, the turn at 1.5 and 2.5 s, falls before 2 s"""
import json,sys,statistics as st,os
seas=[int(x) for x in sys.argv[1].split(',')]
arms=[a for a in sys.argv[2:] if '=' in a]; t0s=[a for a in sys.argv[2:] if '=' not in a] or ['0.2','1']
for t0 in t0s:
    for q in arms:
        lab,p=q.split('='); R=[]
        for s in seas:
            f=f'{p}/U/big_s{s}.jsonl'
            if not os.path.exists(f): continue
            for l in open(f):
                if '"ride"' not in l[:20]: continue
                d=json.loads(l)
                if f':surf{t0}-60-' not in d['script'] or len(d['v'])<37 or d['v'][36]<4.5: continue
                R.append(d)
        if not R: print(t0,lab,'-'); continue
        def turn(d,t):
            i=int(t*60)
            if i>=len(d['h']): return None
            k=next((x for x in d['st'] if x),0); return (d['h'][i]-d['h'][0])*(1 if k>0 else -1)
        up=[len(d['v'])/60 for d in R]
        good=sum(1 for d,u in zip(R,up) if u>=8 and turn(d,2.5) is not None and turn(d,2.5)>=45)
        g35=sum(1 for d,u in zip(R,up) if u>=8 and turn(d,2.5) is not None and turn(d,2.5)>=35)
        T=lambda t:[turn(d,t) for d in R if turn(d,t) is not None]
        b=lambda t:[abs(d['b'][int(t*60)]) for d in R if len(d['b'])>int(t*60)]
        print(f"from {t0:>3s} {lab:8s} n{len(R):3d} | 45 by 2.5 s and up at 8 s {good:2d} (35: {g35:2d}) | whole {sum(u>=8 for u in up):2d} | before 2 s {sum(u<2 for u in up)} | up {st.mean(up):.2f} s | turn at 1 / 1.5 / 2 / 2.5 s",*[f'{st.median(T(t)):.0f}' for t in (1,1.5,2,2.5)],"| lean at 1, 1.5, 2 s",*[f'{st.median(b(t)):.0f}' for t in (1,1.5,2)])
