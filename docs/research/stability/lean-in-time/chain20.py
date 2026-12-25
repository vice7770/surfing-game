from base import *
NM=[('asked',30,'%.0f'),('lean',7,'%.0f'),('roll',5,'%.0f'),('rail',None,'%.0f'),('nose',3,'%+.0f'),('feet mm',8,'%.0f'),('load',10,'%.2f'),('reserve',13,'%.2f'),('share',29,'%.2f'),('height',28,'%.2f'),('speed',2,'%.1f'),('water tilt',-1,'%+.0f')]
D=[0,1,2,3,4,6,8,10,12,16,20]
for size in('big','medium'):
    R,m=load(size)
    for at in('0.2','0.5','1'):
        A=round(float(at)*20)
        for stance in('nothing held','R2','L2','pump'):
            hands=[h%at for h in STANCES[stance]]; W={}
            for k in R:
                if k[2] not in hands or A not in R[k]: continue
                for d in D:
                    p=R[k].get(A+d)
                    if p is None: continue
                    for n,c,f in NM:
                        v=tilt(p) if c==-1 else p[5]-tilt(p) if c is None else p[c]-(R[k][A][3] if n=='nose' else 0) if p[c] is not None else None
                        if v is not None: W.setdefault((n,d),{}).setdefault(k[:2],[]).append(v)
            if not W: continue
            print(f'== {size}, {stance}, stick at {at} s ({len(W[("lean",0)])} waves); s after the stick: '+' '.join('%5.2f'%(d/20) for d in D))
            for n,c,f in NM: print('   %-10s'%n+' '*52+' '.join('%5s'%(f%med([med(x) for x in W[(n,d)].values()])) if (n,d) in W else '    -' for d in D))
