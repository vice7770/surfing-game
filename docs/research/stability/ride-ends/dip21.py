"""dip21.py: what takes the load off the feet before the falls in the first turn on Big: the legs' own movement or the deck going away under the surfer"""
from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle'); G=9.81
Q=[r for r in X if r['T'] is not None and r['cls']=='first turn' and r['size']=='B']
def legs(L,t,h=.05):
    """the legs' own acceleration of the body over the feet at t, + up, m/s2 (depth is how far the legs are bent)"""
    f=lambda x:min(L,key=lambda q:abs(q[0]-x)); a,b,c=f(t-h),f(t),f(t+h); d1,d2=b[0]-a[0],c[0]-b[0]
    return None if min(d1,d2)<h*.6 else -((c[24]-b[24])/d2-(b[24]-a[24])/d1)/((d1+d2)/2)
rows=[]
for r in Q:
    L=R[r['key']]['last']; T=L[-1][0]; at=lambda b:min(L,key=lambda q:abs(q[0]-(T-b)))
    d=[(at(b)[10],legs(L,T-b)) for b in(.45,.4,.35,.3,.25,.2,.15,.1)]
    # the first moment before the end from which the load stays under 0.9
    lo=None
    for q in L:
        if q[10]<.9:
            if lo is None: lo=q[0]
        else: lo=None
    edge=None
    for q in L:
        if q[9]>q[8]*1.02+3:
            if edge is None: edge=q[0]
        else: edge=None
    roll=[at(b)[5] for b in(.3,.2,.1,.05,0)]; rows.append(dict(r=r,d=d,lo=None if lo is None else T-lo,edge=None if edge is None else T-edge,want=[at(b)[9] for b in(.4,.3,.2,.1)],lean=[at(b)[7] for b in(.3,.2,.1,0)],roll=roll,ask=[at(b)[30] for b in(.3,.1)],L=L,T=T))
print('0.45 .. 0.10 s before the end: load',' '.join('%.2f'%med([x['d'][k][0] for x in rows]) for k in range(8)))
print('  of it the legs own part (in weights)',' '.join('%+.2f'%(med([x['d'][k][1] for x in rows if x['d'][k][1] is not None])/G) for k in range(8)))
print('  the rest: the deck under the surfer   ',' '.join('%+.2f'%med([x['d'][k][0]-1-x['d'][k][1]/G for x in rows if x['d'][k][1] is not None]) for k in range(8)))
print('load under 0.9 for good from %.2f s before the end (%d of %d), the feet past their edge from %.2f'%(med([x['lo'] for x in rows if x['lo']]),sum(x['lo'] is not None for x in rows),len(rows),med([x['edge'] for x in rows if x['edge'] is not None])), '| which first: light', sum((x['lo'] or 0)>(x['edge'] or 0)+.017 for x in rows),'edge',sum((x['edge'] or 0)>(x['lo'] or 0)+.017 for x in rows))
print('feet wanted at 0.4 0.3 0.2 0.1 s before, mm:',' '.join('%.0f'%med([x['want'][k] for x in rows]) for k in range(4)),'| lean 0.3 0.2 0.1 0:',' '.join('%.0f'%med([x['lean'][k] for x in rows]) for k in range(4)),'| board rolled 0.3 0.2 0.1 0.05 0:',' '.join('%.0f'%med([x['roll'][k] for x in rows]) for k in range(5)))
for fam in('pump','R2','L2'):
    q=[x for x in rows if x['r']['fam']==fam]; print(fam,len(q),'| load',' '.join('%.2f'%med([x['d'][k][0] for x in q]) for k in range(8)),'| legs',' '.join('%+.2f'%(med([x['d'][k][1] for x in q if x['d'][k][1] is not None])/G) for k in range(8)),'| deck',' '.join('%+.2f'%med([x['d'][k][0]-1-x['d'][k][1]/G for x in q if x['d'][k][1] is not None]) for k in range(8)))
for wv in sorted({x['r']['wave'] for x in rows}):
    q=[x for x in rows if x['r']['wave']==wv]
    if len(q)>5: print(wv,len(q),'| load',' '.join('%.2f'%med([x['d'][k][0] for x in q]) for k in range(8)),'| legs',' '.join('%+.2f'%(med([x['d'][k][1] for x in q if x['d'][k][1] is not None])/G) for k in range(8)),'| deck',' '.join('%+.2f'%med([x['d'][k][0]-1-x['d'][k][1]/G for x in q if x['d'][k][1] is not None]) for k in range(8)))
