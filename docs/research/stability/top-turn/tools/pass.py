# pass.py TAG arm [each]: how the body goes over the board in the Snap: how fast it passes upright, whether it is stopped there, and what the balance asks of feet and twist meanwhile; beside it the time to 45 below
import sys; sys.path.insert(0,sys.path[0]); from lib import *
tag=sys.argv[1]; arm=sys.argv[2]; each='each' in sys.argv; R=[]
for r in runs(tag,None):
    if r.name.startswith('trunk') or r.arm!=arm: continue
    s=r.c('stick'); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); w=next((i for i in range(n) if s[i]>.3),None)
    o=next((i for i in range(w,n) if s[i]<-.3),None) if w is not None else None
    if o is None: continue
    b=r.c('bank'); br=np.gradient(b,1/60); u=next((i for i in range(o,n) if b[i]>=0),None)
    if u is None or u+18>n: continue
    k=o+int(np.argmax(r.round[o:min(n,o+90)])); f=lambda a,x: next((i for i in range(a,n) if x(i)),None)
    d45=f(k,lambda i:r.round[i]<=-45) if r.round[k]>=10 else None; l20=f(u,lambda i:b[i]>=20); W=slice(u,min(n,u+18))
    tw,an=r.c('sentTwist'),r.c('sentAnkle'); T=slice(max(o,u-3),u+6); B=slice(u+6,u+18)
    R.append(dict(name=f'{r.sea}:{r.wave} {r.name}',up=r.t[u]-r.t[o],rate=float(br[u]),least=float(br[W].min()),l20=None if l20 is None else float(r.t[l20]-r.t[u]),top=float(r.round[k]),d45=None if d45 is None else float(r.t[d45]-r.t[k]),v=float(r.c('through')[u]),tilt=float(r.c('tilt')[u]),into=float(np.mean(tw[T])),ank=float(np.mean(an[T])),back=float(np.mean(tw[B])),ankb=float(np.mean(an[B]))))
if each:
    for x in R: print(x['name'],' '.join(f'{k} {F_}' for k,F_ in ((k,'-' if v is None else f'{v:.2f}') for k,v in x.items() if k!='name')))
def say(name,L):
    m=lambda k,n=0:(lambda v:'-' if v!=v else f'{v:.{n}f}')(mid([x[k] for x in L]))
    print(f"{name:34s} {len(L):3d}: upright after {m('up',2)} s, passes it at {m('rate')} deg/s, least in the 0.3 s after {m('least')} | 20 over: {sum(x['l20'] is not None for x in L)} in {m('l20',2)} s | water leans {m('tilt')}, {m('v',1)} m/s | twist asked, + against the turn back: from 0.05 before to 0.1 after {m('into')}, then to 0.3 {m('back')} N m; feet, + rolls the board over: {m('ank',1)}, {m('ankb',1)} deg | 45 below {sum(x['d45'] is not None for x in L)} in {m('d45',2)} s")
say('all that come upright',R); say('stopped (under 30 deg/s)',[x for x in R if x['least']<30]); say('not stopped',[x for x in R if x['least']>=30])
for a,b in ((0,60),(60,120),(120,400)): say(f'pass at {a} to {b}',[x for x in R if a<=x['rate']<b])
