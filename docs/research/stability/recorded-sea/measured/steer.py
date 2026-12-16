"""steer.py <seas> <label=root/arm>…: the surfer who steers all the time (line0.8-50-4, left and right): whole rides, mean time, before 2 s, lost and won against the first arm"""
import json,sys,statistics as st
seas=[int(x) for x in sys.argv[1].split(',')]
D={}
for q in sys.argv[2:]:
    lab,p=q.split('=')
    X={}
    for s in seas:
        for l in open(f'{p}/U/big_s{s}.jsonl'):
            if '"ride"' not in l[:20]: continue
            d=json.loads(l)
            if not d['script'].startswith('hisway:line0.8-50-4'): continue
            if len(d['v'])<37 or d['v'][36]<4.5: continue
            X[(s,d['wave'],d['script'][-1])]=d
    D[lab]=X
keys=sorted(set.intersection(*[set(X) for X in D.values()]))
base=None
for lab,X in D.items():
    up={k:len(X[k]['v'])/60 for k in keys}
    if base is None: base=up
    whole=[k for k in keys if up[k]>=8]
    lost=[k for k in keys if base[k]>=8 and up[k]<8]; won=[k for k in keys if base[k]<8 and up[k]>=8]
    sooner=sum(up[k]<base[k]-0.5 for k in keys); later=sum(up[k]>base[k]+0.5 for k in keys)
    print(f"{lab:8s} n{len(keys)} whole {len(whole)} lost {len(lost)} won {len(won)} | mean {st.mean(up.values()):.2f} s | before 2 s {sum(u<2 for u in up.values())}, 2-4 s {sum(2<=u<4 for u in up.values())} | half a second sooner {sooner}, later {later}")
    if lost: print('   lost:',[(k,round(up[k],1)) for k in lost])
