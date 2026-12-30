# joint.py TAG [word,word] [each]: two games side by side on the same hands, waves and seas: `today` and `new`. Every hand counts: falls before the throw and noses that never came so far stand beside the throws.
# round: round.py's count (10 up or more, then 20 / 45 below the crest's line on loaded feet). `odd`: numbers no body or water can have, over the whole ride up to the fall.
import sys; sys.path.insert(0,sys.path[0]); from round import *
def look(r):
    st=r.c('stick'); n=len(r.t) if r.fell is None else min(len(r.t),int(np.searchsorted(r.t,r.fell-1e-3))); w=np.nonzero(st[:n]>.3)[0]; j=[i for i in np.nonzero(st[:n]<-.3)[0] if len(w) and i>w[0]]
    v=np.hypot(r.c('vx'),r.c('vz')); ld=r.c('load'); fa=r.c('face'); bk=r.c('bank'); d=dict(fell=r.fell,thrown=False,odd=[])
    core=np.stack([r.c(k) for k in('x','y','z','vx','vy','vz','bank','load')])[:,:n]
    if not np.isfinite(core).all(): d['odd'].append('NaN')
    if n and v[:n].max()>20: d['odd'].append(f'speed {v[:n].max():.0f}')
    if n and np.nanmax(ld[:n])>6: d['odd'].append(f'load {np.nanmax(ld[:n]):.1f} at {r.t[int(np.nanargmax(ld[:n]))]:.2f}')
    if n and abs(bk[:n]).max()>85: d['odd'].append(f'lean {abs(bk[:n]).max():.0f}')
    if n>2:
        a=np.abs(np.diff(bk[:n]))*60; q=np.hypot(np.diff(r.c('x')[:n]),np.diff(r.c('z')[:n]))*60
        if a.max()>720: d['odd'].append(f'lean rate {a.max():.0f} at {r.t[int(a.argmax())]:.2f}')
        if q.max()>v[:n].max()+4: d['odd'].append(f'jump {q.max():.0f} m/s')
    if r.fell is not None and r.fell<.5: d['odd'].append(f'fell {r.fell:.2f}')
    if not len(j): d['why']='fell before' if r.fell is not None else 'never so far'; return d
    o=j[0]; e=min(n,o+120); at=lambda s:float(v[o+int(round(s*60))]) if o+int(round(s*60))<n else None; ok=[i for i in range(o,e) if ld[i]>.05 and np.isfinite(fa[i])]
    c=comes(r,10,99) or {}
    d.update(thrown=True,over=float(r.t[o]),nose=float(r.round[o]),lean=float(bk[o]),alive=float((r.fell if r.fell is not None else 99)-r.t[o]),up=next((float(r.t[i]-r.t[o]) for i in range(o,n) if bk[i]>=0),None),v0=at(0),v6=at(.6),height=max((float(fa[i]) for i in ok),default=None),
        seen=float(np.nanmax(r.seen[o:e])) if e>o and np.isfinite(r.seen[o:e]).any() else None,above=float(r.round[o:min(n,o+90)].max()) if n>o else None,c20=c.get('c20'),c45=c.get('c45'),stay=c.get('stay20'),fast=c.get('c45') is not None and c['c45']<=.6)
    return d
