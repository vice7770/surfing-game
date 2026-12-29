"""Report new-side releases by actual first crossing. Count the gaps as paired, not independent waves."""
from collections import Counter,defaultdict
from statistics import median
import json,sys
for path in sys.argv[1:]:
    print(path)
    rows=list(map(json.loads,open(path)))
    for stance in ['stand','compress']:
        for down in [6,10]:
            q=[r for r in rows if r['stance']==stance and r['down']==down]
            if not q:continue
            def entry(r):return r['start'],r['low']
            def pair(r):return entry(r),r.get('gap')
            def rangeof(q,key):return (round(min(r[key] for r in q),2),round(max(r[key] for r in q),2)) if q else ()
            grid=[r for r in q if 'target' in r]
            assert all(r['back'] and r['tilt']==-down and r['v']==4.5 for r in grid)
            print(stance,down,len(q),Counter(r['fail'] for r in q if 'fail' in r),'at throw',len({pair(r) for r in q if r.get('fail') not in ('approach','gap','first')}),'reached',len({pair(r) for r in grid}),len(grid))
            for t in sorted(set(r['target'] for r in grid)):
                y=[r for r in grid if r['target']==t]
                u=[r for r in y if r['up']!=None]
                alive=[r for r in u if r['fell']==None or r['j']/60+r['fell']>=2]
                print(t,len(u),'/',len(y),'alive',len(alive),'entries',len(set(map(entry,u))),'/',len(set(map(entry,y))),'out',rangeof(y,'out'),'v',rangeof(y,'vOut'),'tilt',rangeof(y,'tiltOut'),'high up',rangeof(u,'high'),'speed peak up',rangeof(u,'vPeak'))
            print('by entry',[(k,[max((r['target'] for r in grid if entry(r)==k and r['gap']==g and r['up']!=None),default=0) for g in [12,15,18]]) for k in sorted(set(map(entry,q)))])

