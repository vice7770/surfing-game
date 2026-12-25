"""other20.py: the two sides, and the two ways of holding L2: the report's Crouch turn (L2 from 0.2 s, the stick to one side from 1 to 2 s after the stand), left and right, on the same waves."""
from split20 import *
D=[0,2,4,6,8,10,12,16,20]
NM=[('lean',7,'%+.0f'),('roll',5,'%+.0f'),('nose since',3,'%+.0f'),('feet mm',8,'%+.0f'),('load',10,'%.2f'),('reserve',13,'%.2f'),('speed',2,'%.1f'),('asked',30,'%+.0f')]
for size in('big','medium'):
    R,m=load(size)
    for h in('rep-left+path','rep-right+path','l2-1t+path'):
        K=[k for k in R if k[2]==h]; waves={k[:2] for k in R if k[2]=='rep-left+path'}
        K=[k for k in K if k[:2] in waves]
        if not K: continue
        sg=1
        x=[R[k][26][7] for k in K if 26 in R[k]]; 
        print('%-7s %-16s %d rides, the same waves'%(size,h,len(K)))
        for n,c,f in NM:
            s='   %-11s'%n
            for d in D:
                v=[R[k][20+d][c]-(R[k][20][c] if c==3 else 0) for k in K if 20+d in R[k] and 20 in R[k] and R[k][20+d][c] is not None and (m[k]['fell'] is None or m[k]['fell']>1+d/20)]
                s+=' %6s'%(f%med(v)) if v else '      -'
            print(s)
