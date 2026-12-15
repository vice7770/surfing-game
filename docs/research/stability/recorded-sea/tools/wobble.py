# The board's wobble in the 2 s turn: the turn rate and the roll less their 0.5 s running mean, tS 1.3..3.0. usage: wobble.py <seeds> <root/arm> ...
import sys,os,statistics as st,math
sys.dont_write_bytecode=True
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rides.py')).read().split("if __name__")[0]; exec(src)
seeds=[int(x) for x in sys.argv[1].split(',')]
def hp(v):
    o=[]
    for i in range(15,len(v)-15): o.append(v[i]-sum(v[i-15:i+16])/31)
    return o
def period(o):
    # crossings upward
    c=[i for i in range(1,len(o)) if o[i-1]<0<=o[i]]
    return [(b-a)/60 for a,b in zip(c,c[1:])]
for a in sys.argv[2:]:
    D=load(os.path.dirname(a),os.path.basename(a),seeds,('T2',)); W=[];Rr=[];P=[];Lw=[]
    for k,R in D.items():
        if len(R.h)<182: continue
        u=[R.h[0]]
        for x in R.h[1:]: u.append(u[-1]+wrap(x-u[-1]))
        rate=[(u[i+2]-u[i-2])*15 for i in range(60,180)]
        o=hp(rate); W.append(math.sqrt(sum(x*x for x in o)/len(o))); P+=period(o)
        o=hp(R.r[62:182]); Rr.append(math.sqrt(sum(x*x for x in o)/len(o)))
        o=hp(R.b[62:182]); Lw.append(math.sqrt(sum(x*x for x in o)/len(o)))
    P=[p for p in P if .2<p<.9]
    print(f'{os.path.basename(a):6s} n {len(W):3d} | wobble of the turn rate {st.median(W):5.1f} deg/s (worst tenth {sorted(W)[int(.9*len(W))]:5.1f}) | roll {st.median(Rr):4.2f} deg | lean {st.median(Lw):4.2f} deg | period {st.median(P):.2f} s')
