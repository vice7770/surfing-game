"""tall.py <hands> <files...>: what the falls are, today's (`sq`) and `rise` (`risesq`), by sea. The report's own line for white water: the froth brake at -0.10 body weights or more on a standing frame before the fall.
Else first turn: the surfer's lean was not once back under 12 degrees after the stick went back before the fall. Else slow board: under 6 m/s through the water 0.2 s before the fall. Else the rest."""
import json,re,sys
from collections import defaultdict,Counter
H=sys.argv[1].split(','); R=defaultdict(dict); E={}
for f in sys.argv[2:]:
    s=re.search(r's(\d+)\.',f)[1]
    for l in open(f):
        if not l.startswith(('{"kind":"f"','{"kind":"summary"')): continue
        i=l.index('"script":"')+10; c=l[i:l.index('"',i)]; a=c.split(':')
        if f'{a[0]}:{a[2]}' not in H or a[3] not in ('sq','risesq'): continue
        d=json.loads(l); k=(s,d['wave'],a[1],f'{a[0]}:{a[2]}',a[3])
        if d['kind']=='summary': E[k]=(d['fellAfterStand'],d['cause'])
        elif d['at']: R[k][round(d['tS']*60)]=d
def kind(k):
    t=E[k][0]
    if t is None or t>8: return 'lasts',''
    F=R[k]; n=max(F); fr=[q/60 for q in sorted(F) if (F[q].get('fr') or 0)<=-.10]
    end=72 if 'e2' in k[3] else 120
    back=next((q for q in sorted(F) if q>=end and abs(F[q]['b'])<12),None); v=F[max(q for q in F if q<=n-12)]['vW'] if n>12 else F[n]['vW']
    w='white water' if fr else 'first turn' if back is None else 'slow board' if v<6 else 'the rest'
    return w,f"{t:.2f} s, {v:.1f} m/s"+(f", froth from {fr[0]:.2f} s" if fr else '')
for h in H:
    T=defaultdict(Counter)
    for k in sorted(E,key=lambda k:(int(k[0]),k[1],k[2])):
        if k[3]!=h or k[4]!='sq' or not R[k]: continue
        m=k[:4]+('risesq',); (a,x),(b,y)=kind(k),kind(m)
        for t in (5,8):
            for q,z,g in ((k,a,'today'),(m,b,'rise')): T[k[0],t,g][z if E[q][0] is not None and E[q][0]<=t else 'up']+=1
        if a!=b or ((E[k][0] or 9)<=5)!=((E[m][0] or 9)<=5): print(f'  {h} sea {k[0]} wave {k[1]} {k[2]}: {a} ({x}) -> {b} ({y})')
    for t in (5,8):
        for s in sorted({k[0] for k in T},key=int):
            print(f'{h} by {t} s, sea {s}: today {dict(T[s,t,"today"])} | rise {dict(T[s,t,"rise"])}')
