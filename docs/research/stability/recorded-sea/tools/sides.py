"""sides.py "<label>=<root>/<arm>:<seas+…>" …: left against right, script by script on the same waves: mean seconds standing, balance falls, run-aways at 5 m/s or more, who lasts longer."""
import sys,statistics as st,collections
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
PAIR=[('T1','left','right'),('T1','rev','revR'),('T2','left','right')]
def away(t,q):
    n=min(len(q['b']),int((t or 8)*60)); b=[abs(x or 0) for x in q['b'][:n]]
    if t is None or n<31 or max(b[-30:])<50: return False
    j=n-1
    while j>0 and b[j]>=35: j-=1
    return q['v'][j]>=5
for a in av[1:]:
    nm,rest=a.split('='); p,seas=rest.rsplit(':',1); root,arm=p.split('/'); print(nm)
    D={}
    for s in (int(x) for x in seas.split('+')):
        try: D.update(load(root,arm,('T1','T2'),[s]))
        except FileNotFoundError: pass
    for g,l,r in PAIR:
        L={k[1:3]:v for k,v in D.items() if str(k[0])==g and k[3].split(':')[-1]==l}; RR={k[1:3]:v for k,v in D.items() if k[0]==g and k[3].split(':')[-1]==r}
        ks=sorted(set(L)&set(RR))
        if not ks: continue
        tl=[L[k][0] or 8 for k in ks]; tr=[RR[k][0] or 8 for k in ks]
        print(f"   {g} {l:5}/{r:5} {len(ks):3} waves | mean {st.mean(tl):.2f} / {st.mean(tr):.2f} s | run away {sum(away(L[k][0],L[k][2]) for k in ks)} / {sum(away(RR[k][0],RR[k][2]) for k in ks)} | lasts longer by 0.3 s: {sum(x-y>.3 for x,y in zip(tl,tr))} / {sum(y-x>.3 for x,y in zip(tl,tr))}")
