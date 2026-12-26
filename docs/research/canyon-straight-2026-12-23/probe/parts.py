# parts.py <run> ...: wave by wave, smallest first: its height where the surfer waits (225 to 195 m out, before its white), and how far and how fast its white ran, split into the beach part (from the start to the reef, x 144 to 55) and the reef (x 55 to -45, and the 15 m past it). A screen's x is the design's: the game's with its sign changed.
import sys
from rides import waves,run,M
if __name__=='__main__':
    for p in sys.argv[1:]:
        cfg,W,_=waves(p); xs=cfg['xs']; R=[]
        for w in W:
            wait=[c[1] for _,L in w for i,c in L.items() if -225<=c[0]<=-195 and c[5]<0.05]
            if len(wait)<20: continue   # it was already past the start when the recording began
            d,q=run(w,xs,1); out=-M([c[0] for c in w[-1][1].values()])
            if q: a,b=q[0][1],q[-1][1]; cut=lambda lo,hi: max(0,min(b,hi)-max(a,lo)); R.append((M(wait),d,d/max(.5,q[-1][0]-q[0][0]),cut(-200,-55),cut(-55,45),cut(45,200),-q[-1][3],-a,out))
            else: R.append((M(wait),0,0,0,0,0,0,0,out))
        print(f"\n== {p}: {cfg['swell']} seed {cfg['seed']}, {len(R)} waves seen from the start on\n   height, m | ran, m | m/s | beach part | reef | past the reef | stopped, m out | from game x | last seen, m out")
        for r in sorted(R): print(f"   {r[0]:4.2f} | {r[1]:3.0f} | {r[2]:3.1f} | {r[3]:3.0f} | {r[4]:3.0f} | {r[5]:2.0f} | {r[6]:3.0f} | {r[7]:3.0f} | {r[8]:3.0f}")
