#!/usr/bin/env python3
"""slow15.py <folder> [seas]: the board is slow within a second of the stand, L2 held: how often, and how do those rides end, today (`row`) beside the new rise (`row+path`)?
A surfer is taken by today's ride: its least board speed from the stand to 1.0 s. The new rise's ride of the same surfer stands beside it. Speeds in m/s."""
import json,sys,os
T=__import__('os').environ.get('RIDES','.')+'/'; F=sys.argv[1]
SEAS=[n for r in (sys.argv[2] if len(sys.argv)>2 else '1-9').split(',') for n in range(int(r.split('-')[0]),int(r.split('-')[-1])+1)]
V={};E={};V0={};V1={}
for n in SEAS:
    for z in 'MB':
        f=f'{T}{F}/{z}{n}n.jsonl'
        if not os.path.exists(f): continue
        for l in open(f):
            if '"kind":"p"' in l:
                d=json.loads(l); t,v=d['p'][0],d['p'][1]; k=(z,n,d['wave'],d['style'])
                if t<=1.0: V[k]=min(v,V.get(k,99))
                if t<=0.05: V0[k]=v
                if t<=1.0: V1[k]=v
            elif '"kind":"end"' in l:
                d=json.loads(l)
                if d['stand'] is None: continue
                x=[v for v in((d['fell']-d['stand']) if d['fell'] is not None else None,d['lost']) if v is not None]; E[(z,n,d['wave'],d['style'])]=min(x) if x else 99
L2=lambda s:s.startswith(('l2','p2','p3','p6','pb')) and not s.endswith('+path')
K=[k for k in E if L2(k[3]) and (*k[:3],k[3]+'+path') in E and k in V]
def part(name,sel):
    P=[k for k in K if sel(k)]
    if not P: print(f'{name}: none'); return
    N=[(*k[:3],k[3]+'+path') for k in P]; W={k[:3] for k in P}
    dn=lambda Q,a,b:sum(a<=E[q]<b for q in Q)
    print(f'{name}: {len(P)} rides on {len(W)} waves | down by 1.2 s {dn(P,0,1.2)} -> {dn(N,0,1.2)}, by 1.8 s {dn(P,0,1.8)} -> {dn(N,0,1.8)}, by 5 s {dn(P,0,5)} -> {dn(N,0,5)} | saved {sum(E[a]<5<=E[b] for a,b in zip(P,N))}, lost {sum(E[b]<5<=E[a] for a,b in zip(P,N))} | sooner by over 0.2 s {sum(E[b]<E[a]-0.2 for a,b in zip(P,N))}, later {sum(E[b]>E[a]+0.2 for a,b in zip(P,N))}')
    return W
print(f'{len(K)} pairs with L2, waves {len({k[:3] for k in K})}')
for z in('M','B',''):
    print({'M':'MEDIUM','B':'BIG','':'BOTH'}[z]); s=lambda k:not z or k[0]==z
    part('  never under 6 m/s in the first second',lambda k:s(k) and V[k]>=6)
    part('  under 6',lambda k:s(k) and V[k]<6)
    part('    5 to 6',lambda k:s(k) and 5<=V[k]<6)
    part('    4 to 5',lambda k:s(k) and 4<=V[k]<5)
    part('    3 to 4',lambda k:s(k) and 3<=V[k]<4)
    W=part('    under 3',lambda k:s(k) and V[k]<3)
    if W and not z: print('    those waves:',sorted(W))
    part('  loses over 1.5 m/s in the first second',lambda k:s(k) and k in V0 and V0[k]-V1[k]>1.5)
