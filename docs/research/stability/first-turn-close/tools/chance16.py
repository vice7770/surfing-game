#!/usr/bin/env python3
"""chance16.py: order 16: the main claims, counted by the wave (sign test over waves; all hands of a wave together)."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at,med,inpocket
from meet16 import meet,BACK
from math import comb
Q=rides(); chance=lambda a,b:min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
near=lambda k:any(at(Q[k],t) and inpocket(at(Q[k],t)) for t in(3,4))
def fast(k): r=meet(Q[k],BACK[k[0]])[1]; return bool(r and r['tS']>1.2 and r['throughWater']>=.8*r['c'])
up=lambda k:Q[k]['up']>=5
new=['r2-{}','l2-{}+path']+[f'p{n}{b}-{{}}+path' for n in '236' for b in 'ir']
W=sorted({k[:3] for k in Q})
print('stick by 0.2 s against 1.0 s, eight hands a wave (new rise); by 0.2 against 0.5 s, the hands that have both')
for size in 'MB':
    for a,b in((.2,1),(.2,.5)):
        H=[h for h in new if all((*w,h.format(f'{x:g}')) in Q for w in W if w[0]==size for x in(a,b))]
        for lab,f in(('near and fast at 3 or 4 s',near),('fast when the wave is back',fast),('up at 5 s',up)):
            D=[(sum(f((*w,h.format(f'{a:g}'))) for h in H),sum(f((*w,h.format(f'{b:g}'))) for h in H)) for w in W if w[0]==size]; m=sum(x>y for x,y in D); l=sum(x<y for x,y in D); n=len(D)*len(H)
            print(f"{'Medium' if size=='M' else 'Big':6s} {a:g} s against {b:g} s, {len(H)} hands: {lab:27s} {sum(x for x,y in D):3d} against {sum(y for x,y in D):3d} of {n} | more on {m} waves, fewer on {l}, chance {chance(m,l):.3f}")
print('\ntoday against the new rise (L2 and pump, stick at 0.2 s): near and fast; fast when the wave is back')
for size in 'MB':
    H=[h for h in new if h[0]!='r']
    for lab,f in(('near and fast',near),('fast when back',fast),('up at 5 s',up)):
        D=[(sum(f((*w,h.format('0.2').replace('+path',''))) for h in H),sum(f((*w,h.format('0.2'))) for h in H)) for w in W if w[0]==size]; m=sum(y>x for x,y in D); l=sum(y<x for x,y in D)
        print(f"{'Medium' if size=='M' else 'Big':6s} {lab:15s} {sum(x for x,y in D):3d} -> {sum(y for x,y in D):3d} of {len(D)*len(H)} | more on {m} waves, fewer on {l}, chance {chance(m,l):.3f}")
print('\nthe stick held on (t) against let go: 6 m/s or more when the wave is back; what ends them')
for size in 'MB':
    T=sorted({k[3] for k in Q if k[3].replace('+path','').endswith('t') and k[0]==size and not(k[3][0]=='r' and '+path' in k[3])}); C={}
    D=[];up4=[0,0,0]
    for w in [w for w in W if w[0]==size]:
        a=b=0
        for t in T:
            o=t.replace('t+path','+path') if '+path' in t else t[:-1]
            if (*w,t) not in Q or (*w,o) not in Q: continue
            up4[2]+=1; up4[0]+=Q[(*w,o)]['up']>=4.4; up4[1]+=Q[(*w,t)]['up']>=4.4
            for k,s in(((*w,o),0),((*w,t),1)):
                r=meet(Q[k],BACK[size])[1]
                if r and r['tS']>1.2 and r['throughWater']>=6: a+=1-s; b+=s
            e=Q[(*w,t)]['end']; c=e.get('cause') or ('behind' if e.get('lost') is not None else 'up'); C[c]=C.get(c,0)+1
        D.append((a,b))
    m=sum(b>a for a,b in D); l=sum(b<a for a,b in D); print('Medium' if size=='M' else 'Big',T,f"\n  6 m/s or more: {sum(a for a,b in D)} let go, {sum(b for a,b in D)} held on, of {up4[2]}; more on {m} waves, fewer on {l}, chance {chance(m,l):.3f} | up at 4.4 s {up4[0]} let go, {up4[1]} held on | ends of the held on: {dict(sorted(C.items(),key=lambda x:-x[1]))}")
