# pooled.py "TAG=ARM[~word]" … : the same 42 hands over the four waves, all games in one table, and pair by pair against the last one
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
from feet import frame3
WS=[('b1','5'),('b2','6'),('m1','4'),('m2','6')]
def got(x):
    tag,arm=x.split('='); arm,_,w=arm.partition('~'); o={}
    for r in runs(tag,sorted({s for s,_ in WS})):
        if (r.sea,str(r.wave)) not in WS or r.name.startswith('trunk') or r.arm!=arm or (w and not r.name.endswith(' '+w)): continue
        n=r.name[:-len(w)-1] if w else r.name; d=more(look(r),r); d['lost']=r.fell
        if d['thrown']:
            i=int(np.searchsorted(r.t,d['over']-1e-3)); g=np.linalg.norm([r.c('v'+q) for q in 'xyz'],axis=0)*3.6; m=len(g) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); k=i+int(round((d.get('topt') or 0)*60)); d['v']=[float(g[min(m-1,j)]) for j in(i,k,k+30)]; d['sn']=float(np.nanmax(r.seen[i:min(m,i+90)])) if m>i else None
        o[r.sea,r.wave,n]=d
    return o
G={x:got(x) for x in a}
def alive(d): return 99 if d['lost'] is None else d['lost']-d['over']
for x,o in G.items():
    H=[d for d in o.values() if d['thrown']]; C=[d for d in H if d['c45'] is not None]; up=lambda s:sum(d['lost'] is None or d['lost']-d['over']-(d.get('topt') or 0)-d['c45']>=s for d in C)
    q=lambda L,k:F(mid([d[k] for d in L if d.get(k) is not None]),2 if k=='c45' else 0); t=sorted(d['c45'] for d in C)
    print(f"{x:20s} {len(o)} hands, thrown {len(H)} | 20/45 {sum(d['c20'] is not None for d in H)}/{len(C)} | to 45 low/mid/high {F(t[len(t)//10],2)}/{q(C,'c45')}/{F(t[-1-len(t)//10],2)}, in 0.65 s or less {sum(v<=.65 for v in t)}, 1 s or less {sum(v<=1 for v in t)} | of the 45ers up 0.5/1 s on {up(.5)}/{up(1)} | down 1/2 s {sum(alive(d)<=1 for d in H)}/{sum(alive(d)<=2 for d in H)} | before the throw lost {len(o)-len(H)} | quickest: all {q(H,'rate')}, 45ers {q(C,'rate')} | 45ers: highest {q(C,'top')} above {q(C,'sn')} seen, km/h {' > '.join(F(mid([d['v'][j] for d in C])) for j in range(3))}")
last=G[a[-1]]
for x,o in list(G.items())[:-1]:
    K=[k for k in o if k in last]; c=lambda d,k='c45':d['thrown'] and d.get(k) is not None
    print(f"{x} -> {a[-1]}: {len(K)} pairs; 45 both {sum(c(o[k]) and c(last[k]) for k in K)}, only old {sum(c(o[k]) and not c(last[k]) for k in K)}, only new {sum(c(last[k]) and not c(o[k]) for k in K)}; falls sooner 0.25 s {sum((last[k]['lost'] or 9)-(o[k]['lost'] or 9)<=-.25 for k in K)}, later {sum((last[k]['lost'] or 9)-(o[k]['lost'] or 9)>=.25 for k in K)}")
if len(a)>1:
    for x,o in G.items(): print(x,'never lost',sum(d['lost'] is None for d in o.values()),'middle of the falls',F(mid([d['lost'] for d in o.values() if d['lost'] is not None]),2),'s after the stand; falls within 2 s of the stand',sum(d['lost'] is not None and d['lost']<2 for d in o.values()))
