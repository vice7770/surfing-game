"""crestframe.py <base> <others,comma> <from s> <to s> <files...>: the same balance seen from the crest (its own pace, second by second). There a steady wave gives nothing and takes nothing, so what is won or lost is the surfer's own: legs, drag, and what the wave itself changes.
head: how fast the surfer would be, m/s, past the crest at the height of the base ride: the test of G9, "faster at the same height on the wave"."""
import json,sys
from collections import defaultdict
from statistics import mean
base,oth,a,b=sys.argv[1],sys.argv[2].split(','),float(sys.argv[3]),float(sys.argv[4])
A=['pressure','buoyancy','friction','fins','rails','froth','radiation','addedMass','suction','bed']; R=defaultdict(dict); MB=None
for f in sys.argv[5:]:
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='e': R[(s,d['wave']),d['style']][round(d['e'][0],2)]=d['e']
def masses(r):  # from the kinetic energy of the body and from the height account
    q=next(iter(r.values())); v2=q[I['bx']]**2+q[I['by']]**2+q[I['bz']]**2; body=2*q[I['kBody']]/v2; ks=sorted(r); p,q=r[ks[0]],r[ks[20]]
    board=((q[I['height']]-p[I['height']])/9.81-body*(q[I['yBody']]-p[I['yBody']]))/(q[I['yBoard']]-p[I['yBoard']]); return board,body
W=sorted({k[0] for k in R},key=str); G={h:[] for h in [base]+oth}; used=[]
for w in W:
    rows={h:[R[w,h][t] for t in sorted(R.get((w,h),{})) if a-1e-6<=t<=b+1e-6] for h in [base]+oth}
    if any(len(x)<(b-a)*20-1 or any(q[I['crest']] is None for q in x) for x in rows.values()): continue
    mb,mr=masses(R[w,base]); used.append((w,round(mb,2),round(mr,1)))
    for h,r in rows.items():
        def E(q):
            c=q[I['crest']]; vb=(q[I['vx']],q[I['vy']],q[I['vz']]); vr=(q[I['bx']],q[I['by']],q[I['bz']])
            k=q[I['kBoard']]+q[I['kBody']]-c*(mb*vb[2]+mr*vr[2])+.5*(mb+mr)*c*c; return k,q[I['height']]
        x=defaultdict(float)
        for p,q in zip(r,r[1:]):
            c=(p[I['crest']]+q[I['crest']])/2
            for k in A: x[k]+=(q[I['W.'+k]] or 0)-(p[I['W.'+k]] or 0)-c*((q[I['Z.'+k]] or 0)-(p[I['Z.'+k]] or 0))
        k0,h0=E(r[0]); k1,h1=E(r[-1]); x['speed']=k1-k0; x['height']=h1-h0; x['gain']=x['speed']+x['height']; x['E']=k1+h1; x['k1']=k1; x['m']=mb+mr
        d=lambda c:(r[-1][I[c]] or 0)-(r[0][I[c]] or 0); x['legs']=d('W.board.rider')+d('W.body.contact')+d('W.body.legDrive'); x['drag']=sum(x[k] for k in A)
        x['hand,water']=d('W.body.water')+d('W.body.lip'); x['ahead']=r[-1][I['ahead']]; x['v']=(r[-1][I['bx']]**2+r[-1][I['bz']]**2)**.5; G[h].append(x)
n=len(used); print(f'{n} waves, from {a} to {b} s after the stand, seen from the crest; J, the others as the difference to {base}',used[:2])
if n:
    m=lambda h,k:mean(x[k] for x in G[h]); print('account'.ljust(12),base.rjust(8),' '.join(h.rjust(8) for h in oth))
    for k in ['gain','speed','height','legs','drag']+A[:4]+['froth','radiation','addedMass','hand,water']: print(k.ljust(12),f'{m(base,k):8.0f}',' '.join(f'{m(h,k)-m(base,k):+8.0f}' for h in oth))
    # head: the kinetic energy past the crest if the height were the base ride's
    def head(h): return mean((2*max(0,x['k1']+(x['E']-x['k1'])-(y['E']-y['k1']))/x['m'])**.5-(2*y['k1']/y['m'])**.5 for x,y in zip(G[h],G[base]))
    print('head, m/s'.ljust(12),' '*8,' '.join(f'{head(h):+8.2f}' for h in oth)); print('speed, m/s'.ljust(12),f"{m(base,'v'):8.2f}",' '.join(f"{m(h,'v')-m(base,'v'):+8.2f}" for h in oth)); print('ahead, m'.ljust(12),f"{m(base,'ahead'):8.1f}",' '.join(f"{m(h,'ahead')-m(base,'ahead'):+8.1f}" for h in oth))
