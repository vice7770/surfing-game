"""push21.py: what the water takes from the board at each speed, how steep the wave is and where, and whether that carries a surfer who keeps beside the white"""
from base21 import *
import sys,collections
G=9.81
src=[load(f) for f in('next11.pickle','later.pickle','out18.pickle')]
# 1. the drag, from rows with little lean, no white, nose along the travel: the slope's push less what the speed gains, over 0.2 s
bins=collections.defaultdict(list); lean=collections.defaultdict(list); seenride=set()
for COLS,R,W in src:
    for k,g in R.items():
        if k[3] not in('straight','r2-0.2','l2-0.2+path','l2-1+path','l2-1.5+path','p3i-0.2+path','r2-1','l2-0.5+path'): continue
        I=sorted(g['p']); P=g['p']; T=life(g['end']) or 99
        for i in I:
            if i%4 or i/20<.6 or i+4 not in P or i/20+.2>T-.5: continue
            a,b=P[i],P[i+4]; q=[P[j] for j in range(i,i+5) if j in P]
            if len(q)<5 or max((p[19] or 0) for p in q)>.02: continue
            dv=(b[2]-a[2])/(b[0]-a[0]); sl=st.mean(G*sin(radians(under(p))) for p in q); u=st.mean(p[2] for p in q); L=st.mean(abs(p[7]) for p in q)
            d=sl-dv; key=round(u); (bins if L<10 else lean)[(k[0],key) if L<10 else (int(min(L,49)//10)*10,key)].append(d)
print('taken by the water, m/s each second (through the water, lean under 10):')
for z in 'BM': print('  ',z,' '.join(f"{v}: {med(bins[(z,v)]):.2f} ({len(bins[(z,v)])})" for v in range(2,14) if len(bins[(z,v)])>20))
print('with lean:'); 
for l in(10,20,30,40): print('  ',l,'to',l+10,' '.join(f"{v}: {med(lean[(l,v)]):.2f} ({len(lean[(l,v)])})" for v in range(3,14) if len(lean[(l,v)])>20))
# 2. the wall: the steepest metre in front of the crest, how far in front, by time, at the surfer's place and further along
WALL=[-10,0,5,10,15,20]
for name,(COLS,R,W) in zip(('next11','later','out18'),src):
    for z in 'BM':
        out=[]
        for t in(.5,1,1.5,2,2.5,3,4):
            s=[];h=[];d=[]; s2=[]
            for wv in W:
                if wv[0]!=z or 'w' not in W[wv]: continue
                r=W[wv]['w'].get(t)
                if not r: continue
                for j in(1,2,3):
                    c=r[j]
                    if c and c[0] is not None and not (c[3] and c[3]>.15): s.append(c[0]); d.append(c[1]); h.append(c[2])
            if len(s)>4: out.append(f"{t}s {med(s):.0f}° ({quant(s,.25):.0f} to {quant(s,.75):.0f}) {med(d):.1f} m ahead, {med(h):.1f} m high")
        if out: print(name,z,'steepest part 0 to 10 m along, unbroken:',' | '.join(out))
