"""Where the search begins (README, "The turn that holds"): every found turn under the running sea's misses, with button and throw at several moments round the found one. usage: begin.py <config.json> <out.json>"""
import json,sys
import numpy as np
from importlib.machinery import SourceFileLoader
import os
H=SourceFileLoader('holds',os.path.join(os.path.dirname(os.path.abspath(__file__)),'holds.py')).load_module(); C=H.C
miss=H.draw(np.random.default_rng(31),C['pool'],26); res=[]
for rule in C['rules']:
    for f in C['founds']:
        jobs=[]; at=[(b,t) for b in C['moves'] for t in C['throws']]
        for b,t in at: y=[0.]*80; y[0]=b/.03/60; y[1]=t/.03/60; jobs+=[(y,q) for q in miss]
        v=H.ride(jobs,found=f,rule=rule)
        for i,(b,t) in enumerate(at): o=v[i*26:(i+1)*26]; res.append(dict(rule=rule,found=f,button=b,throw=t,price=round(H.price(o),3),**H.tell(o)))
res.sort(key=lambda r:r['price']); json.dump(res,open(sys.argv[2],'w'))
for r in res[:14]: print(r)
for rule in C['rules']: k=[r for r in res if r['rule']==rule]; print(rule,'whole of all',sum(r['whole'] for r in k),'good',sum(r['good'] for r in k),'of',26*len(k)); print('  by button and throw, ticks: whole',{f"{b} {t}":sum(r['whole'] for r in k if r['button']==b and r['throw']==t) for b in C['moves'] for t in C['throws']})
