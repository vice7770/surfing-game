#!/usr/bin/env python3
"""pair16.py: order 16: the same surfer, stick let go at 47 deg (then pushed back past 67) beside the stick held on: from the letting go until the crest is back at 4.5 m (Medium): why does holding on keep more speed? And how many meet the wave with 5.5, 6, 6.5 m/s."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med
from meet16 import meet,BACK
from letgo16 import go
from drag16 import parts
from attack16 import attack
from math import comb
Q=rides()
def chance(a,b): n=a+b; return min(1,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n) if n else 1
print('PAIRS')
for size in 'MB':
    for h,a in(('r2-0.2',.2),('r2-0.5',.5),('l2-0.2+path',.2),('l2-0.5+path',.5),('l2-1+path',1),('p3i-0.2+path',.2),('p3r-0.2+path',.2)):
        t=h.replace('+path','t+path') if '+path' in h else h+'t'; K=[k for k in Q if k[0]==size and k[3]==h and (*k[:3],t) in Q]; A=[]; one=two=0; f1=f2=0
        for k in K:
            x,y=Q[k],Q[(*k[:3],t)]; m,n=meet(x,BACK[size])[1],meet(y,BACK[size])[1]
            f1+=bool(m and m['throughWater']>=.8*m['c']); f2+=bool(n and n['throughWater']>=.8*n['c']); i=go(x,a)
            if not(m and n) or i is None: continue
            g=x['rows'][i]['tS']; S=[]
            for d,e in((x,m),(y,n)):
                P=[p for p in parts(d['rows']) if g<=p['t']<=e['tS']]; R={r['tS']:r for r in d['rows']}
                if len(P)<4: break
                S.append(dict(brake=sum(p['brake'] for p in P)*.05,push=sum(p['push'] for p in P)*.05,att=med([attack(R[p['t']]) for p in P]),load=med([p['load'] for p in P]),w=e['throughWater'],nose=e['nose'],lean=e['lean'],t=e['tS'],D=e['D'],far=max(abs(p['drift']) for p in P)))
            if len(S)==2: A.append(S); one+=S[1]['w']>S[0]['w']+.05; two+=S[1]['w']<S[0]['w']-.05
        if len(A)<5: continue
        m=lambda j,n: med([s[j][n] for s in A])
        print(f"{'Medium' if size=='M' else 'Big':6s} {h:13s} {len(A):2d} pairs of {len(K)} | m/s when the wave is back {m(0,'w'):.1f} -> {m(1,'w'):.1f} (held on faster on {one}, slower {two} waves, chance {chance(one,two):.3f}; each pair {med([s[1]['w']-s[0]['w'] for s in A]):+.2f}) | at {m(0,'t'):.2f} {m(1,'t'):.2f} s, nose {m(0,'nose'):.0f} {m(1,'nose'):.0f}, lean {m(0,'lean'):.0f} {m(1,'lean'):.0f} | from letting go: brake takes {m(0,'brake'):.1f} {m(1,'brake'):.1f} m/s, the slope gives {m(0,'push'):+.1f} {m(1,'push'):+.1f} | nose over the water {m(0,'att'):.0f} {m(1,'att'):.0f}, load {m(0,'load'):.2f} {m(1,'load'):.2f} | fast {f1} -> {f2} of {len(K)}")
print('\nHOW MANY MEET THE WAVE WITH')
for size in 'MB':
    for h in('r2-0.2','r2-0.2t','l2-0.2+path','l2-0.2t+path','l2-0.5t+path','p3i-0.2+path','p6r-0.2+path'):
        K=[k for k in Q if k[0]==size and k[3]==h]; V=[(k,meet(Q[k],BACK[size])[1]) for k in K]; V=[(k,r) for k,r in V if r and r['tS']>1.2]
        print(f"{'Medium' if size=='M' else 'Big':6s} {h:13s} of {len(K)}: meet it {len(V)}; "+', '.join(f"{x} m/s or more {sum(r['throughWater']>=x for k,r in V)}" for x in(5,5.5,6,6.5,7))+f"; nose 50 to 80 and 6 m/s or more {sum(r['throughWater']>=6 and 50<=r['nose']<=80 for k,r in V)}, nose 80 to 130 and 6 or more {sum(r['throughWater']>=6 and 80<r['nose']<=130 for k,r in V)}")
