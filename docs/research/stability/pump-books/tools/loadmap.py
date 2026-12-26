"""loadmap.py <files> --hands=a,b,...: the load on the feet, body weights, by how far the board is in front of the crest and whether it is running out in front of it or falling back to it (half a second before and after), on rides without any press. Where a pump would have to stretch (heavy) and shorten (light)."""
import json,sys
from collections import defaultdict
from statistics import mean
F=[a for a in sys.argv[1:] if not a.startswith('--')]; H=next(a[8:].split(',') for a in sys.argv if a.startswith('--hands=')); B=defaultdict(list); T=defaultdict(list); W=set()
for f in F:
    P=defaultdict(dict); E={}
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p' and d['start']==0 and d['style'] in H: P[d['wave'],d['style']][round(d['p'][0]*20)]=d['p']
        elif d['kind']=='end' and d['start']==0 and d['stand'] is not None: E[d['wave'],d['style']]=min([x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]+[99])
    for (w,h),r in P.items():
        W.add((s,w)); 
        for k in sorted(r):
            if k<12 or k/20>E.get((w,h),99)-.8 or k-10 not in r or k+10 not in r: continue
            a=[r[j][I['ahead']] for j in(k-10,k,k+10)]; n=r[k][I['load']]
            if None in a or n is None or a[1]<0 or a[1]>14: continue
            q='runs out' if a[2]-a[0]>.6 else 'falls back' if a[2]-a[0]<-.6 else 'keeps pace'; B[s[0],q,int(a[1]//2)*2].append((n,s,w)); T[s[0],q].append(n)
for z in sorted({k[0] for k in B}):
    print({'B':'Big','M':'Medium'}[z],len({w for w in W if w[0][0]==z}),'waves; load by metres in front of the crest'); 
    for q in('falls back','keeps pace','runs out'):
        print('  '+q.ljust(11)+'  '.join(f"{m:2}-{m+2} m {mean(x[0] for x in B[z,q,m]):.2f} ({len({x[1:] for x in B[z,q,m]}):2} waves)" for m in range(0,14,2) if len({x[1:] for x in B[z,q,m]})>=5))
    x=sorted(n for q in('falls back','keeps pace','runs out') for n in T[z,q]); print('  all: a tenth under',round(x[len(x)//10],2),'middle',round(x[len(x)//2],2),'a tenth over',round(x[9*len(x)//10],2),', seconds',round(len(x)/20))
