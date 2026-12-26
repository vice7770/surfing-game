"""legsagain.py: the legs' work counted a second time, without the books' own column: the load on the feet times the change of the legs' length, 20 times a second, over cycles after which the legs are as long as before (within 1 cm); J a cycle."""
import json
from collections import defaultdict
from statistics import mean
for f,hand,T,win in(('B1along','pb',1.1,(4.5,9.8)),('B1along','pa',1.3,(4.5,9.8)),('B1along','pc',.7,(4.5,9.8)),('B1down','pb',1.1,(1.0,5.5)),('B1tall','tp0',1.1,(4.2,9.8)),('B1tall','tp1',1.1,(4.2,9.8)),('B1tall','tp2',1.1,(4.2,9.8)),('B1tall','tp3',1.1,(4.2,9.8))):
    R=defaultdict(dict)
    for l in open(f'books/{f}.jsonl'):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}
        elif d['kind']=='e' and d['style']==hand: R[d['wave']][round(d['e'][0]*20)]=d['e']
    n=round(T*20); L,Q=I['legs'],I['load']; out=[]
    for w,r in R.items():
        for a in sorted(r):
            if a<win[0]*20 or (a+n)>win[1]*20 or any(k not in r for k in range(a,a+n+1)) or abs(r[a+n][L]-r[a][L])>.01: continue
            W=[(r[k][Q]+r[k+1][Q])/2*75.5*9.81*(r[k+1][L]-r[k][L]) for k in range(a,a+n)]; out.append((w,sum(x for x in W if x<0),sum(x for x in W if x>0)))
    ws=sorted({x[0] for x in out}); m=[mean(mean(x[i] for x in out if x[0]==w) for w in ws) for i in(1,2)]
    print(f'{f} {hand}: {len(out)} cycles on waves {ws}: shorter {m[0]:+.0f} J, longer {m[1]:+.0f} J, together {m[0]+m[1]:+.0f} J')
