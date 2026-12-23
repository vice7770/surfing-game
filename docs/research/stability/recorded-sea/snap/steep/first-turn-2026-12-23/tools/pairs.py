"""The same surfer on two boards, ride by ride: who is saved and lost, and the nose, the speed and the feet at the same moments, only where both still stand."""
import json,sys,collections,statistics as st
base=sys.argv[1]; B=collections.defaultdict(dict)
for f in sys.argv[2:]:
    for l in open(f):
        r=json.loads(l)
        if r['kind']!='approach' or not r['plan'] or r['end']=='cut off': continue
        p=r['plan']; kind=(p.get('name') or 'to '+str(p['deg']), (p.get('stance') or 'R2')+(f" trim {p['trim']}" if p.get('trim') else ''))
        B[(kind,f,r['wave'],r['x'],p['dir'])][r['face']]=r
up=lambda r,t: r['end']!='fell' or r['up']>=t
kinds=sorted({k[0] for k in B}); arms=sorted({a for v in B.values() for a in v if a!=base})
for kind in kinds:
    for arm in arms:
        q=[v for k,v in B.items() if k[0]==kind and base in v and arm in v]
        if not q: continue
        s=f"{kind[0]}, {kind[1]}, {arm}: {len(q)} pairs | "
        s+=' '.join(f"{t} s {sum(up(v[base],t) for v in q)}->{sum(up(v[arm],t) for v in q)} (+{sum(up(v[arm],t) and not up(v[base],t) for v in q)}/-{sum(up(v[base],t) and not up(v[arm],t) for v in q)})" for t in (1.5,2.5,4,5.1))
        for i,name,dig in ((0,'nose',1),(2,'speed',2),(14,'feet mm',0)):
            s+=f" | {name}"
            for t in (1.2,1.7,2.2,3.0):
                g=lambda r: r['climb'][round(t*10)][i] if len(r['climb'])>round(t*10) and up(r,t) else None
                d=[]
                for v in q:
                    a,b=g(v[base]),g(v[arm])
                    if a is None or b is None: continue
                    if i==0: d.append(v[base]['plan']['dir']*(b-a))
                    elif i==14: d.append(1000*(abs(b)-abs(a)))
                    else: d.append(b-a)
                s+=f" {t} s {st.median(d):+.{dig}f} ({sum(x>0 for x in d)}/{sum(x<0 for x in d)})" if len(d)>4 else f" {t} s -"
        print(s)
