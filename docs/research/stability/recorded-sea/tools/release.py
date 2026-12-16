"""release.py: the 2 s turn (stick from 1.0 to 3.0 s after the stand) after the stick is let go: today's balance against an arm, the same rides, both up till then."""
import sys,statistics as st
sys.dont_write_bytecode=True
src=open('lr/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; exec(src); sys.argv=av
wrap=lambda a:(a+540)%360-180
def cum(q,t0,t):   # the heading turned from t0 to t, unwrapped step by step
    h=q['h']; i0,i1=int(round(t0*60)),int(round(t*60))
    return sum(wrap(h[i+1]-h[i]) for i in range(i0,i1)) if i1<len(h) else None
for arg in av[1:]:
    root,arm=arg.split('/'); A,B=load('zall','zero',('T2',),list(range(1,11))),load(root,arm,('T2',),list(range(1,11)))
    print(arg)
    for g in (2.0,2.5,3.0):
        a=[];b=[];d=[];va=[];vb=[]
        for k in A:
            if k not in B or k[3].split(':')[-1] not in('left','right'): continue
            x,y=A[k],B[k]
            if (x[0] or 8)<=1+g or (y[0] or 8)<=1+g: continue
            s=1 if k[3].split(':')[-1]=='left' else -1; p,q=cum(x[2],1.0,1+g),cum(y[2],1.0,1+g)
            if p is None or q is None: continue
            a.append(s*p); b.append(s*q); d.append(s*(q-p)); i=int(round((1+g)*60)); va.append(x[2]['v'][i]); vb.append(y[2]['v'][i])
        print(f"   {g} s after the stick: {len(a)} pairs, today {st.median(a):.1f}, arm {st.median(b):.1f}, pair by pair {st.median(d):+.1f} deg; speed {st.median(va):.2f} / {st.median(vb):.2f} m/s, pair by pair {st.median(x-y for x,y in zip(vb,va)):+.2f}")
    e=[];f=[];dd=[]
    for k in A:
        if k not in B or k[3].split(':')[-1] not in('left','right'): continue
        x,y=A[k],B[k]
        if (x[0] or 8)<=3.5 or (y[0] or 8)<=3.5: continue
        s=1 if k[3].split(':')[-1]=='left' else -1; p,q=cum(x[2],3.0,3.5),cum(y[2],3.0,3.5); r,t=cum(x[2],1.0,3.0),cum(y[2],1.0,3.0)
        e.append(s*p); f.append(s*q); dd.append(s*(t-r))
    print(f"   the {len(e)} pairs up at 3.5 s: at the release the arm is {st.median(dd):+.1f} deg further; in the half second after it today turns {st.median(e):.1f}, the arm {st.median(f):.1f} deg more")
