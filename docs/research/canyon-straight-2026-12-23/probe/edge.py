# edge.py <run> ...: does the white meet the reef? Wave by wave: how far its crest is past the reef's edge where its white ends (the crest 3 m ahead of that end), at x 45, 20, 0, -30; the crest's height there; the pace in and along. x is the game's (a screen's, sign changed). A wave counts if it is high enough where it reaches the reef (0.9 m, Big 1.4) and passes if it is 0 to 10 m past at each of the four.
import sys,math
from rides import waves,segs,M
T=math.tan(math.radians(42)); PLACES=(45,20,0,-30)
def ends(w,xs):
    """Time by time the leading end of this wave's own white: from the first white on, the end that moves on, never back more than 6 m nor on more than 14 m/s."""
    out=[]
    for t,L in w:
        S=segs(L,xs,near=-25)
        if not S: continue
        if not out: c=[s[1] for s in S if s[0]<-110]
        else: x,u=out[-1][1],out[-1][0]; c=[s[1] for s in S if -6<=s[1]-x<=max(8,14*(t-u))]
        if not c: continue
        e=min(c,key=lambda v:abs(v-(out[-1][1]+5.5*(t-out[-1][0])))) if out else min(c); k=min(L,key=lambda i:abs(xs[i]-(e+3))); out.append((t,e,L[k][0],L[k][1]))
    return out
if __name__=='__main__':
    for p in sys.argv[1:]:
        cfg,W,_=waves(p); xs=cfg['xs']; least=1.4 if cfg['swell']=='big' else 0.9; n=ok=0
        print(f"\n== {p}: {cfg['swell']} seed {cfg['seed']}, the white by {cfg.get('run','clock')}, over {cfg.get('over')}\n   first white s | height on the reef | past the edge at x 45 / 20 / 0 / -30 | in, along m/s | passes")
        for w in W:
            q=[e for e in ends(w,xs) if -58<=e[1]<=48]
            if len(q)<3: continue
            past={}
            for X in PLACES:
                near=[(e[2]+150-(e[1]+55)*T) for e in q if abs(e[1]+X)<=6]
                if near: past[X]=M(near)
            H=M([e[3] for e in q]); dt=q[-1][0]-q[0][0] or 1; whole=len(past)==4; good=whole and all(-0.5<=v<=10.5 for v in past.values()); counts=H>=least and whole; n+=counts; ok+=counts and good
            print(f"   {ends(w,xs)[0][0]:5.1f} | {H:4.2f} | "+' / '.join(f"{past[X]:+.0f}" if X in past else '-' for X in PLACES)+f" | {(q[-1][2]-q[0][2])/dt:.1f}, {(q[-1][1]-q[0][1])/dt:.1f} | {'yes' if good else 'no' if whole else 'not seen whole'}{'' if H>=least else ' (too low to count)'}")
        print(f"   {ok} of {n} waves that count pass")
