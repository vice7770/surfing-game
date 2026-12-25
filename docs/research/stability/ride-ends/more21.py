"""more21.py: what lies inside the classes (added after the count)."""
import sys,collections
from class21 import *
which=sys.argv[1] if len(sys.argv)>1 else 'new'
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame if which=='new' else todays)
COLS,R,W=load('next11.pickle'); WH=whites(W,R)
D=[r for r in X if r['T'] is not None]
def ser(r): 
    g=R[r['key']]; return g['P'] if 'P' in g else [g['p'][i] for i in sorted(g['p'])]
def near(P,t): return min(P,key=lambda p:abs(p[0]-t))
for r in X:
    P=ser(r); a=r['at']; r['P']=P
    r['u0']=near(P,.2)[2]; r['v0']=near(P,.2)[1]; r['ua']=near(P,a)[2]; r['va']=near(P,a)[1]; r['Da']=R[r['key']]['own'][min(R[r['key']]['own'],key=lambda i:abs(i/20-a))][0]
    r['slopea']=near(P,a)[C['slopeBeach']]
    q=[p for p in P if p[0]<=(r['tl'] if r['T'] is not None else 4.5)]; r['umax']=max(p[2] for p in q); r['vmax']=max(p[1] for p in q)
    if r['t47'] is None if 't47' in r else True: r['u47']=r['v47']=None
    else: r['u47']=near(P,r['t47'])[2]; r['v47']=near(P,r['t47'])[1]
print(which,'| speed through the water at 0.2 s, when the stick goes over, the most before it is lost, at nose 47')
for z in 'BM':
    for c in ORDER:
        q=[r for r in D if r['cls']==c and r['size']==z]
        if len(q)<3: continue
        print(z,f'{c:11s}',len(q),'u0 %.1f ua %.1f umax %.1f u47 %.1f | v0 %.1f va %.1f vmax %.1f v47 %.1f | own at the stick %.1f, slope there %.0f'%tuple(med([r[k] for r in q]) for k in('u0','ua','umax','u47','v0','va','vmax','v47','Da','slopea')),'| never over 6 through the water:',sum(r['umax']<6 for r in q),'on',len({r['wave'] for r in q if r['umax']<6}),'waves')
    q=[r for r in X if r['T'] is None and r['size']==z]
    # riders still up
    for r in q:
        P=r['P']; r['umax']=max(p[2] for p in P); r['vmax']=max(p[1] for p in P)
    print(z,'still up   ',len(q),'u0 %.1f ua %.1f umax %.1f | v0 %.1f va %.1f vmax %.1f | own at the stick %.1f, slope there %.0f'%tuple(med([r[k] for r in q]) for k in('u0','ua','umax','v0','va','vmax','Da','slopea')),'| never over 6:',sum(r['umax']<6 for r in q),'on',len({r['wave'] for r in q if r['umax']<6}),'waves')
print('\nwave by wave: down of rides, classes, crest speed, pace of the white, the speed needed, speed through the water at 0.2 s, straight surfer down at')
for wv in sorted({r['wave'] for r in X}):
    q=[r for r in X if r['wave']==wv]; d=[r for r in q if r['T'] is not None]; ew=WH.get(wv); pc=ew[1] if ew else None
    c=med([r['c'] for r in d if r.get('c')] or [R[r['key']]['own'][20][1] for r in q if 20 in R[r['key']]['own']])
    s=R.get((*wv,'straight')); T=life(s['end']) if s else None
    need=None if not pc or pc<=1 else (pc*pc+c*c)**.5
    print(wv,f'{len(d):2d} of {len(q)}',dict(collections.Counter(r['cls'] for r in d)),f'| crest {c:.1f} white {pc if pc is None else round(pc,1)} need {need if need is None else round(need,1)} | u0 {med([r["u0"] for r in q]):.1f} umax {med([r["umax"] for r in q]):.1f} | straight {T if T is None else round(T,2)}')
