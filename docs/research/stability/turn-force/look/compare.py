"""Paired starts at the turn back. Each upstream failure precludes all three gaps."""
from collections import defaultdict
import json,sys
data=[r for path in sys.argv[1:] for r in map(json.loads,open(path))]
for s in ('stand','compress'):
    for d in (6,10):
        cases=[r for r in data if r['stance']==s and r['down']==d]
        if not cases:continue
        def k(r):return r['start'],r['low'],r.get('gap')
        def n(x):return len({k(r) for r in x})
        refs=[r for r in cases if r.get('fail')=='approach']
        pre=[r for r in cases if r.get('fail') in ('gap','first')]
        trials=[r for r in cases if 'target' in r]
        assert all(r['back'] and r['first']==-1 and r['tilt']==-d and r['v']==4.5 for r in trials)
        if all(r.get('pivot') for r in trials):assert all(r['tiltOut']==-d and r['vOut']==4.5 for r in trials)
        print(s,d,'missed approach/gap',len(refs),len(pre),'thrown',3*len({k(r)[:2] for r in cases})-3*len(refs)-len(pre),'reached',n(trials),'total releases',len(trials))
        for t in sorted(set(r['target'] for r in trials)):
            row=[r for r in trials if r['target']==t]
            assert n(row)==len(row)
            up=[r for r in row if r['up']!=None]
            def span(x,field):
                a=[r[field] for r in x]
                return (round(min(a),2),round(max(a),2)) if a else ()
            print(t,len(up),'/',len(row),'origins',len({k(r)[:2] for r in up}),'/',len({k(r)[:2] for r in row}),'v',span(row,'vOut'),'peak up',span(up,'high'),'v at peak',span(up,'vPeak'))

