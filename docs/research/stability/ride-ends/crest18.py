from class21 import *
import class21
COLS,R,W=load('out18.pickle')
def c0(w):
    g=R[(*w,'straight')]; return med([g['own'][i][1] for i in g['own'] if .2<=i/20<=1.0])
ws=sorted({k[:3] for k in R}); H=('r2-0.2','l2-0.2+path','p3i-0.2+path')
for lo,hi in((0,5.5),(5.5,5.75),(5.75,6),(6,9)):
    s=[w for w in ws if lo<c0(w)<=hi]; 
    f=lambda hs,t:(sum((life(R[(*w,h)]['end']) or 99)<t for w in s for h in hs),len(s)*len(hs))
    go=[max(R[(*w,'straight')]['p'][i][2] for i in R[(*w,'straight')]['p'] if i<=90) for w in s]
    print(f'crest {lo} to {hi}: {len(s)} waves | turned at 0.2 s, down by 5.1 s %d of %d, by 8 s %d of %d'%(*f(H,5.1),*f(H,8.0)),'| straight by 5.1 s %d of %d, by 8 s %d of %d'%(*f(['straight'],5.1),*f(['straight'],8.0)),'| straight, middle end %.1f s, turned %.1f'%(med([life(R[(*w,'straight')]['end']) or 9 for w in s]),med([life(R[(*w,h)]['end']) or 9 for w in s for h in H])),'| boards that never do 6 m/s going straight',sum(g<6 for g in go))
O=rides('out18.pickle','score2-out18.jsonl','score2-out18.jsonl',lambda h:h in H)
def um(r): 
    P=R[r['key']]['p']; return max(P[i][2] for i in P if i/20<=(r['tl'] if r['T'] is not None else 4.5))
q=[r for r in O if r['T'] is not None and r['T']<5.1]; print('of',len(q),'down by 5.1 s: slow and never over 6 m/s',sum(r['cls']=='slow' and um(r)<6 for r in q),'on',len({r['wave'] for r in q if r['cls']=='slow' and um(r)<6}),'waves; slow with speed before',sum(r['cls']=='slow' and um(r)>=6 for r in q),'on',len({r['wave'] for r in q if r['cls']=='slow' and um(r)>=6}))
COLS2,R2,W2=load('later.pickle'); L=rides('later.pickle','score2-later.jsonl','score2-later.jsonl',lambda h:h.endswith('+path'))
def um2(r):
    P=R2[r['key']]['p']; return max(P[i][2] for i in P if i/20<=(r['tl'] if r['T'] is not None else 4.5))
for z in 'BM':
    q=[r for r in L if r['T'] is not None and r['T']<5.1 and r['size']==z and r['cls']=='slow']; a=[r for r in q if um2(r)<6]; b=[r for r in q if um2(r)>=6]; print('later',z,'slow',len(q),': never got going',len(a),'on',len({r['wave'] for r in a}),'waves; had the speed',len(b),'on',len({r['wave'] for r in b}))
def slow_end(rs,RR):
    n=0
    for r in rs:
        P=RR[r['key']]['p']; q=[P[i][2] for i in P if r['T']-.35<=P[i][0]<=r['T']-.2]; n+=bool(q) and med(q)<4
    return n
for z in 'BM':
    q=[r for r in L if r['T'] is not None and r['T']<5.1 and r['size']==z]; print('later',z,'down by 5.1 s',len(q),'of',sum(r['size']==z for r in L),': under 4 m/s 0.3 s before the end',slow_end(q,R2))
q=[r for r in O if r['T'] is not None]; print('out18 down by 8 s',len(q),'of',len(O),': under 4 m/s',slow_end(q,R)); q=[r for r in q if r['T']<5.1]; print('   by 5.1 s',len(q),':',slow_end(q,R))
