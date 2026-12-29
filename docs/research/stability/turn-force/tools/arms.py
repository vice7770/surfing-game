# arms.py TAG [by=arm,H,st] [kind words...]: the same turn under several settings (names "lift stance stick T arm hold"): turning and falls side by side
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag=sys.argv[1]; by=(sys.argv[2] if len(sys.argv)>2 else 'arm,H').split(','); want=sys.argv[3:]
rows=[]
for r in runs(tag):
    n=r.name.split()
    if len(n)<6 or not derive(r): continue
    T=float(n[3]); q=turn(r,T,1 if n[0]=='back' else -1)
    if q is None: continue
    q.update(kind=n[0],st=n[1],m=n[2],T=n[3],arm=n[4],H=n[5],k='Big' if r.sea[0]=='b' else 'Medium',sp=speedbin(q['v0']),name=r.name)
    if all(w in (r.name,q['k'],q['sp'],q['st'],q['arm'],q['m'],q['H'],q['T']) or w in r.name for w in want): rows.append(q)
cols=[('v0','km/h',3.6),('lost1','-1s',3.6),('lost2','-2s',3.6),('bank','body',1),('force','force',1),('roll','deck',1),('rail','rail',1),('deg1','deg1',1),('deg','deg',1),('pull','pull',1),('pull1','p0.96',1),('vp','v@',3.6),('leg','leg',1),('cop','press',1),('load','load',1),('warn','warn',1),('up1','up1',100),('up2','up2',100),('hair','hair',100),('up5','up5',100),('res','bar',1)]
fm={'pull':'%.2f','pull1':'%.2f','load':'%.2f','res':'%.2f','warn':'%.2f'}
print('%-34s %7s'%(' '.join(['sea']+by),'wav/rid')+''.join('%6s'%c[1] for c in cols))
def key(q): return tuple([q['k']]+[q[b] for b in by])
for k in sorted({key(q) for q in rows},key=lambda x:(x[0]!='Medium',)+tuple(map(str,x[1:]))):
    g=[q for q in rows if key(q)==k]; W=len({(q['sea'],q['wave']) for q in g}); o='%-34s %7s'%(' '.join(map(str,k)),'%d/%d'%(W,len(g)))
    for c_,_,f in cols:
        x=100*sum(q[c_] for q in g)/len(g) if c_[:2]=='up' or c_=='hair' else f*bywave(g,c_)[0]
        o+='%6s'%(fm.get(c_,'%.0f')%x)
    print(o)
