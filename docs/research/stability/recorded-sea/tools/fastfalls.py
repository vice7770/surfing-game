"""fastfalls.py <root[+root]>/<arm> <seas>: the steering surfer's falls after 2 s at 6 m/s or more half a second before the end, on the waves that carry: which they are."""
import sys,statistics as st
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
SLOW={(1,8),(1,13),(2,11),(3,12),(5,4),(5,5),(5,6),(6,4),(6,9),(6,10),(7,4),(9,3)}
def v_at(q,t,back):
    i=max(0,min(int(t*60)-back,len(q['v'])-1)); w=[x for x in q['v'][max(0,i-6):i+7] if x is not None]
    return st.median(w) if w else None
roots,arm=av[1].split('/')
for s in (int(x) for x in av[2].split('+')):
    for root in roots.split('+'):
        try: D=load(root,arm,('U',),[s])
        except FileNotFoundError: continue
        for k,(t,c,q) in sorted(D.items(),key=str):
            if (k[1],k[2]) in SLOW or t is None or t<1: continue
            v=v_at(q,t,30)
            if v is not None and v>=6: print(k[1:],'%.2f s'%t,c,'%.1f m/s'%v)
