# round.py TAG WORD[,WORD] [each]: does the board come ROUND at the top? From above, 0 along the crest's line, + up the wave: after the stick is thrown over out of a lean of 20 or more, the nose rises to its highest (within 1.5 s; UP or more, 10 as it stands)
# and from there comes to 20 below, and to 45 below, before the fall and on loaded feet (from the highest nose on they carry 0.35 body weights or more on average). `after`: how long the surfer stays up from the moment of 20 below (45 below).
# `begins`: the older count, the nose back by 30 or more within 0.5 s of its highest: it is also met by a nose that drops while the surfer goes down.
import sys; sys.path.insert(0,sys.path[0]); from loaded import *
UP=10
F=lambda v,n=2:'-' if v is None or v!=v else f'{v:.{n}f}'
def comes(r,up=UP,lean=-20):
    d=turn(r)
    if not d or d['lean']>=lean or d['alive']<=0: return None
    o=int(np.argmin(abs(r.t-d['over']))); n=len(r.t) if r.fell is None else min(len(r.t),int(np.searchsorted(r.t,r.fell-1e-3))); rd=r.round; ld=r.c('load')
    if o+3>=n: return None
    k=o+int(np.argmax(rd[o:min(n,o+90)])); d.update(hi=float(rd[k]),seen=float(r.seen[k]),topt=float(r.t[k]-r.t[o]),c20=None,c45=None,free20=None,begins=(d.get('half') or 0)>=30)
    if rd[k]<up: return d
    for name,v in(('c20',-20),('c45',-45)):
        i=next((i for i in range(k,n) if rd[i]<=v),None)
        if i is None: continue
        d['free'+name[1:]]=float(r.t[i]-r.t[k])
        if ld[k:i+1].mean()>=.35: d[name]=float(r.t[i]-r.t[k]); d['stay'+name[1:]]=float((r.fell if r.fell is not None else r.t[-1])-r.t[i]); d['seen'+name[1:]]=float(r.seen[i]); d['ends']=r.fell is None
    j=o+48; d['v8']=float(r.c('through')[j]) if j<n else None
    return d
def tell(name,arm,D,total):
    C=[d for d in D if d['c20'] is not None]; E=[d for d in D if d['c45'] is not None]; q=lambda X,k,n=2:F(mid([d[k] for d in X if d.get(k) is not None]),n)
    print(f"{name:20s} {arm:7s} thrown {len(D):3d} of {total:3d} | nose {UP} up {sum(d['hi']>=UP for d in D):3d} | to 20 below {len(C):2d} ({sum(d['free20'] is not None for d in D)} without the load) in {q(C,'c20')} s, up after it {q(C,'stay20')} | to 45 below {len(E):2d} in {q(E,'c45')} s, after {q(E,'stay45')}, seen there {q(E,'seen45',0)} | highest {q(C,'hi',0)}/{q(C,'seen',0)}, speed {q(C,'v0',1)} -> {q(C,'v8',1)} | begins {sum(d['begins'] for d in D):2d}")
if __name__=='__main__':
    W=[int(x) for x in sys.argv[2].split(',')] if sys.argv[2]!='all' else []; G=defaultdict(lambda:defaultdict(list)); N=defaultdict(int)
    for r in runs(sys.argv[1],None):
        g=' '.join(r.name.split(' ')[i] for i in W); N[g,r.arm]+=1; d=comes(r)
        if d: d['wave']=(r.sea,r.wave); d['name']=r.name; G[g][r.arm].append(d)
    for g,A in G.items():
        for arm,D in A.items():
            tell(g,arm,D,N[g,arm])
            if 'each' in sys.argv:
                for d in D:
                    if d['c20'] is not None: print('     ',*d['wave'],d['name'],f"nose {d['nose']:.0f} hi {d['hi']:.0f} 20 {F(d['c20'])} 45 {F(d['c45'])} stays {d['stay20']:.2f}")
