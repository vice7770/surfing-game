# Other stances and straight rides: how each arm ends and turns, against the control. usage: stance.py <root> <control> <arm,arm> <seeds>
import sys,os,collections,statistics as st
sys.dont_write_bytecode=True
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rides.py')).read().split("if __name__")[0]; exec(src)
REL.update({'N':60,'K':60,'S':0})
root,con,arms,seeds=sys.argv[1],sys.argv[2],sys.argv[3].split(','),[int(x) for x in sys.argv[4].split(',')]
for g,nm in (('N','normal stance, 1 s turns'),('K','Crouch, 1 s turns'),('S','Compress, straight')):
    Z=load(root,con,seeds,(g,)); print(f'--- {nm}')
    for a in [con]+arms:
        D=load(root,a,seeds,(g,)); C=collections.Counter(R.cl for R in D.values())
        def h(i):
            p=[(wrap(D[k].h[i]-D[k].h[60])*(1 if 'left' in k[1] else -1))-(wrap(Z[k].h[i]-Z[k].h[60])*(1 if 'left' in k[1] else -1)) for k in D if k in Z and len(D[k].h)>i and len(Z[k].h)>i]
            return (st.median(p),len(p)) if p else (0,0)
        sg=1; t=[h(i) for i in (120,150,180)] if g!='S' else []
        v=[D[k].v[180]-Z[k].v[180] for k in D if k in Z and len(D[k].v)>180 and len(Z[k].v)>180]
        e=[(len(D[k].b)-len(Z[k].b))/60 for k in D if k in Z]
        print(f'{a:6s} n {len(D):3d} {dict(C)} | sooner by 0.25 s {sum(x<=-.25 for x in e)} later {sum(x>=.25 for x in e)} | heading '+' '.join(f'{x:+.1f}({n})' for x,n in t)+f' | speed at 3 s {st.median(v) if v else 0:+.2f}')
