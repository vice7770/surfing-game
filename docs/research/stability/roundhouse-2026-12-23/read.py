# topread.py <runs>...: the turn at the breaking top. One line a way of doing it: how many got up there, what they did next.
import json, sys
from collections import defaultdict
G=defaultdict(list)
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l); p=d.get('plan') or {}; R=p.get('round')
        if not R: continue
        m={int(k[0]):k for k in d.get('marks',[])}; C=d.get('climb') or []; dr=p['dir']; u=None; N=[]
        for c in C:
            h=dr*c[0]; u=h if u is None else u+((h-u+180)%360-180); N.append(u)
        s=m.get(5); after=None; back=None
        if s:
            i=int(s[1]*10); after=d['up']-s[1]; tail=N[i:]; low=min(tail) if tail else s[2]
            # how far the nose came round again, and in what time to 60 deg from its furthest
            k=tail.index(low) if tail else 0; best=max(tail[k:]) if tail else low; back=best-low
            t60=next((j*0.1 for j,v in enumerate(tail[k:]) if v-low>=60),None)
        G[(R.get('top') or 'R2', bool(R.get('snap')))].append(dict(w=(f,d['wave']),x=d['x'],dir=dr,up=d['up'],m=m,after=after,back=back,t60=t60 if s else None,low=min(N) if N else 0,cause=d['cause'],s5=s,s6=m.get(6)))
print('stance at top, R1 | turns  turned back  past 60 deg | threw at the top  in the white  m ahead  m/s  nose | came round 60 deg (after s)  to straight in | up 1 s  2 s  3 s after the throw')
md=lambda v:(sorted(v)[len(v)//2] if v else None)
for k in sorted(G):
    g=G[k]; b=[r for r in g if 3 in r['m']]; t=[r for r in g if r['s5'] and (r['s5'][5]>0.12 or (r['s5'][3] is not None and r['s5'][3]<=3))]
    r60=[r for r in t if r['back'] and r['back']>=60]
    print(f"{k[0]:5s} {'R1' if k[1] else '--'} | {len(g):4d} {len(b):5d} {sum(r['low']<=-60 for r in g):5d} | {len(t):4d} {sum(r['s5'][5]>0.12 for r in t):4d}  {md([r['s5'][3] for r in t if r['s5'][3] is not None])}  {md([r['s5'][4] for r in t])}  {md([r['s5'][2] for r in t])} | {len(r60)} ({md([r['t60'] for r in r60])})  {sum(1 for r in t if r['s6'])} | {sum(r['after']>=1 for r in t)}  {sum(r['after']>=2 for r in t)}  {sum(r['after']>=3 for r in t)}  causes {dict((c,sum(r['cause']==c for r in t)) for c in set(r['cause'] for r in t))}")
