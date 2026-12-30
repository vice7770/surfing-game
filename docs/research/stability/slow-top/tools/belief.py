# belief.py <run,…>: the roll and lean that came against what the balance expected 0.1 and 0.25 s before, by the speed through the water
import os,json,sys,numpy as np,warnings; warnings.simplefilter('ignore')
R=os.environ['RUNS'].rstrip('/')+'/'; D=[]
for run in sys.argv[1].split(','):
    L=[json.loads(l) for l in open(R+run+'.jsonl')]; C=L[0]['columns']; c={k:i for i,k in enumerate(C)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    for d in L:
        if d['kind']!='ride' or d['count']<30: continue
        e=d['count'] if d['fell'] is None else int(round(d['fell']*60)); x=np.array(m[d['at']:d['at']+e],float); g=lambda k:x[:,c[k]]
        for k in range(20,e,3):
            D.append([g('felt')[k]]+[v for a,q in ((6,'6'),(15,'15')) for v in (g('roll')[k]-g('roll')[k-a],g('r'+q)[k]-g('roll')[k-a],g('bank')[k]-g('bank')[k-a],g('l'+q)[k]-g('bank')[k-a])]+[g('part')[k],abs(g('bank')[k]),abs(g('roll')[k])])
D=np.array(D); D=D[~np.isnan(D).any(1)]
print('speed m/s     n share | roll 0.1 s: came (spread) expected (spread) fit | roll 0.25 s | lean 0.1 s | lean 0.25 s     (fit = came per degree expected, r2 of the expectation itself)')
for a,b in ((1,2),(2,3),(3,4),(4,5),(5,6),(6,7),(7,9)):
    q=D[(D[:,0]>=a)&(D[:,0]<b)&(D[:,-2]<30)]
    if len(q)<20: continue
    s=f'{a}-{b} {len(q):8d} {q[:,9].mean():5.2f} |'
    for i in (1,5,3,7):
        cm,ex=q[:,i],q[:,i+1]; s+=f' {np.sqrt((cm**2).mean()):5.1f} {np.sqrt((ex**2).mean()):5.1f} miss {np.sqrt(((cm-ex)**2).mean()):5.1f} fit {(cm*ex).sum()/(ex**2).sum():5.2f} |'
    print(s)
