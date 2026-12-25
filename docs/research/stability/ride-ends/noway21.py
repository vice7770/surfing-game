"""noway21.py: the moment of no return, by ride, by wave, against the same wave's other hands, and beside the balance bar"""
from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle'); D=[r for r in X if r['T'] is not None]
SC=dict(through=.7,slopeBeach=4,nose=20,lean=6,load=.25,pitch=7,high=.08)
def same(p,q,own1,own2): return all(abs((p[C[k]] or 0)-(q[C[k]] or 0))<=s*.5 for k,s in SC.items()) and abs(own1-own2)<=.75 and abs(p[C['stick']]-q[C['stick']])<=2
for r in X:
    g=R[r['key']]; r['P']={i:g['p'][i] for i in g['p']}; r['O']=g['own']
up=collections.defaultdict(list)
for r in X:
    if r['T'] is None: up[r['wave']].append(r)
for r in D:
    best=None
    for u in up[r['wave']]:
        t=None
        for i in sorted(r['P']):
            if i not in u['P'] or i/20<.15: continue
            if same(r['P'][i],u['P'][i],r['O'][i][0],u['O'][i][0]): t=r['P'][i][0]
            else: break
        if t is not None and (best is None or t>best): best=t
    r['twin']=best
    I=sorted(r['P']); red=None
    for i in I:
        v=r['P'][i][13]
        if v is not None and v<.3:
            if red is None: red=r['P'][i][0]
        else: red=None
    r['red']=red
    r['uend']=next(r['P'][i][2] for i in reversed(I))
def waves(q,f):
    by=collections.defaultdict(list)
    for r in q:
        x=f(r)
        if x is not None: by[r['wave']].append(x)
    return [med(v) for v in by.values()]
for z in('all','B','M'):
    print('==',z)
    for c in ORDER+['slow: never got going','slow: had the speed']:
        q=[r for r in D if z in('all',r['size']) and (r['cls']==c if ':' not in c else r['cls']=='slow' and (max(r['P'][i][2] for i in r['P'] if r['P'][i][0]<=r['tl']+1e-6)<6)==(c=='slow: never got going'))]
        if len(q)<2: continue
        f2=lambda r:r['T']-(r['t2'] or .2); f3=lambda r:r['T']-(r['t3'] or .2); ok=[r for r in q if r['un2']<=3]
        w2=waves(q,f2)
        print(f"{c:23s} {len(q):3d} rides, {len({r['wave'] for r in q}):2d} waves | no way out from {med(map(f2,q)):.2f} s before the end (a tenth under {quant(list(map(f2,q)),.1):.2f}, a tenth over {quant(list(map(f2,q)),.9):.2f}); by wave {med(w2):.2f} ({min(w2):.2f} to {max(w2):.2f}); only the well judged {len(ok)}: {med(map(f2,ok)):.2f} | with 3 s asked {med(map(f3,q)):.2f} | after the stand {med([r['t2'] or .2 for r in q]):.2f}, 3 s: {med([r['t3'] or .2 for r in q]):.2f} | another hand on this wave stays up: {sum(bool(up[r['wave']]) for r in q)} rides, the two part {med([r['T']-r['twin'] for r in q if r['twin'] is not None]):.2f} s before the end ({sum(r['twin'] is not None for r in q)}) | bar red {med([r['T']-r['red'] for r in q if r['red'] is not None]):.2f} s before (never {sum(r['red'] is None for r in q)}) | through at the end {med([r['uend'] for r in q]):.1f}")
