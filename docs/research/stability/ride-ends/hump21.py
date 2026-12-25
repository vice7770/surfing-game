"""hump21.py: the moment of no return from the push alone. At each moment: the most the water's slope under the board could give (straight down its steepest way, g sin) less what the water takes from an upright board at that speed (push21.py's table, both sizes together). A ride is over by this reading from the last moment on at which that was above nothing."""
from class21 import *
G=9.81
def table():
    """what the water takes from an upright board, m/s each second, by size and whole m/s through the water: push21.py's choice of rows (lean under 10, no white, from 0.6 s after the stand to 0.5 s before the end; the slope's push along the way less what the speed gained over 0.2 s)"""
    d=collections.defaultdict(list)
    for f in('next11.pickle','later.pickle','out18.pickle'):
        cc,R,W=load(f)
        for k,g in R.items():
            P=g['p']; T_=life(g['end']) or 99
            for i in P:
                if i%4 or i/20<.6 or i+4 not in P or i/20+.2>T_-.5: continue
                q=[P[j] for j in range(i,i+5) if j in P]
                if len(q)<5 or max((p[19] or 0) for p in q)>.02 or max(abs(p[7]) for p in q)>10 or any(p[15] is None for p in q): continue
                d[k[0],round(st.mean(p[2] for p in q))].append(st.mean(G*sin(radians(under(p))) for p in q)-(P[i+4][2]-P[i][2])/(P[i+4][0]-P[i][0]))
    return {k:med(v) for k,v in d.items() if len(v)>=25},{k:len(v) for k,v in d.items()}
T,n=table()
for z in 'BM': print(z,'taken, m/s each second, at',', '.join(f'{k[1]} m/s {v:.2f} ({n[k]})' for k,v in sorted(T.items()) if k[0]==z))
def taken(u,z):
    ks=sorted(k[1] for k in T if k[0]==z); u=min(max(u,ks[0]),ks[-1]); a=max(k for k in ks if k<=u); b=min([k for k in ks if k>a] or [a]); return T[z,a]+((T[z,b]-T[z,a])*(u-a)/(b-a) if b>a else 0)
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle')
def last(r,upto=None):
    P=R[r['key']]['p']; t=None
    for i in sorted(P):
        p=P[i]
        if p[0]<.2 or p[15] is None or (upto and p[0]>upto): continue
        if G*sin(radians(steep(p)))-taken(p[2],r['size'])>=0: t=p[0]
    return t
def umax(r):
    P=R[r['key']]['p']; return max(P[i][2] for i in P if P[i][0]<=r['tl'])
D=[r for r in X if r['T'] is not None]
for name,q in(('slow, never got going',[r for r in D if r['cls']=='slow' and umax(r)<6]),('slow, had the speed',[r for r in D if r['cls']=='slow' and umax(r)>=6]),('white',[r for r in D if r['cls']=='white'])):
    a=[(r['T']-(last(r) or .2),r['T']-(r['t2'] or .2)) for r in q]
    print(f"{name}: {len(q)} | over by the push from {med([x[0] for x in a]):.2f} s before the end (a tenth under {quant([x[0] for x in a],.1):.2f}, a tenth over {quant([x[0] for x in a],.9):.2f}); by the look-alikes {med([x[1] for x in a]):.2f} | the two apart by {med([x[0]-x[1] for x in a]):+.2f} (middle half {quant([x[0]-x[1] for x in a],.25):+.2f} to {quant([x[0]-x[1] for x in a],.75):+.2f})")
# at the moment the look-alikes call it lost
for name,f in(('never got going',lambda r:umax(r)<6),('had the speed',lambda r:umax(r)>=6)):
    q=[r for r in D if r['cls']=='slow' and f(r)]; z=[R[r['key']]['p'][r['at_lost']] for r in q]
    print(f"{name}, when lost: through {med([p[2] for p in z]):.1f}, steepest slope under the board {med([steep(p) for p in z if p[15] is not None]):.0f} deg = {med([G*sin(radians(steep(p))) for p in z if p[15] is not None]):.1f} m/s2 at best, along its way {med([under(p) for p in z if p[15] is not None]):.0f} deg; the water takes {med([taken(p[2],r['size']) for r,p in zip(q,z)]):.1f}, so it would need {med([degrees(__import__('math').asin(min(1,taken(p[2],r['size'])/G))) for r,p in zip(q,z)]):.0f} deg")
# those who ride on: how often and how long are they below nothing, and still up two seconds later?
long=0; tot=0; mom=0; low=0
for r in X:
    P=R[r['key']]['p']; end=r['T'] if r['T'] is not None else 5.1; run=0; best=0
    for i in sorted(P):
        p=P[i]
        if p[0]<.2 or p[0]>end-2 or p[15] is None: continue
        mom+=1; neg=G*sin(radians(steep(p)))-taken(p[2],r['size'])<0; low+=neg; run=run+1 if neg else 0; best=max(best,run)
    tot+=1; long+=best>=10
print(f'surfers still up 2 s later: {mom} moments, below nothing {low} ({100*low/mom:.0f} %); rides that stood half a second below nothing and were up 2 s later: {long} of {tot}')
