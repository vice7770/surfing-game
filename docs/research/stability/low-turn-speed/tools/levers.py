"""levers.py WAVES: the levers on paper, from a start matched to the ride. Env BOOK_RUNS, PAPER_TAG."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
import paper
waves=sys.argv[1].split(','); T=paper.dragOf(waves)
base={'b':dict(start=.5,pull=.5,grow=.8,late=.3),'m':dict(start=.5,pull=.75,grow=.8,late=.3)}
def flat(x):
    U=T.copy()
    for i,v in enumerate(paper.SPEED):
        for j,a in enumerate(paper.RAIL):
            if a<35: U[i,j]=max(0.10,T[i,j]*(1-x*min(1,max(0,(8.5-v)/1.5))))
    return U
def L(b):
    k=lambda **q:{**b,**q}
    return [('today',k(),0,T),('stick at 0.1 s',k(start=.1),0,T),('way in 0.4 s, not 0.8',k(grow=.4),0,T),('no wrong way first (0.3 s)',k(late=0.),0,T),('pull +0.2 g',k(pull=b['pull']+.2),0,T),('pull 1.0 g',k(pull=1.),0,T),('pull 1.4 g',k(pull=1.4),0,T),
     ('stand 15 deg off',k(),15,T),('stand 30 deg off',k(),30,T),('nose down when slow, -20 %',k(),0,flat(.2)),('nose down when slow, -30 %',k(),0,flat(.3)),
     ('0.1 s + nose down 20 %',k(start=.1),0,flat(.2)),('0.1 s + 0.2 g more',k(start=.1,pull=b['pull']+.2),0,T),('0.1 s + way in 0.4 s',k(start=.1,grow=.4),0,T),('real: 1.41 g, in 0.3 s, at 0.1 s',k(start=.1,pull=1.41,grow=.3,late=.1),0,T),('real, stick at 0.5 s',k(pull=1.41,grow=.3,late=.1),0,T)]
for w in waves:
    W=paper.Wave(w); q=W.starts; d0=float(q['ahead'][0]); v0=float(q.ground[0])/3.6; h0=float(np.degrees(np.arctan2(-q['vz'][0],-q['vx'][0]))); ref=None
    print(f'{w}: crest {W.c:.1f} m/s, {W.H:.1f} m; from the stand {d0:.1f} m out, {v0*3.6:.0f} km/h, way {h0:.0f} deg')
    for name,k,turn,tab in L(base[w[0]]):
        R={o:paper.ride(W,tab,d0,v0,h0+turn,off=o,**k) for o in range(-30,45,5)}
        ok={o:r for o,r in R.items() if r['wall'] is not None and r['near']<=1.5}; mid=[R[o]['wall'] for o in range(-10,25,5) if R[o]['wall'] is not None]; m=np.mean(mid) if mid else np.nan
        b=max(ok,key=lambda o:ok[o]['wall']) if ok else None; ref=ref or (R[b]['wall'] if b is not None else np.nan,m)
        print('  %-33s furthest %4.1f m | '%(name,R[0]['far'])+('best exit %+3d: %4.1f s, %3.0f ground %3.0f water (%+.0f)'%(b,R[b]['twall'],R[b]['wall'],R[b]['water'],R[b]['wall']-ref[0]) if b is not None else 'no exit climbs to 1.5 m')+' | exits -10..+20: %3.0f ground (%+.0f), %d of 7 climb'%(m,m-ref[1],sum(1 for o in range(-10,25,5) if R[o]['near']<=1.5)))
