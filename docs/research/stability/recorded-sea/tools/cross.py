"""cross.py <root> <arms> <seas>: the rides with the stick thrown across: what the board and the body do from the throw on, rides that run away against those that don't."""
import sys,statistics as st
sys.dont_write_bytecode=True
src=open(__file__.rsplit('/',1)[0]+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
root,arms,seas=av[1],av[2].split(','),[int(x) for x in av[3].split('+')]
med=lambda x: st.median(x) if x else float('nan')
for arm in arms:
    D=load(root,arm,('T1',),seas)
    ks=[k for k in D if k[3].split(':')[-1] in('rev','revR')]
    if not ks: print(arm,'none'); continue
    q=D[ks[0]][2]
    if arm==arms[0]: print('fields:',{a:(type(b).__name__,len(b) if hasattr(b,'__len__') else b) for a,b in q.items()})
    T={'runs away':[], 'does not':[]}
    for k in ks:
        t,c,q=D[k]; sg=1 if k[3].split(':')[-1]=='rev' else -1
        b=[x*sg if x is not None else 0 for x in q['b']]; n=min(len(b),int((t or 8)*60))
        if n<130: continue
        last=b[:n]; m=max(abs(x) for x in last[-30:]); j=len(last)-1
        while j>0 and abs(last[j])>=35: j-=1
        away=m>=50 and q['v'][j]>=5
        z=next((i for i in range(120,n) if b[i]<0),None)      # the body passes upright
        if z is None: continue
        r=[x*sg for x in q['r']] if 'r' in q else None
        rate=lambda a,i: (a[min(i+3,len(a)-1)]-a[max(i-3,0)])/0.1
        T['runs away' if away else 'does not'].append(dict(k=k,t=t,v2=q['v'][120],l2=b[120],zt=z/60,vz=q['v'][z],dl=rate(b,z),rz=r[z] if r else 0,dr=rate(r,z) if r else 0,least=min(b[z:min(n,z+60)])))
    for nm,L in T.items():
        print(f"{root}/{arm} {nm}: {len(L)} rides | at the throw lean {med([x['l2'] for x in L]):.0f} speed {med([x['v2'] for x in L]):.1f} | upright {med([x['zt'] for x in L]):.2f} s at {med([x['vz'] for x in L]):.1f} m/s, lean's rate {med([x['dl'] for x in L]):.0f}, roll {med([x['rz'] for x in L]):.1f}, its rate {med([x['dr'] for x in L]):.0f} | the furthest lean in the next second {med([x['least'] for x in L]):.0f}")
