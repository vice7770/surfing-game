# catch.py <run> ...: catch.ts read: for each start, of the waves that came, how many the surfer stood up on, the face under the board, how long he stayed ahead of the white or on the face, how far along.
import json,sys,statistics as st
import os; D=os.environ['OUTDIR']+'/'
M=lambda v: st.median(v) if v else float('nan')
for p in sys.argv[1:]:
    ctl=None; ends={}; stand={}; f={}
    for l in open(D+p+'.jsonl'):
        d=json.loads(l); k=d['kind']
        if k=='control': ctl=d
        elif k=='end': ends.setdefault((d['start'],d['style']),[]).append(d)
        elif k=='stand': stand[(d['start'],d['style'],d['wave'])]=d
        elif k=='f': f.setdefault((d['start'],d['style'],d['wave']),[]).append(d)
    print(f"\n== {p}: {ctl['line']} {ctl['swell']} seed {ctl['seed']}, the game's own start x {ctl['game']['x']:.0f}, {-ctl['game']['z']:.0f} m out")
    print('   start (x, m out) | waves | cue | stood | steepest under him lying down (deg, median) | standing: up and on the wave after 5 s and 10 s, median s (20 is the end of the count) | along the wave, m, median and most | white beside him within 5 s | lost the wave within 5 s | fell within 5 s')
    for i,y,s in [(i,y,s) for i,s in enumerate(ctl['starts']) for y in ctl['styles']]:
        e=sorted(ends.get((i,y),[]),key=lambda q:q['wave']); up=[q for q in e if q['stand'] is not None]
        life=lambda q:min((q['fell'] if q['fell'] is not None else 1e9)-q['stand'],q['lost'] if q['lost'] is not None else 1e9,20) # on the wave and up
        n=lambda T:sum(1 for q in up if life(q)>=T); far=[q['far'] for q in up]
        print(f"   {s['x']:5.0f} {-s['z']:4.0f} {y:8s} | {len(e):2d} | {sum(1 for q in e if q['cue'] is not None):2d} | {len(up):2d} | {M([q['felt'] for q in e if q['felt'] is not None]):4.1f} | {n(5):2d} {n(10):2d} {M([life(q) for q in up]):4.1f} | {M(far):4.0f} {max(far) if far else 0:4.0f} | {sum(1 for q in up if q['white'] is not None and q['white']<=5):2d} | {sum(1 for q in up if q['lost'] is not None and q['lost']<=5):2d} | {sum(1 for q in up if q['fell'] is not None and q['fell']-q['stand']<=5):2d}")
    if '-v' in os.environ.get('ARGS',''):
        for i,y,s in [(i,y,s) for i,s in enumerate(ctl['starts']) for y in ctl['styles']]:
            for q in sorted(ends.get((i,y),[]),key=lambda q:q['wave']):
                a=stand.get((i,y,q['wave']))
                print(f"    {s['x']:.0f}:{-s['z']:.0f} {y} wave {q['wave']} at {q['placed']}: cue {q['cue']} stand {q['stand']} fell {q['fell']} ({q['cause']}) far {q['far']} top {q['top']} white {q['white']} lost {q['lost']}"+(f"; stood x {a['x']} {-a['z']} m out, face {a['slope']}, white {a['white']} m behind" if a else ''))
