"""Print each real approach once. Multiple stick lengths from that approach are paired branches."""
import json,sys,collections
cases=collections.defaultdict(list)
for f in sys.argv[1:]:
    for r in map(json.loads,open(f)):
        cases[r['stance'],r['down'],r['start'],r['low'],r.get('gap')].append(r)
for k,x in cases.items():
    r=x[0]
    print(*k,'from %.1f turned %.1f old %.1f'%(r['from'],r['round'],r.get('old',r['lean65'])),end=' ')
    if 'tilt' in r: print('tilt %.2f first %d'%(r['tilt'],r['first']),end=' ')
    if 'fail' in x[-1]:print(x[-1]['fail'],round(x[-1].get('peak',0),1),end=' ')
    z=[a for a in x if 'high' in a and a['back']]
    u=[a for a in z if a['up']!=None]
    alive=[a for a in u if not a['fell'] or a['fell']+a['j']/60>=2]
    print('up %d/%d'%(len(u),len(z)),end=' ')
    if u:
        a=max(u,key=lambda r:r['high'])
        print('high %.1f v %.2f tilt %.2f at %d out %.1f v %.2f alive %.1f'%(a['high'],a['vPeak'],a['tiltPeak'],a['j'],a['out'],a['vOut'],max((y['high'] for y in alive),default=0)),end=' ')
    print(' '.join(str(round(a['high']))+('+' if a in alive else 'u' if a in u else '-') for a in z))

