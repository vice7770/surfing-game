"""booksatangle.py <base> <others,comma> <angles,comma> <files>: the books of the first turn up to the same angle, over the ground. From 0.1 s after the stand until the travel has first come so many degrees round: what every force gave or took (J), the difference other - base, mean of the waves where both come that far. Sum of the forces' work = speed and height gained (gravity is in the height). legs = what the feet's force gave board and body together."""
import json,sys
from collections import defaultdict
from statistics import mean
base,oth,angs=sys.argv[1],sys.argv[2].split(','),[float(x) for x in sys.argv[3].split(',')]; E=defaultdict(dict);P=defaultdict(dict)
for f in sys.argv[4:]:
    for l in open(f):
        try: d=json.loads(l)
        except ValueError: continue
        k=d['kind']
        if k=='control': I={c:i for i,c in enumerate(d['cols'])}; J={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif k in('e','p') and d['style'] in [base]+oth and d[k][0]<=4.5: (E if k=='e' else P)[(s,d['wave']),d['style']][round(d[k][0]*20)]=d[k]
W=sorted({w for w,h in E}); water=['pressure','buoyancy','friction','fins','rails','froth','radiation','addedMass','suction','bed']; body=['water','lip','assist','carry','leanOut']
def at(r,deg):
    ks=sorted(r)
    for a,b in zip(ks,ks[1:]):
        x,y=r[a][I['travel']],r[b][I['travel']]
        if x is not None and y is not None and x<deg<=y: return a+(deg-x)/(y-x)*(b-a)
def val(r,c,k):
    a=int(k); u=k-a; x=r[a][J[c]] or 0; y=(r.get(a+1) or r[a])[J[c]] or 0; return x+(y-x)*u
def acc(w,h,deg):
    k=at(P[w,h],deg)
    if k is None or 2 not in E[w,h] or int(k)+1 not in E[w,h]: return None
    e=E[w,h]; d=lambda c:val(e,c,k)-val(e,c,2); x={f:d('W.'+f) for f in water}
    for b in body: x['body '+b]=d('W.body.'+b)
    x['legs']=d('W.board.rider')+d('W.body.contact')+d('W.body.legDrive'); x['speed']=d('kBoard')+d('kBody'); x['height']=d('height'); x['gain']=x['speed']+x['height']; x['sum']=sum(x[f] for f in water)+sum(x['body '+b] for b in body)+x['legs']; x['t']=k/20; x['E']=val(e,'kBoard',k)+val(e,'kBody',k)
    x['legs m']=val(e,'legs',k); x['taller']=73.0*9.81*(d('yBody')-d('yBoard')); x['own']=x['gain']-x['taller']; return x
for h in oth:
    for deg in angs:
        x=[(w,acc(w,base,deg),acc(w,h,deg)) for w in W]; x=[(w,a,b) for w,a,b in x if a and b]
        if len(x)<2: print(h,deg,'too few'); continue
        M=lambda k:mean(b[k]-a[k] for w,a,b in x); B=lambda k:mean(a[k] for w,a,b in x)
        ks=sorted((k for k in x[0][1] if k not in('t','E','sum','gain','speed','height','legs m','taller','own') and (abs(M(k))>4 or abs(B(k))>15)),key=lambda k:M(k))
        print(f"{h} against {base} at {deg:.0f} deg, {len(x)} waves, at {B('t'):.2f} s ({M('t'):+.2f}); gain {B('gain'):+.0f} J (speed {B('speed'):+.0f}, height {B('height'):+.0f}), the forces add up to {B('sum'):+.0f}; difference: gain {M('gain'):+.0f} (speed {M('speed'):+.0f}, height {M('height'):+.0f}), the forces {M('sum'):+.0f}; {M('gain')/ (B('E')*2*75.6)**.5:+.2f} m/s; without the body's height over the board (it is paid back when the legs bend) {M('own'):+.0f} J = {M('own')/ (B('E')*2*75.6)**.5:+.2f} m/s")
        print('    '+'; '.join(f"{k} {B(k):+.0f} ({M(k):+.0f})" for k in ks))
