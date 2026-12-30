# foldpair.py TAG folded half long: the same hands (plansk5.py) with the legs folded, half folded and left long after the throw, in pairs, and where the wall comes: is it the fold that stands the board up?
import sys,os; sys.path.insert(0,'.')
A=sys.argv[1:]; from joint import *
src=open('kicks.py').read(); exec(src[src.index('def load(tag)'):src.index("if a[1]=='arms'")])
tag,arms=A[0],A[1:]
H=defaultdict(dict)
for r in runs(tag,None):
    if r.name.startswith('trunk'): continue
    w=r.name.split(' ')
    if w[-1] not in arms: continue
    d=look(r)
    if not d['thrown']: continue
    x,y,z,q=(r.c(k) for k in('qx','qy','qz','qw')); nose=np.stack([2*(x*z+q*y),2*(y*z-q*x),1-2*(x*x+y*y)],1); hor=np.maximum(np.hypot(nose[:,0],nose[:,2]),1e-6)
    pit=np.degrees(np.arctan2(nose[:,1],hor)); rate=(pit[6:]-pit[:-6])/.1; o=int(np.searchsorted(r.t,d['over']-1e-3)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))
    e=min(n,o+48); f=wall(r)
    if e-o<18: H[r.sea,r.wave,r.arm,' '.join(w[:-1])][w[-1]]=None; continue
    H[r.sea,r.wave,r.arm,' '.join(w[:-1])][w[-1]]=dict(rate=float(rate[o:max(o+1,e-6)].max()),load=float(r.c('load')[o:e].max()),nose=float(pit[o:e].max()),v0=float(r.vg[o]*3.6),v5=float(r.vg[min(n-1,o+30)]*3.6) if o+30<n else None,ext=float(r.c('ext')[o:e].min()),arr=(f['arrives']-float(r.t[o])) if f else None,flow=f.get('flow'),c20=d['c20'],c45=d['c45'],alive=d['alive'],fell=r.fell)
for g,t in (('all',lambda p:True),('wall 0.3 s before to 0.6 s after the throw, in the folded ride',lambda p:p[arms[0]]['arr'] is not None and -.3<=p[arms[0]]['arr']<.6)):
    for wv in sorted({k[:2] for k in H})+[None]:
        K=[k for k,p in H.items() if (wv is None or k[:2]==wv) and all(p.get(x) for x in arms) and t(p)]
        if not K: continue
        print(g,wv or 'both',len(K),'hands')
        for x in arms:
            m=lambda f: mid([H[k][x][f] for k in K if H[k][x][f] is not None])
            n=lambda f: F(m(f),2) if any(H[k][x][f] is not None for k in K) else '-'
            print(f"   {x:8s} nose turns up at most {n('rate')} deg/s, nose highest over level {n('nose')}, load at most {n('load')}, legs shortest {n('ext')}, km/h {n('v0')} > {n('v5')} after 0.5 s, flow {n('flow')} | round 20/45 {sum(H[k][x]['c20'] is not None for k in K)}/{sum(H[k][x]['c45'] is not None for k in K)}, down 1 s {sum(H[k][x]['alive']<1 for k in K)}")
print('--- hand by hand, second arm minus first: middle, and how many are lower')
for x,y in ((arms[2],arms[0]),(arms[1],arms[0])):
    for name,t in (('all',lambda a:True),('wall',lambda a:a['arr'] is not None and -.3<=a['arr']<.6)):
        o=[]
        for f in ('rate','nose','load','v5','flow'):
            D=[p[x][f]-p[y][f] for k,p in H.items() if p.get(x) and p.get(y) and t(p[y]) and p[x][f] is not None and p[y][f] is not None]
            o.append(f"{f} {F(mid(D),2) if D else '-'} ({sum(d<0 for d in D)} of {len(D)} lower)")
        print(f'{x} - {y}, {name}:',' | '.join(o))
print('--- the wall hands one by one'); 
for k,p in sorted(H.items()):
    a=p.get(arms[0])
    if not a or a['arr'] is None or not -.3<=a['arr']<.6: continue
    print(k[0],k[1],k[3],f"wall at {a['arr']:.2f}",' | '.join(f"{x} rate {F(p[x]['rate'],0)} v5 {F(p[x]['v5'],1)} alive {F(p[x]['alive'],2)}" if p.get(x) else f'{x} -' for x in arms))
