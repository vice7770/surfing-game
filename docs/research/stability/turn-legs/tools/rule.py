"""rule.py <A> <B> <file.jsonl> ...: `CLAUDE.md`'s rule straight from the rows of `arms.ts`, to 5 s after the stand: a ride that lasted now falls, a balance fall 0.25 s or more sooner, or the lowest bar more than 0.10 lower. Each of them with the two falls and with what holds the lowest bar down in each arm: which limit, the push in body weights, the feet's reach left, the speed through the water. For today against `turn` it finds the 23 that the report's own reader finds."""
import json,re,sys
from collections import defaultdict
A,B,*FS=sys.argv[1:]; R=defaultdict(dict); E={}; seen=set()
for f in FS:
    s=re.search(r'big_s(\d+)',f)[1]
    for l in open(f):
        if not l.startswith(('{"kind":"f"','{"kind":"summary"')): continue
        i=l.index('"script":"')+10; c=l[i:l.index('"',i)]
        if c.split(':')[-1] not in (A,B) or c.startswith('none') or 'straight' in c or 'plain' in c: continue
        i=l.index('"wave":')+7; w=int(re.match(r'\d+',l[i:i+4])[0]); k=(s,w,c)
        d=json.loads(l)
        if d['kind']=='f':
            if d['at'] and 0<=d['tS']<=5 and d.get('res') is not None and (k not in R or d['res']<R[k]['res']): R[k]={x:d.get(x) for x in ('res','tS','lim','ld','rm','vW')}
        else: E[k]=(d['fellAfterStand'],d['cause'])
bet=0; out=[]; n=0
for (s,w,c),e in E.items():
    if not c.endswith(':'+A): continue
    k=(s,w,c); m=(s,w,c[:-len(A)]+B)
    if m not in E or k not in R or m not in R: continue
    n+=1
    def worse(x,y,lx,ly): return (y[0] is not None and y[0]<=5 and y[1]=='balance' and (x[0] is None or x[0]>5 or y[0]<=x[0]-.25)) or ly<lx-.1
    if worse(E[k],E[m],R[k]['res'],R[m]['res']): out.append((s,w,c[:-len(A)-1],E[k],E[m],R[k],R[m]))
    if worse(E[m],E[k],R[m]['res'],R[k]['res']): bet+=1
print(A,'->',B,n,'pairs',len(out),'worse',bet,'better')
f=lambda r:f"bar {r['res']:.2f} at {r['tS']:.2f} ({r['lim']}, push {r['ld']:.2f}, left {r['rm']:.2f}, vW {r['vW']:.1f})"
for s,w,c,e,g,x,y in sorted(out): print(f"  s{s} w{w} {c}: {e[0]} -> {g[0]} | {f(x)} | {f(y)}")
