"""swings.py <steady> <file> [from s]: every hand of a file beside the steady line, wave by wave: how long it is up, how far along, the most metres it was ever ahead of the steady line and when, how many at the last moment both were up, how close to and how far from the crest it was, the nose from .. to (90 = along the wave). Then the counts."""
import json,sys
from collections import defaultdict
base,f=sys.argv[1:3]; A=float(sys.argv[3]) if len(sys.argv)>3 else 4.; R=defaultdict(dict);P=defaultdict(dict);E={}
for l in open(f):
    d=json.loads(l)
    if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; J={c:i for i,c in enumerate(d['cols'])}; S=d['styles']; CAP=10.
    elif d['kind']=='e': R[d['wave'],d['style']][round(d['e'][0]*20)]=d['e']
    elif d['kind']=='p': P[d['wave'],d['style']][round(d['p'][0]*20)]=d['p']
    elif d['kind']=='end' and d['stand'] is not None: t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; E[d['wave'],d['style']]=(min(t) if t else CAP,d['along'])
W=sorted({w for w,s in E}); last=defaultdict(list)
print('hand       '+' | '.join(f'wave {w}: up s, along m; most ahead m at s, at the last common moment; m in front of the crest; nose' for w in W))
for s in S:
    out=[]
    for w in W:
        if (w,s) not in E or (w,base) not in E: out.append('-'); continue
        up,al=E[w,s]; r,b=R[w,s],R[w,base]; end=min(up,E[w,base][0]); ks=[k for k in range(round(A*20),round(end*20)+1) if k in r and k in b]
        if not ks: out.append(f'{up:4.1f} {al:3.0f}; gone before {A:g} s'); continue
        d=[(-r[k][I['x']]+b[k][I['x']],k/20) for k in ks]; m=max(d); a=[P[w,s][k][J['ahead']] for k in ks if k in P[w,s] and P[w,s][k][J['ahead']] is not None]; n=[P[w,s][k][J['nose']] for k in ks if k in P[w,s]]
        out.append(f"{up:4.1f} {al:3.0f}; {m[0]:+4.1f} at {m[1]:4.1f}, {d[-1][0]:+5.1f}; {min(a):+4.1f} to {max(a):4.1f}; {min(n):4.0f} to {max(n):3.0f}"); last[s].append((up,m[0],d[-1][0]))
    print(f'{s:10} '+' | '.join(out))
plain=[s for s in S if s!=base and 'p' not in s[1:]]
for i,w in enumerate(W): print(f"wave {w}: without a pump {len(plain)} hands, {sum(E[w,s][0]>=CAP-.11 for s in plain if (w,s) in E)} last {CAP-.1:g} s or longer (steady {E[w,base][0]:.1f}), {sum(E[w,s][0]<6.5 for s in plain if (w,s) in E)} end before 6.5 s; most metres ahead at any moment {max(x[i][1] for s,x in last.items() if s in plain and len(x)>i):+.1f}")
A=[(s,x[2]) for s in plain for x in last[s]]; n=len(plain)*len(W)
print(f"all waves together, {len(plain)} hands without a pump, {n} rides ({len(A)} of them up at {round(float(sys.argv[3]) if len(sys.argv)>3 else 4.)} s and beside the steady line then): {sum(E[w,s][0]>=CAP-.11 for s in plain for w in W if (w,s) in E)} last; at the last common moment {sum(x>=1 for _,x in A)} are a metre or more ahead, {sum(x<=-1 for _,x in A)} a metre or more behind, the middle {sorted(x for _,x in A)[len(A)//2]:+.1f} m")
