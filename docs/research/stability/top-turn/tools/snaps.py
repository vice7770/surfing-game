# snaps.py TAG [each]: the Snap's arms, pair by pair against the game as it ships (hands `<low turn> <nose> <arm>`). Middle values; `height`: the highest share of the wave the board reaches after the throw while the feet carry something;
# speed over the ground at the throw, 0.3 and 0.6 s after; `round`: the nose from above back by 30 or more within 0.5 s of its highest while the feet carry 0.3 body weights or more on every step
import sys; sys.path.insert(0,sys.path[0]); from loaded import *
F=lambda v,n=2:'-' if v is None or v!=v else f'{v:.{n}f}'
def snap(r):
    st=r.c('stick'); w=np.nonzero(st>.3)[0]; j=[i for i in np.nonzero(st<-.3)[0] if len(w) and i>w[0]]
    if not j: return None
    o=j[0]; n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); n=min(n,len(r.t)); bk=r.c('bank')
    if o+3>=n or bk[o]>-20: return None
    v=np.hypot(r.c('vx'),r.c('vz')); ld=r.c('load'); fa=r.c('face'); at=lambda s:float(v[o+int(round(s*60))]) if o+int(round(s*60))<n else None; e=min(n,o+120)
    ok=[i for i in range(o,e) if ld[i]>.05 and np.isfinite(fa[i])]; k=o+int(np.argmax(r.round[o:min(n,o+90)])); m=k
    while m+1<min(n,k+31) and ld[m+1]>=.3: m+=1
    return dict(nose=float(r.round[o]),lean=float(bk[o]),height=max((float(fa[i]) for i in ok),default=None),start=float(fa[o]),v0=at(0),v3=at(.3),v6=at(.6),hi=float(r.round[k]),seen=float(np.nanmax(r.seen[o:e])),top=float(r.t[k]-r.t[o]),up=next((float(r.t[i]-r.t[o]) for i in range(o,n) if bk[i]>=0),None),
        back=float(r.round[k]-r.round[k:m+1].min()),alive=float((r.fell or 99)-r.t[o]))
if __name__=='__main__':
    S=defaultdict(dict)
    for r in runs(sys.argv[1],None):
        low,n,arm=r.name.split(' '); S[r.sea,r.wave,low,n][arm]=(r,snap(r))
    ARMS=['today','roll','legs','legs+press','rhythm-crouch','rhythm-compress']; K=[k for k,v in S.items() if v.get('today',(0,None))[1]]
    for title,sel in [('ALL',K)]+[(f'nose {n}',[k for k in K if k[3]==n]) for n in('-25','-15')]+[(f'sea {s}',[k for k in K if k[0]==s]) for s in('b1','b2','m1','m2')]+[('the film\'s hand (L.5 -15)',[k for k in K if k[2:]==('L.5','-15')])]:
        if not sel: continue
        print(f'{title}: {len(sel)} throws on {len({k[:2] for k in sel})} waves')
        for a in ARMS:
            L=[(S[k]['today'][1],S[k][a][1]) for k in sel if a in S[k] and S[k][a][1]]; D=[d for _,d in L]; q=lambda x,n=2:F(mid([d[x] for d in D if d[x] is not None]),n)
            hd=[d['height']-t['height'] for t,d in L if d['height'] is not None and t['height'] is not None]
            print(f"   {a:16s} height {q('height')} (against today {F(mid(hd))}, higher by 0.05 in {sum(x>.05 for x in hd)}, lower in {sum(x<-.05 for x in hd)}) | m/s {q('v0',1)} {q('v3',1)} {q('v6',1)} | nose {q('hi',0)} above, {q('seen',0)} seen, after {q('top')} | upright {sum(d['up'] is not None for d in D)}, {q('up')} | round {sum(d['back']>=30 for d in D)} | down 2 s {sum(d['alive']<2 for d in D)}, 5 s {sum(d['alive']<5 for d in D)}, middle {q('alive')}")
    if 'each' in sys.argv:
        for k in K:
            print(k,' | '.join(f"{a} {F(S[k][a][1]['height'])} {F(S[k][a][1]['v6'],1)} {S[k][a][1]['back']:.0f} {S[k][a][1]['alive']:.2f}" for a in ARMS if a in S[k] and S[k][a][1]))
