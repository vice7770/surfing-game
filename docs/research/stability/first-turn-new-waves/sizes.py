"""sizes.py: Medium and Big apart (looked at after the count, so a lead and no finding): early falls by the wave, the stands, and whether flat or slow stands explain them.
  python3 -I sizes.py"""
import os,sys,json,random,statistics as st
from math import comb
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
from importlib.machinery import SourceFileLoader
L=lambda n:SourceFileLoader(n,H+f'/{n}.py').load_module()
k=L('kinds'); c=k.c; D=c.H
def slopes():
    """the slope under the board 0.1 s after the stand as near.py reads it (the ten-a-second rows, whole degrees)"""
    F={}
    for f in os.listdir(D):
        if not f.endswith('.jsonl'): continue
        for l in open(D+f):
            if '"kind":"f"' not in l or '"along"' not in l: continue
            d=json.loads(l)
            if d['style']=='along' and d['tS'] is not None and abs(d['tS']-.1)<.06 and d['slope'] is not None: F.setdefault((f[:3],d['wave'],d['start']),d['slope'])
    return F
FS=slopes(); sl=lambda r:FS.get((r.run,r.wave,r.start))
early=lambda r:r.early; straight=lambda r:r.straight is not None and r.straight<3; flat=lambda r:sl(r) is not None and sl(r)<16; slow=lambda r:r.v0 is not None and r.v0<7.6; ownt=lambda r:r.own
WHAT=(('early along',early),('early straight on',straight),("the turn's own",ownt),('stand under 16 deg',flat),('stand under 7.6 m/s',slow))
def compare(o,n,f):
    """owner's start old, new, chance; three starts old, new; by the wave old %, new %, chance"""
    o0,n0=[r for r in o if r.start==0],[r for r in n if r.start==0]; a,b=sum(map(f,o0)),sum(map(f,n0)); x,y=bywave(o,f),bywave(n,f)
    return [[a,len(o0)],[b,len(n0)],two(a,len(o0),b,len(n0)),[sum(map(f,o)),len(o)],[sum(map(f,n)),len(n)],100*st.mean(x),100*st.mean(y),shuffle(x,y)]
def under(R,t,w=.06):
    """slope under the board of the surfers riding straight on, t s after the stand, middle"""
    v=[st.mean(q) for r in R if (r.straight or 0)>t for q in [[x['slopeBeach'] for x in r.q if abs(x['tS']-t)<=w and x['slopeBeach'] is not None]] if q]; return st.median(v)
def two(a,na,b,nb):
    q=a+b;n=na+nb;P=lambda x:comb(na,x)*comb(nb,q-x)/comb(n,q);p0=P(a);return sum(P(x) for x in range(max(0,q-nb),min(na,q)+1) if P(x)<=p0*(1+1e-9))
def bywave(R,f):
    W={}
    for r in R: W.setdefault((r.run,r.wave),[]).append(bool(f(r)))
    return [sum(v)/len(v) for v in W.values()]
def shuffle(x,y,N=20000):
    d=abs(st.mean(y)-st.mean(x)); g=random.Random(1); a=x+y; hit=0
    for _ in range(N): g.shuffle(a); hit+=abs(st.mean(a[len(x):])-st.mean(a[:len(x)]))>=d-1e-12
    return hit/N
if __name__=='__main__':
    P={'4-6':c.load((4,5,6)),'1-3':c.load((1,2,3))}; P['all']=P['4-6']+P['1-3']
    for z in 'MB':
        for p,R in P.items():
            o,n=[[r for r in R if r.run[0]==z and r.m==m] for m in('old','new')]; 
            print(f"\n{z} seas {p}")
            for name,f in WHAT:
                q=compare(o,n,f); print(f"  {name:20s} owner's start {q[0][0]:2d} of {q[0][1]} -> {q[1][0]:2d} of {q[1][1]}, chance {q[2]:.3f} | three starts {q[3][0]:3d} of {q[3][1]} -> {q[4][0]:3d} of {q[4][1]}, by the wave {q[5]:.0f} % -> {q[6]:.0f} %, chance {q[7]:.3f}")
            print('  slope under the board riding straight on, 0.1, 0.3, 0.5, 1.0 s after the stand: '+' -> '.join(' '.join(f"{under(T,t):.1f}" for t in(.1,.3,.5,1.0)) for T in(o,n)))
    print('\nMedium, three starts: early along, straight on, of all, by the stand')
    for m in('old','new'):
        R=[r for r in P['all'] if r.run[0]=='M' and r.m==m]
        print(' ',m,' | '.join(f"{a}-{b} deg: {sum(map(early,T))}, {sum(map(straight,T))} of {len(T)}" for a,b in((0,8),(8,12),(12,16),(16,20),(20,90)) for T in [[r for r in R if sl(r) is not None and a<=sl(r)<b]]))
        print('     ',' | '.join(f"{a}-{b} m/s: {sum(map(early,T))}, {sum(map(straight,T))} of {len(T)}" for a,b in((0,5.5),(5.5,6.5),(6.5,7.6),(7.6,9),(9,99)) for T in [[r for r in R if r.v0 is not None and a<=r.v0<b]]))
