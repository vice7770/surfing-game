"""early.py <out> <seas> <arms> <t0,..> [deg]: full stick from t0 s after the stand until deg along the wave (hisway:surf<t0>-<deg>-4): how long up, whole rides"""
import json,statistics as st,math,sys
out,seas,arms,ts=sys.argv[1],[int(x) for x in sys.argv[2].split(',')],sys.argv[3].split(','),sys.argv[4].split(',')
deg=sys.argv[5] if len(sys.argv)>5 else '60'
for a in arms:
    for t0 in ts:
        R=[]
        for q in seas:
            for l in open(f'runs/{out}/{a}/U/big_s{q}.jsonl'):
                if '"ride"' not in l[:20]: continue
                d=json.loads(l)
                if f':surf{t0}-{deg}-' not in d['script'] or len(d['v'])<37 or d['v'][36]<4.5: continue
                R.append(d)
        up=[len(d['v'])/60 for d in R]
        def sp(t):
            i=int(t*60); o=[d['v'][i]*3.6 for d in R if len(d['v'])>i+5]
            return f'{st.median(o):2.0f}({len(o)})' if o else '-'
        print(f"{a:6s} from {t0:>3s} s to {deg}: n{len(R)} up {st.mean(up):.1f} s | before 2 s {sum(u<2 for u in up)} | whole {sum(u>=8 for u in up)} | km/h through the water at 2,3,4,5,6,7 s",*[sp(t) for t in (2,3,4,5,6,7)])
