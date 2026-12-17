"""Audit duplicate seed and isolate the genuinely new starts. Never double-count the overlap."""
from score import *
from evidence import mechanisms
A=read('build',False)
B=read('unseen',False)
K=A.keys()&B.keys()
assert K=={k for k in B if k[0]=='big_s1'}
for k in K:
    for i,r in A[k].items():
        y=B[k][i]
        assert r['rows'][:14]==y['rows'][:14]
        assert r['trace'][:121]==[v[:35] for v in y['trace'][:121]]
        assert (r['fell'] if r['fell'] and r['fell']<=2 else None)==(y['fell'] if y['fell'] and y['fell']<=2 else None)
print('Exact seed-1 matches (fork / copies)',len(K),sum(len(A[k]) for k in K))
F=eligible({k:g for k,g in B.items() if k not in K})
C=[g for g in F if calc(g['S'])['up']]
print('Fresh starts, control survivors, best passes',len(F),len(C),max(sum(calc(g[i])['ok'] for g in C) for i in C[0]))
print('The only near passes among stick survivors')
for key,g in B.items():
    if g['S']['trace'][0][3]<.25 or not calc(g['S'])['up']:continue
    for i,r in g.items():
        q=calc(r)
        if q['fast'] and 45<=q['own']<=75 and q['dwell']>=.15:
            print(key,i,'5/nose/way/dwell/window/local/fall/test',q['a']/60,q['b']/60,q['own'],q['dwell'],q['window'],q['local'],r['fell'],r.get('fall'))
print('Fresh')
mechanisms(F,F)
