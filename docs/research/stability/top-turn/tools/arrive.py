# arrive.py TAG FACES FOLDER: who comes to the wave's steep part: a face of 40 degrees or more where the surfer is along the wave, the crest 7 m behind or less, on their feet, 5 m/s or more through the water. FACES: b2=L2,b3=L3 (faces.ts files); FOLDER: the recorded seas
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict
F=dict(x.split('=') for x in sys.argv[2].split(',')); ST={}; SX={}; D=defaultdict(list); each=len(sys.argv)>4
for sea,tag in F.items():
    for l in open(B+'runs/faces-'+tag+'.jsonl'):
        o=json.loads(l); ST[sea,o['wave'],round(o['t'],1)]={c[0]:c for c in o['cells']}
for r in runs(sys.argv[1],list(F)):
    if (r.sea,r.wave) not in SX: SX[r.sea,r.wave]=json.load(open(f'{sys.argv[3]}/{r.sea}/w{r.wave}.json'))['startX']
    if r.fell is None and r.t[-1]<8: continue   # a trunk, cut where its branches begin
    hit=None; steep=0
    for i in range(0,len(r.t),3):
        C=ST.get((r.sea,r.wave,round(round(r.t[i]*2)/2,1))); c=C and C.get(round(-(r.c('x')[i]-SX[r.sea,r.wave])))
        if not c or not 0<=r.c('ahead')[i]<=7: continue
        steep=max(steep,c[3])
        if hit is None and c[3]>=40 and r.c('through')[i]>=5: hit=i
    D[r.sea,r.wave,r.arm].append((r,hit,steep))
for k in sorted(D):
    L=D[k]; H=[(r,i) for r,i,_ in L if i is not None]
    print('%s wave %d %-5s: %d rides, up at 5 s %d, 7 s %d, 9 s %d | steepest face met with the crest 7 m behind or less: middle %.0f, most %.0f deg | at 40 deg or more: %d'%(*k,len(L),*(sum(r.fell is None or r.fell>=s for r,_,_ in L) for s in(5,7,9)),mid([s for _,_,s in L]),max(s for _,_,s in L),len(H)))
    if each:
        for r,i in H: print('     ',r.name,'at %.2f s: above %.0f seen %.0f, %.1f m before, face %.2f, %.1f m/s, lean %.0f, %.0f m along; fell %s'%(r.t[i],r.round[i],r.seen[i],r.c('ahead')[i],r.c('face')[i],r.c('through')[i],r.c('bank')[i],-(r.c('x')[i]-SX[r.sea,r.wave]),r.fell))
