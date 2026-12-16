"""jabs.py <sea> <base=root/arm> <label=root/arm>…: what a push or a change that begins with the drive's order to turn back (`curved.jab`, `face.fromOrder`; `AFTER_ORDER`) changes against the base, ride by ride: both are the same ride until the order.
Turned and lean after 0.5, 1.0, 1.5 and 2.0 s, the speed after 2 s, the lowest reserve and the falls in that time; the base in full, the others as the middle of the differences. + = toward the new side."""
import json,os,sys
from statistics import median
def read(p,sea):
    o={}
    for l in open(f'{p}/V/big_s{sea}.jsonl'):
        if not l.startswith('{"kind":"ride"'): continue
        d=json.loads(l)
        if 'cm' not in d: continue
        c=[int(x)%10 if x>=0 else -1 for x in d['cm']]; i4=next((i for i,x in enumerate(c) if x==4),None)
        if i4 is None: continue
        s=1 if d['st'][min(i4+5,len(d['st'])-1)]>0 else -1
        at=lambda key,k: d[key][i4+k] if i4+k<len(d[key]) else None
        T=(30,60,90,120)
        o[(d['wave'],d['script'])]=dict(h=[None if at('h',k) is None else s*(at('h',k)-d['h'][i4]) for k in T],b=[None if at('b',k) is None else s*at('b',k) for k in T],v=at('v',120),fell=d.get('fellAfterStand'),q=min([z for z in d['q'][i4:i4+125] if z is not None] or [0]))
    return o
m=lambda z: median(z) if z else float('nan')
if __name__=='__main__':
    sea=sys.argv[1]; (lab,p),*rest=[a.split('=',1) for a in sys.argv[2:]]; B=read(p,sea)
    f=lambda key: ' '.join('%4.0f'%m([r[key][k] for r in B.values() if r[key][k] is not None]) for k in range(4))
    print('%-14s n  | turned .5 1 1.5 2 s | lean .5 1 1.5 2 s | speed 2 s | lowest reserve | falls'%'')
    print('%-14s %d  | %s | %s | %.1f | %.2f | %d'%(lab,len(B),f('h'),f('b'),m([r['v'] for r in B.values() if r['v'] is not None]),m([r['q'] for r in B.values()]),sum(r['fell'] is not None for r in B.values())))
    for lab,p in rest:
        R=read(p,sea); K=[k for k in B if k in R]
        g=lambda key: ' '.join('%+4.0f'%m([R[k][key][j]-B[k][key][j] for k in K if R[k][key][j] is not None and B[k][key][j] is not None]) for j in range(4))
        print('%-14s %d  | %s | %s | %+.1f | %.2f | %d'%(lab,len(K),g('h'),g('b'),m([R[k]['v']-B[k]['v'] for k in K if R[k]['v'] is not None and B[k]['v'] is not None]),m([R[k]['q'] for k in K]),sum(R[k]['fell'] is not None for k in K)))
