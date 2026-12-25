#!/usr/bin/env python3
"""wavebest16.py: order 16, question 4 with the measure that doesn't hang on the clock: who meets the wave again with 0.8 of its speed or more (crest back at 4.5 m on Medium, 6 m on Big), by the wave."""
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from best16 import corr,H
from near16 import rides,at,med
from meet16 import meet,BACK
Q=rides()
E=['r2-0.2','l2-0.2+path']+[f'p{n}{b}-0.2+path' for n in '236' for b in 'ir']; L=['r2-1','l2-1+path']+[f'p{n}{b}-1+path' for n in '236' for b in 'ir']; N=['r2-0.2','r2-0.5','r2-1','l2-0.2','l2-0.5','l2-1','p3i-0.2','p3i-1']
def slope_at(rows,D):
    """the fall of the water where the surfer passes D m ahead of the crest on the way out"""
    for a,b in zip(rows,rows[1:]):
        if a['D']<=D<b['D']: return b['slopeBeach']
def fast(k):
    r=meet(Q[k],BACK[k[0]])[1]; return bool(r and r['tS']>1.2 and r['throughWater']>=.8*r['c'])
for size in 'MB':
    rows=[]
    for w in sorted({k[:3] for k in Q if k[0]==size}):
        e=[(*w,h) for h in E]; l=[(*w,h) for h in L]; s=Q[(*w,'straight')]['rows']; one=at(Q[(*w,'straight')],1); h=[x for t,x in H.get(w,[]) if t<=.6]; h2=[x for t,x in H.get(w,[]) if 1.5<=t<=2.5]
        rows.append(dict(w=w,fast=sum(map(fast,e))/len(e),late=sum(map(fast,l))/len(l),up=sum(Q[k]['up']>=5 for k in e)/len(e),D0=s[0]['D'],v0=s[0]['v'],vw0=s[0]['throughWater'],c=s[0]['c'],slope=s[0]['slopeBeach'],v1=one and one['throughWater'],D1=one and one['D'],s5=slope_at(s,5.5),s4=slope_at(s,4.5),s7=slope_at(s,7),height=med([x[2] for x in h]) if h else None,later=med([x[2] for x in h2]) if h2 else None,front=med([x[0] for x in h]) if h else None,white=(Q[(*w,'straight')]['stand'] or {}).get('white')))
    for r in rows: r['grow']=r['later']-r['height'] if r['later'] and r['height'] else None
    n=len(rows); rows.sort(key=lambda r:(-r['fast'],-r['up'])); k=max(1,round(n/10))
    print('\n==','Medium' if size=='M' else 'Big',n,'waves | early stick (0.2 s), 8 hands: fast when the wave is back on',sum(r['fast']>0 for r in rows),'waves, with all or all but one hand on',sum(r['fast']>=7/8 for r in rows),', with none on',sum(r['fast']==0 for r in rows),'| late stick (1.0 s): on',sum(r['late']>0 for r in rows))
    print('goes with (rank, by the wave):',', '.join(f"{x} {corr([r[x] for r in rows],[r['fast'] for r in rows]):+.2f}" for x in('D0','v0','vw0','c','slope','front','height','later','grow','v1','D1','s4','s5','s7','white','up')))
    m=lambda S,x: med([r[x] for r in S if r[x] is not None])
    for lab,S in(('best tenth',rows[:k]),('all others',rows[k:]),('fast with 7 or 8 hands',[r for r in rows if r['fast']>=7/8]),('with 1 to 6',[r for r in rows if 0<r['fast']<7/8]),('with none',[r for r in rows if r['fast']==0])):
        if S: print(f"{lab:24s} {len(S):2d} waves | height {m(S,'height'):.2f} m, 1.5 to 2.5 s later {m(S,'later'):.2f}, crest {m(S,'c'):.1f} m/s | at the stand {m(S,'D0'):.1f} m ahead, {m(S,'vw0'):.1f} m/s through the water, front {m(S,'front'):.0f} deg | 1 s later {m(S,'v1'):.1f} m/s at {m(S,'D1'):.1f} m | the water falls {m(S,'s4'):.0f} deg at 4.5 m, {m(S,'s5'):.0f} at 5.5, {m(S,'s7'):.0f} at 7 m | up at 5 s {m(S,'up'):.2f}")
print('\nby the height at the stand, early stick, 8 hands')
for size,bins in(('M',((1.2,1.5),(1.5,1.7),(1.7,1.9),(1.9,2.3))),('B',((1.9,2.5),(2.5,2.8),(2.8,3.1),(3.1,4)))):
    for lo,hi in bins:
        W=[w for w in H if w[0]==size and lo<=med([x[2] for t,x in H[w] if t<=.6] or [0])<hi]; K=[(*w,h) for w in W for h in E if (*w,h) in Q]
        if K: print(f"{'Medium' if size=='M' else 'Big':6s} {lo} to {hi} m: {len(W):2d} waves, {len(K):3d} rides: fast when the wave is back {sum(map(fast,K)):3d} ({sum(map(fast,K))/len(K):.2f}), up at 5 s {sum(Q[k]['up']>=5 for k in K):3d} ({sum(Q[k]['up']>=5 for k in K)/len(K):.2f})")
