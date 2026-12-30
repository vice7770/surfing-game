# held.py TAG … : Low held from the stand to the end, the stick thrown on the climb (plansq15.py): with the Snap's button (b), without it (n), with it and the whole way back of the hips (w); how long the surfer is up after the stick, and how far the nose comes round
import sys,os; tags=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
from lib import *
for tag in tags:
    for w,word in(('b','button with the stick'),('n','no button'),('w','button, whole way back')):
        L=[]
        for r in runs(tag,None):
            if not (r.name.startswith('held') and r.name.endswith(' '+w)): continue
            j=np.nonzero(r.c('stick')<-.3)[0]
            if not len(j): continue
            o=int(j[0]); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); k=o+int(np.argmax(r.round[o:max(o+1,min(n,o+90))])); g=r.round[k:n]
            L.append((f'{r.sea}:{r.wave}'+r.name[6:-2],99 if r.fell is None else float(r.fell-r.t[o]),float(r.round[k]),bool((g<=-20).any()) and r.round[k]>=10,bool((g<=-45).any()) and r.round[k]>=10))
        if L: print(f"{tag} {word:24s} {len(L):2d} rides: down within 0.6/1/2 s of the stick {sum(x[1]<.6 for x in L)}/{sum(x[1]<1 for x in L)}/{sum(x[1]<2 for x in L)}, to 20/45 below {sum(x[3] for x in L)}/{sum(x[4] for x in L)} | "+', '.join(f"{x[0]} {'up' if x[1]>9 else f'{x[1]:.2f}'}" for x in L))
