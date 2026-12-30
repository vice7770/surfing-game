# toldheld.py TAG WORD … : Low held from the stand to the end, button and stick together: how long the surfer is up after the stick, by share told
import sys,os; tag,words=sys.argv[1],sys.argv[2:]; sys.path.insert(0,'.'); sys.argv=['x']
from lib import *
R=list(runs(tag,None))
for t in ('n','b'):
    for w in words:
        L=[]
        for r in R:
            if not (r.name.startswith('held') and r.name.endswith(f' {t} {w}')): continue
            j=np.nonzero(r.c('stick')<-.3)[0]
            if not len(j): continue
            o=int(j[0]); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); k=o+int(np.argmax(r.round[o:max(o+1,min(n,o+90))])); g=r.round[k:n]
            L.append((f'{r.sea}:{r.wave} {r.name.split()[2]}',99 if r.fell is None else float(r.fell-r.t[o]),bool((g<=-20).any()),bool((g<=-45).any()),float(r.round[o:min(n,o+60)].max()-r.round[o:min(n,o+60)].min()) if n>o+2 else 0, next((float(r.t[i]-r.t[o]) for i in range(o,n) if r.round[i]<=-45),None)))
        L.sort()
        if L: print(f"{'button and stick' if t=='b' else 'no button':17s} {w:5s} {len(L)} rides: down within 1 / 1.7 / 2 s {sum(x[1]<1 for x in L)}/{sum(x[1]<=1.75 for x in L)}/{sum(x[1]<2 for x in L)}, to 20/45 below {sum(x[2] for x in L)}/{sum(x[3] for x in L)}, middle up {sorted(x[1] for x in L)[len(L)//2]:.2f} s, stick to 45 below {' '.join('-' if x[5] is None else f'{x[5]:.2f}' for x in L)} | up "+' '.join('up' if x[1]>9 else f'{x[1]:.2f}' for x in L))
print('waves and the stick at:',' '.join(x[0] for x in L))
