"""presses.py <files...>: one press of R2 (0.55 s) at a time on top of L2, against the same surfer without it, seen from the crest. head: how much faster past the crest at the same height, m/s, 1.2, 2 and 3 s after the press began.
load down, load up: the load on the feet of the ride WITHOUT the press, body weights, in the 0.3 s in which the legs would shorten and in the 0.3 s in which they'd stretch again. A press should pay where it's light first and heavy after."""
import json,sys
from collections import defaultdict
from statistics import mean
R=defaultdict(dict); I=None
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='e': R[(s,d['wave']),d['style']][round(d['e'][0]*20)]=d['e']
def E(q,mb=2.55,mr=73.0):
    c=q[I['crest']]
    if c is None: return None
    return (q[I['kBoard']]+q[I['kBody']]-c*(mb*q[I['vz']]+mr*q[I['bz']])+.5*(mb+mr)*c*c,q[I['height']])
X=[]
for (w,h),r in sorted(R.items(),key=str):
    if not h.startswith('s') or h=='st': continue
    T=float(h[1:]); b=R[w,'st']; k=round(T*20)
    def head(dt):
        p,q=r.get(k+round(dt*20)),b.get(k+round(dt*20))
        if not p or not q: return None
        e,g=E(p),E(q)
        if e is None or g is None: return None
        return (2*max(0,e[0]+e[1]-g[1])/75.6)**.5-(2*g[0]/75.6)**.5
    ld=[b[j][I['load']] for j in range(k,k+7) if j in b]; lu=[b[j][I['load']] for j in range(k+11,k+17) if j in b]
    if len(ld)<7 or len(lu)<6: continue
    legs=None
    if r.get(k+40) and b.get(k+40): legs=sum((r[k+40][I[c]]-r[k][I[c]])-(b[k+40][I[c]]-b[k][I[c]]) for c in('W.board.rider','W.body.contact','W.body.legDrive'))
    X.append((w,T,mean(ld),mean(lu),head(1.2),head(2.0),head(3.0),legs,b[k][I['ahead']]))
if '--all' in sys.argv or len(X)<70:
    print('wave       press at  ahead   load down, up    head after 1.2, 2, 3 s    legs J')
    for x in X: print(x[0],f'{x[1]:5.1f} {x[8]:6.1f}   {x[2]:5.2f} {x[3]:5.2f}   ',' '.join('   -  ' if v is None else f'{v:+6.2f}' for v in x[4:7]),'' if x[7] is None else f'{x[7]:+6.0f}')
Q=[x for x in X if x[5] is not None]
def corr(a,b): ma,mb=mean(a),mean(b); return sum((p-ma)*(q-mb) for p,q in zip(a,b))/((sum((p-ma)**2 for p in a)*sum((q-mb)**2 for q in b))**.5 or 1)
if len(Q)>5:
    print(len(Q),'presses; middle head after 2 s:',round(sorted(x[5] for x in Q)[len(Q)//2],2),'| better than without on',sum(x[5]>0 for x in Q),'| legs J mean',round(mean(x[7] for x in Q)),'| correlation of the head with (load up - load down):',round(corr([x[3]-x[2] for x in Q],[x[5] for x in Q]),2),', of the legs\' work with it:',round(corr([x[3]-x[2] for x in Q],[x[7] for x in Q]),2))
