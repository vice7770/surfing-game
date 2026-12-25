"""moment21.py: in the first turn on Big, what the feet hold (the pressure point's place times the load, in m x body weights) and how much they carry; falls against the hands that ride on from the same waves"""
from class21 import *
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); COLS,R,W=load('next11.pickle')
B=[r for r in X if r['size']=='B']; F=[r for r in B if r['T'] is not None and r['cls']=='first turn']; wv=collections.Counter(r['wave'] for r in F); U=[r for r in B if r['T'] is None and r['wave'] in wv]
def turn(r,cut):
    P=[R[r['key']]['p'][i] for i in sorted(R[r['key']]['p'])]; a=r['at']; e=(r['T']-cut) if r['T'] is not None else a+1.9
    return [p for p in P if a<=p[0]<=min(e,a+1.9) and p[7]>=20]
def show(name,Q,cut):
    v=[]
    for r in Q:
        q=turn(r,cut)
        if len(q)<4: continue
        m=[p[9]/1000*p[10] for p in q]; l=[p[10] for p in q]; v.append((max(m),med(m),min(l),max(l),max(p[9] for p in q),max(p[7] for p in q),max(p[2] for p in q)))
    print(f'{name:36s} {len(v):3d} | moment: most {med([x[0] for x in v]):.3f}, middle {med([x[1] for x in v]):.3f} | load: least {med([x[2] for x in v]):.2f} (a quarter under {quant([x[2] for x in v],.25):.2f}, over {quant([x[2] for x in v],.75):.2f}), most {med([x[3] for x in v]):.2f} | pressure place at most {med([x[4] for x in v]):.0f} mm | most lean {med([x[5] for x in v]):.0f} | through {med([x[6] for x in v]):.1f}')
for cut in(.15,.2,.3): show(f'fall, up to {cut} s before the end',F,cut)
show('ride on, same waves',U,0)
print('by wave: fall (0.2 s cut) | ride on:  moment most, load least, place most, lean')
for w in sorted(wv):
    f=[turn(r,.2) for r in F if r['wave']==w]; u=[turn(r,0) for r in U if r['wave']==w]; f=[q for q in f if len(q)>=4]; u=[q for q in u if len(q)>=4]
    g=lambda s:'%d: %.3f %.2f %.0f %.0f'%(len(s),med([max(p[9]/1000*p[10] for p in q) for q in s]),med([min(p[10] for p in q) for q in s]),med([max(p[9] for p in q) for q in s]),med([max(p[7] for p in q) for q in s])) if s else '0'
    print(' ',w,g(f),'|',g(u))
# by the hand
print('by hand on these waves: falls in the first turn of rides'); hs=collections.defaultdict(lambda:[0,0])
for r in B:
    if r['wave'] in wv and wv[r['wave']]>=6: h=r['hand'].replace('+path',''); hs[h][1]+=1; hs[h][0]+=r['T'] is not None and r['cls']=='first turn'
print('  ',', '.join(f'{h} {a}/{b}' for h,(a,b) in sorted(hs.items(),key=lambda x:x[1][0])))
# the load of the board's ring: the swing's period, survivors and fallers alike
def swing(r):
    P=[R[r['key']]['p'][i] for i in sorted(R[r['key']]['p'])]; a=r['at']; q=[p for p in P if a-.2<=p[0]<=a+1.9]; l=[p[10] for p in q]; ex=[i for i in range(1,len(l)-1) if (l[i]-l[i-1])*(l[i+1]-l[i])<0 and abs(l[i]-1)>.12]
    return None if len(ex)<3 else med([2*(q[b][0]-q[a][0]) for a,b in zip(ex,ex[1:])])
print('period of the load swing in the turn: %.2f s'%med([swing(r) for r in F+U]))
