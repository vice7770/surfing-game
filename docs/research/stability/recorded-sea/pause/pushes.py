# The test pushes: the game's answer against the picture's. Half the difference of the + and - push. usage: pushes.py <runs/run> <name> <seeds> [group]
import sys,json,statistics as st,collections,glob
MIN=5; run,name,seeds=sys.argv[1:4]; grp=sys.argv[4] if len(sys.argv)>4 else 'T2'; med=st.median
P=collections.defaultdict(dict); zero=[0,0]; X={}
for s in seeds.split(','):
    for l in open(f'{run}/{name}/{grp}/big_s{s}.jsonl'):
        if not l.startswith('{"kind":"pu"'): continue
        r=json.loads(l); k=(s,r['script'],r['wave'],r['n'])
        if r['size']==0:
            zero[0]+=1; zero[1]+=any(any(v) for v in r['g'].values()); X[k]=r; continue
        P[(k,r['ch'])][r['size']>0]=r
print('zero pushes',zero[0],'that differ from their original',zero[1],'| pairs',len(P))
NS=sorted({k[3] for k in X}); TAU=(6,12,18,24,30)
for ch,nm in((0,'ankle, per 0.04 rad for 0.1 s'),(1,'trunk, per 15 N.m for 0.1 s')):
    for c in('lean','roll','turn','head'):
        print(f'\n{nm}: {c}, game / picture, at '+' '.join(f'{t/60:.1f}' for t in TAU)+' s')
        for n in NS:
            rows=[(P[(k,ch)][True],P[(k,ch)][False]) for k in X if k[3]==n and len(P.get((k,ch),{}))==2]
            if len(rows)<MIN: continue
            x=[X[k] for k in X if k[3]==n]; out=[]
            for t in TAU:
                v=[((a['g'][c][t-1]-b['g'][c][t-1])/2,(a['m'][c][t-1]-b['m'][c][t-1])/2) for a,b in rows if len(a['g'][c])>=t and len(b['g'][c])>=t]
                out.append(f'{med(q[0] for q in v):6.2f}/{med(q[1] for q in v):6.2f}' if len(v)>=MIN else '      -      ')
            print(f"  +{n/60:.1f} n {len(rows):2d} lean {med(r['lean'] for r in x):5.1f} roll {med(r['roll'] for r in x):5.1f} turn {med(r['turn'] for r in x):5.1f} v {med(r['v'] for r in x):4.1f} | "+' '.join(out))