if __name__=='__main__':
    W=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2][0].isdigit() else []
    S=defaultdict(dict)
    for r in runs(sys.argv[1],None): S[r.sea,r.wave,r.name][r.arm]=(look(r),r)
    S={k:v for k,v in S.items() if len(v)==2}; same=lambda a,b:a.a.shape==b.a.shape and np.array_equal(a.a,b.a,equal_nan=True) and a.fell==b.fell
    print(f"{len(S)} pairs on {len({k[:2] for k in S})} waves: {' '.join(sorted({f'{k[0]}:{k[1]}' for k in S}))}; the same to the last digit {sum(same(v['today'][1],v['new'][1]) for v in S.values())}")
    G=defaultdict(list)
    for k,v in S.items():
        G['ALL'].append(v)
        if W: G[' '.join(k[2].split(' ')[i] for i in W)].append(v)
    for g,L in G.items():
        print(f'{g}: {len(L)} pairs')
        for a in('today','new'):
            A=[v[a][0] for v in L]; D=[d for d in A if d['thrown']]; q=lambda k,n=2:F(mid([d[k] for d in D if d.get(k) is not None]),n); f=[d['fell'] if d['fell'] is not None else 99 for d in A]
            print(f"   {a:5s} fell before the throw {sum(d.get('why')=='fell before' for d in A):2d}, never so far {sum(d.get('why')=='never so far' for d in A):2d}, thrown {len(D):3d} at {q('over')} s, nose {q('nose',0)}, lean {q('lean',0)} | down 2 s {sum(d['alive']<2 for d in D):3d}, 5 s {sum(d['alive']<5 for d in D):3d}; 5 s after the stand {sum(x<5 for x in f):3d} | upright {sum(d['up'] is not None for d in D)} {q('up')} | round to 20 {sum(d['c20'] is not None for d in D):2d}, 45 {sum(d['c45'] is not None for d in D):2d} (in 0.6 s {sum(d['fast'] for d in D)}), up after 20 {q('stay')} | highest {q('above',0)} above {q('seen',0)} seen, face {q('height')} | m/s {q('v0',1)} -> {q('v6',1)}")
        B=[(v['today'][0],v['new'][0]) for v in L if v['today'][0]['thrown'] and v['new'][0]['thrown']]; x=[(t,n) for t,n in B]
        m=lambda k,n=2:F(mid([b[k]-t[k] for t,b in x if t.get(k) is not None and b.get(k) is not None]),n)
        print(f"      both thrown {len(B)}: down 2 s {sum(t['alive']<2 for t,_ in x)} -> {sum(n['alive']<2 for _,n in x)}, 5 s {sum(t['alive']<5 for t,_ in x)} -> {sum(n['alive']<5 for _,n in x)}; falls sooner by 0.25 {sum(n['alive']<=t['alive']-.25 for t,n in x)}, later {sum(n['alive']>=t['alive']+.25 for t,n in x)}; middle of the differences: seen {m('seen',0)}, face {m('height')}, m/s at the throw {m('v0',1)}, 0.6 s after {m('v6',1)}")
    print('by the nose at the throw, each game by itself (not pairs)')
    for lo,hi in((-110,-40),(-40,-25),(-25,-10),(-10,5),(5,90)):
        for a in('today','new'):
            D=[v[a][0] for v in S.values() if v[a][0]['thrown'] and lo<=v[a][0]['nose']<hi]; q=lambda k,n=2:F(mid([d[k] for d in D if d.get(k) is not None]),n)
            print(f"   {lo:4d}..{hi:3d} {a:5s} {len(D):3d} throws, {q('v0',1)} m/s | down 2 s {sum(d['alive']<2 for d in D):3d}, middle {q('alive')} s | upright {sum(d['up'] is not None for d in D):3d} {q('up')} | round to 20 {sum(d['c20'] is not None for d in D):2d}, 45 {sum(d['c45'] is not None for d in D):2d}")
    for k,v in S.items():
        for a in('today','new'):
            if v[a][0]['odd']: print('  odd',a,*k,v[a][0]['odd'],'fell',v[a][0]['fell'])
    if 'each' in sys.argv:
        for k,v in sorted(S.items()): print(k,' || '.join(f"{a}: "+(f"over {d['over']:.2f} nose {d['nose']:.0f} up {F(d['up'])} 20 {F(d['c20'])} 45 {F(d['c45'])} hi {F(d['above'],0)}/{F(d['seen'],0)} face {F(d['height'])} v {F(d['v0'],1)}>{F(d['v6'],1)} down {d['alive']:.2f}" if d['thrown'] else f"{d['why']} {F(d['fell'])}") for a in('today','new') for d in [v[a][0]]))
