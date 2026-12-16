"""python3 -I tools/whatsleft.py "<label>=<root>/<arm>[+<root>/<arm>…]:<groups>:<seas>" …: where the rides end, on the waves that carry a surfer (goodwaves: the 12 slow catches left out): before 2 s; at speed (5 m/s or more through the water half a second before the end); on a slow board; off the top; up."""
import sys,statistics as st,collections
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
SLOW={(1,8),(1,13),(2,11),(3,12),(5,4),(5,5),(5,6),(6,4),(6,9),(6,10),(7,4),(9,3)}
def v_at(q,t,back):
    i=max(0,min(int(t*60)-back,len(q['v'])-1)); w=[x for x in q['v'][max(0,i-6):i+7] if x is not None]
    return st.median(w) if w else None
for a in av[1:]:
    nm,rest=a.split('='); paths,gs,seas=rest.rsplit(':',2); D={}
    for p in paths.split('+'):
        root,arm=p.split('/')
        for s in (int(x) for x in seas.split('+')):
            try: D.update(load(root,arm,tuple(gs.split('+')),[s]))
            except FileNotFoundError: pass
    n=collections.Counter(); V=[]; L=[]
    for k,(t,c,q) in D.items():
        if (k[1],k[2]) in SLOW: n['slow catch']+=1; continue
        n['rides']+=1; L.append(8 if t is None else t)
        if t is None: n['up']+=1; continue
        if t<1: n['in the first second']+=1; continue
        if t<2: n['1 to 2 s']+=1; continue
        v=v_at(q,t,30)
        if v is None: n['?']+=1; continue
        V.append(v)
        n['at 8 m/s or more' if v>=8 else 'at 6 to 8' if v>=6 else 'at 5 to 6' if v>=5 else 'at 4 to 5' if v>=4 else 'under 4 m/s']+=1
    if not L: print(nm,"no rides"); continue
    T=n["rides"]; show=('in the first second','1 to 2 s','at 8 m/s or more','at 6 to 8','at 5 to 6','at 4 to 5','under 4 m/s','up')
    print(f"{nm:34} {T:3} rides on waves that carry (slow catches {n['slow catch']}) mean {st.mean(L):.2f} s | "+' | '.join(f'{s} {n[s]} ({100*n[s]/T:.0f} %)' for s in show))
