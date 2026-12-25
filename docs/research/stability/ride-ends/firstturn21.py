"""firstturn21.py: the falls in the first turn on Big, the last 0.8 s in sixtieths: load, lean, the edge of the feet; and the same moments of the hands that rode on"""
from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle')
Q=[r for r in X if r['T'] is not None and r['cls']=='first turn' and r['size']=='B']; print(len(Q),'falls')
rows=[]
for r in Q:
    L=R[r['key']]['last']; T=L[-1][0]
    at=lambda b:min(L,key=lambda q:abs(q[0]-(T-b)))
    pk=max(L,key=lambda q:q[10]); lo=min((q for q in L if q[0]>=pk[0]),key=lambda q:q[10])
    # the feet are asked for more than their edge from when
    over=None
    for q in L:
        if q[9]>q[8]*1.05+5:
            if over is None: over=q[0]
        else: over=None
    cap=[q[11] for q in L]
    rows.append(dict(r=r,T=T,pk=pk[10],tpk=T-pk[0],lo=lo[10],tlo=T-lo[0],end=L[-1][10],over=None if over is None else T-over,lean=at(.1)[7],lean4=at(.4)[7],slope=[at(b)[15] for b in(.75,.5,.25,0)],load=[at(b)[10] for b in(.7,.6,.5,.4,.3,.2,.1,.05,0)],pitch=[at(b)[6] for b in(.6,.3,.1)],u=at(.1)[2],limit=collections.Counter(q[26] for q in L[-8:]).most_common(1)[0][0],high=[at(b)[18] for b in(.6,.4,.2,.05)],push=[at(b)[5] for b in(.4,.2,.05)]))
print('load by tenths before the end (0.7 0.6 0.5 0.4 0.3 0.2 0.1 0.05 0): middle',' '.join('%.2f'%med([x['load'][k] for x in rows]) for k in range(9)))
print('   a quarter under',' '.join('%.2f'%quant([x['load'][k] for x in rows],.25) for k in range(9)),'| a quarter over',' '.join('%.2f'%quant([x['load'][k] for x in rows],.75) for k in range(9)))
print('highest load %.2f, %.2f s before the end; the lowest after it %.2f, %.2f s before'%(med([x['pk'] for x in rows]),med([x['tpk'] for x in rows]),med([x['lo'] for x in rows]),med([x['tlo'] for x in rows])))
print('falls whose load goes under 0.7 in the last 0.15 s:',sum(min(x['load'][6:])<.7 for x in rows),'under 0.5:',sum(min(x['load'][6:])<.5 for x in rows),'| after a load over 1.3 in the last 0.8 s:',sum(min(x['load'][6:])<.7 and x['pk']>1.3 for x in rows))
print('the feet asked for more than their edge from %.2f s before the end (middle), %d never'%(med([x['over'] for x in rows if x['over'] is not None]),sum(x['over'] is None for x in rows)))
print('lean 0.4 and 0.1 s before: %.0f, %.0f; slope 0.75, 0.5, 0.25, 0 before:'%(med([x['lean4'] for x in rows]),med([x['lean'] for x in rows])),' '.join('%.0f'%med([x['slope'][k] for x in rows]) for k in range(4)),'| through %.1f'%med([x['u'] for x in rows]))
for wv in sorted({x['r']['wave'] for x in rows}):
    q=[x for x in rows if x['r']['wave']==wv]; print(wv,len(q),'falls at',' '.join('%.2f'%t for t in sorted(x['T'] for x in q)),'| load at the end %.2f, peak %.2f %.2f s before | lean %.0f | slope %s | hands'%(med([x['end'] for x in q]),med([x['pk'] for x in q]),med([x['tpk'] for x in q]),med([x['lean'] for x in q]),' '.join('%.0f'%med([x['slope'][k] for x in q]) for k in range(4))),' '.join(sorted(x['r']['hand'].replace('+path','') for x in q)))
# the riders of the same waves who stay up: the lowest load while leaning 20 or more in the first turn
wv={x['r']['wave'] for x in rows}; ups=[r for r in X if r['T'] is None and r['wave'] in wv]
def lows(r):
    P=[R[r['key']]['p'][i] for i in sorted(R[r['key']]['p'])]; a=r['at']; q=[p for p in P if a<p[0]<a+1.6 and p[7]>=20]; return (min(p[10] for p in q),max(p[10] for p in q),max(p[7] for p in q)) if q else None
l=[lows(r) for r in ups]; l=[v for v in l if v]; print('who stays up on these waves:',len(ups),'rides; lowest load while leaning 20 or more in the turn %.2f (a quarter under %.2f), highest %.2f, most lean %.0f'%(med([v[0] for v in l]),quant([v[0] for v in l],.25),med([v[1] for v in l]),med([v[2] for v in l])),'| by hand',dict(collections.Counter(r['fam'] for r in ups)))
f=[lows(x['r']) for x in rows]; f=[v for v in f if v]; print('who falls: lowest %.2f, highest %.2f, most lean %.0f'%(med([v[0] for v in f]),med([v[1] for v in f]),med([v[2] for v in f])))
