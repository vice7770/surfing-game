# table1.py TAG [back]: step 1's table: by sea kind, speed over the ground when the stick goes out, stance, stick
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; kind=sys.argv[2] if len(sys.argv)>2 else 'low'; split=sys.argv[3] if len(sys.argv)>3 else 'sea'
R=runs(tag); base={}
rows=[]
for r in R:
    n=r.name.split()
    if n[0].startswith('straight'):
        if derive(r): base[(r.sea,r.wave,n[0])]=r
        continue
    if n[0]!=kind: continue
    if not derive(r): continue
    T=float(n[3]); sg=-1 if kind=='low' else 1
    q=turn(r,T,sg)
    if q is None: continue
    q.update(st=n[1],m=n[2],T=T,k='Big' if r.sea[0]=='b' else 'Medium',sp=speedbin(q['v0'])); del q['m']; q['m']=n[2]
    rows.append(q)
print(len(R),'rides,',len(rows),'turns; out of the window:',sum(r.out for r in R))
cols=[('v0','km/h',3.6),('lost1','-1s',3.6),('lost2','-2s',3.6),('bank','body',1),('force','force',1),('roll','deck',1),('rail','rail',1),('deg1','deg1',1),('pull','pull',1),('pull1','p0.96',1),('vp','v@',3.6),('leg','leg',1),('cop','press',1),('load','load',1),('warn','warn',1),('up2','up2',100),('hair','hair',100),('up5','up5',100),('res','bar',1)]
fm={'pull':'%.2f','pull1':'%.2f','load':'%.2f','res':'%.2f','warn':'%.2f'}
print('%-7s %-9s %-10s %-4s %7s'%('sea','speed','stance','stk','wav/rid')+''.join('%7s'%c[1] for c in cols))
order=['tall','crouch','compress','legs0.3','legs0.5','legs0.8','tallQ','compressQ','legs0.3Q']
for k in ('Medium','Big'):
    for sp in ('under 32','32-40','over 40'):
        for m in ('0.5','1'):
            for st in order:
                g=[q for q in rows if (q['k'],q['sp'],q['m'],q['st'])==(k,sp,m,st)]
                if not g: continue
                W=len({(q['sea'],q['wave']) for q in g})
                o='%-7s %-9s %-10s %-4s %7s'%(k,sp,st,'half' if m=='0.5' else 'full','%d/%d'%(W,len(g)))
                for c_,_,f in cols:
                    x=100*sum(q[c_] for q in g)/len(g) if c_ in('up2','up5','hair') else f*bywave(g,c_)[0]
                    o+='%7s'%(fm.get(c_,'%.0f')%x)
                print(o)
