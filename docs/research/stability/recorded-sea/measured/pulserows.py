"""pulserows.py <t> <label=root/arm> ... : which rides fall within 1.2 s of the pulse in each run, and a table of one ride side by side (env RIDE=sea,wave,side)"""
import json,os,sys
t0=float(sys.argv[1]); runs=[a.split('=') for a in sys.argv[2:]]
def load(p):
    R={}
    for s in '1345':
        try: f=open(f'{p}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            d=json.loads(l)
            if d.get('kind')=='ride' and 'cm' in d and d['script'].endswith('n5-60-20'): R[(s,d['wave'],d['script'].split('1.5')[1][0])]=d
    return R
D={n:load(p) for n,p in runs}
if 'RIDE' in os.environ:
    s,w,q=os.environ['RIDE'].split(','); k=(s,int(w),q)
    for n in D:
        d=D[n].get(k)
        if not d: print(n,'none'); continue
        print(n,'length',len(d['v'])/60,'keys',[x for x in d if x not in('kind','script','wave')])
        sg=1 if q=='L' else -1
        a,b=float(os.environ.get('FROM',t0-0.1)),float(os.environ.get('TO',t0+1.3))
        for i in range(int(a*60),min(int(b*60),len(d['v'])),int(os.environ.get('STEP','3'))):
            g=lambda x: d[x][i] if x in d and i<len(d[x]) and d[x][i] is not None else float('nan')
            cp=d['cp'][i] if 'cp' in d and d['cp'][i] else [float('nan')]*2
            ai=d['aim'][i] if 'aim' in d and d['aim'][i] else [float('nan')]*3
            print(f"  {i/60:.2f} st {g('st'):+.2f} h {sg*g('h'):5.0f} r {sg*g('r'):5.0f} b {sg*g('b'):5.0f} as {sg*g('as'):5.0f} aim {sg*ai[0]:5.0f} an {g('an'):6.2f} cp {cp[0]:+.3f} m {cp[1]:+.3f} ld {g('ld'):4.2f} fo {g('fo'):.3f} v {g('v'):4.1f} q {g('q'):.2f} sl {g('sl'):4.0f}")
else:
    K=sorted(set.intersection(*(set(x) for x in D.values())))
    for k in K:
        L=[len(D[n][k]['v'])/60 for n,_ in runs]
        if min(L)<t0+1.25 and min(L)>t0-0.5: print(k,' '.join(f'{n} {x:.2f}' for (n,_),x in zip(runs,L)))
