"""speed21.py: the speed that keeps a surfer beside the white of the own wave (its pace along the wave and the crest's own speed together), for how long each ride had it, and where the speed went"""
import sys,collections
from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame if (sys.argv[1:] or ['new'])[0]=='new' else todays); COLS,R,W=load('next11.pickle'); WH=whites(W,R); G=9.81
need={}
for wv in W:
    ew=WH.get(wv); c=med([R[k]['own'][i][1] for k in R if k[:3]==wv for i in (10,20,30,40) if i in R[k]['own']])
    need[wv]=(None if ew is None or ew[1] is None or ew[1]<=1 else (ew[1]**2+c*c)**.5, None if ew is None else ew[1], c)
for z in 'BM':
    n=[need[w] for w in need if w[0]==z and need[w][0]]
    print(z,len(n),'waves with a white to follow: pace %.1f (%.1f to %.1f), crest %.1f (%.1f to %.1f), needed over the ground %.1f (%.1f to %.1f)'%(med([a[1] for a in n]),min(a[1] for a in n),max(a[1] for a in n),med([a[2] for a in n]),min(a[2] for a in n),max(a[2] for a in n),med([a[0] for a in n]),min(a[0] for a in n),max(a[0] for a in n)))
ORD={'B':8.3,'M':7.5}
for r in X:
    g=R[r['key']]; P=[g['p'][i] for i in sorted(g['p'])]; end=r['T'] if r['T'] is not None else 4.5; q=[p for p in P if .1<=p[0]<=end]
    nd=need[r['wave']][0]; r['need']=nd
    dt=lambda p:.05
    r['had']=None if nd is None else sum(p[1]>=nd for p in q)*.05; r['hadord']=sum(p[1]>=ORD[r['size']] for p in q)*.05
    # where it went: from the fastest moment to the moment the ride is lost (or 4.5 s), speed over the ground
    e=r['tl'] if r['T'] is not None else 4.5; q=[p for p in P if .1<=p[0]<=e+1e-6]
    if len(q)<4: r['parts']=None; continue
    k=max(range(len(q)),key=lambda j:q[j][1]); parts=collections.Counter(); secs=collections.Counter(); grav=0
    for a,b in zip(q[k:],q[k+1:]):
        h=b[0]-a[0]
        if h<=0 or h>.12: continue
        dv=b[1]-a[1]; sl=radians((under(a)+under(b))/2); up=G*sin(sl)*h      # + : the slope pushes
        lean=abs(a[7]+b[7])/2; turning=abs(((b[3]-a[3]+180)%360)-180)/h>=25
        w='uphill' if degrees(sl)<-1 else 'in the turn' if turning or lean>=20 else 'level' if steep(a)<5 else 'on the slope, straight'
        parts[w]+=dv; secs[w]+=h; grav+=up
    r['parts']=parts; r['secsin']=secs; r['vtop']=q[k][1]; r['ttop']=q[k][0]; r['vend']=q[-1][1]; r['grav']=grav
print()
for z in 'BM':
    for name,f in [('still up',lambda r:r['T'] is None)]+[(c,(lambda c:lambda r:r['T'] is not None and r['cls']==c)(c)) for c in ORDER]:
        q=[r for r in X if r['size']==z and f(r) and r['parts'] is not None]
        if len(q)<5: continue
        had=[r['had'] for r in q if r['had'] is not None]; ks=['in the turn','uphill','level','on the slope, straight']
        print(f"{z} {name:11s} {len(q):3d} | had the needed speed {med(had):.2f} s (none at all: {sum(h==0 for h in had)} of {len(had)}), the order's number {med([r['hadord'] for r in q]):.2f} s | fastest {med([r['vtop'] for r in q]):.1f} at {med([r['ttop'] for r in q]):.2f} s, when lost {med([r['vend'] for r in q]):.1f} | went (m/s, mean; s): "+', '.join(f"{k} {st.mean(r['parts'][k] for r in q):+.1f} in {st.mean(r['secsin'][k] for r in q):.2f}" for k in ks)+f" | the slope itself gave {st.mean(r['grav'] for r in q):+.1f}")
