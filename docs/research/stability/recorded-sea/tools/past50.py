"""past50.py: rides whose lean passes 50 degrees before they end, by what the stick did, and the speed when the lean passes 35 for the last time. A 'run-away' here is one that starts at 5 m/s or more; under that the board has stopped.
usage: python3 -I tools/past50.py "<label>=<runs folder>/<root>/<arm>:<seas+…>" …"""
import sys,statistics as st,collections
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
D4=(('thrown across',(('T1','rev'),('T1','revR'))),('1 s turns',(('T1','left'),('T1','right'))),('2 s turns',(('T2','left'),('T2','right'))),('climbs',(('C','climb'),('C','climb1'))))
def rows(path,sea):
    global R
    base,root,arm=path.rsplit('/',2); old=R; R=base+'/'
    try: return load(root,arm,('T1','T2','C'),sea)
    finally: R=old
def away(q,t):
    """(largest lean in the last half second, speed when it last passed 35, time of that)"""
    i=min(int(t*60),len(q['b'])); b=[x if x is not None else 0 for x in q['b'][:i]]
    if not b: return 0,None,None
    m=max(abs(x) for x in b[-30:]); j=len(b)-1
    while j>0 and abs(b[j])>=35: j-=1
    return m,q['v'][j],j/60
if __name__=='__main__':
    for a in av[1:]:
        nm,rest=a.split('='); path,seas=rest.rsplit(':',1); D=rows(path,[int(x) for x in seas.split('+')]); out=[]
        for lab,w in D4:
            ks=[k for k in D if (k[0],k[3].split(':')[-1]) in w]; fast=[]; slow=0; e=0; up=0
            for k in ks:
                t,c,q=D[k]
                if t is None: up+=1; continue
                if t<2: e+=1; continue
                m,v,_=away(q,t)
                if m>=50 and v is not None:
                    if v>=5: fast.append(v)
                    else: slow+=1
            mean=st.mean(8 if D[k][0] is None else D[k][0] for k in ks) if ks else 0
            out.append(f"{lab}: {len(ks)} rides, mean {mean:.2f} s, up {up}, early {e}, run away at 5 m/s or more {len(fast)} (middle {st.median(fast):.1f})" if fast else f"{lab}: {len(ks)} rides, mean {mean:.2f} s, up {up}, early {e}, run away at 5 m/s or more 0")
        print(f'== {nm}'); [print('   ',o) for o in out]
