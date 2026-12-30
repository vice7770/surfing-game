# room.py FILES -- "HAND"… : how much wall there is above the board as the foot comes under it, how long the way to the crest lasts, when the shoulders and the hips are over, all from the wall's foot
import json,sys,numpy as np
i=sys.argv.index('--'); F,H=sys.argv[1:i],sys.argv[i+1:]
for f in F:
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r')
    for d in L[1:]:
        if d.get('name') not in H: continue
        x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t'); k0=np.where(c('snap')>.05)[0][0]; k=k0+int(np.where(c('tilt')[k0:]>=20)[0][0]); e=min(len(t)-1,k+40); fc=c('face'); top=k+int(np.argmax(fc[k:e])); near=next((j for j in range(k,e) if fc[j]>=.9),None)
        th=next(j for j in range(k0,len(t)) if c('stick')[j]<-.5); sh=c('shoulders'); stop=next((j for j in range(th,e) if sh[j]>=50),None)
        print(f"{d['name'][4:]:26s} wave {np.max(c('faceHeight')[k:k+15]):.2f} m, crest column {c('crest')[k]:.2f}; board {c('y')[k]:.2f} at the foot, {c('y')[k:e].max():.2f} most: climbs {c('y')[k:e].max()-c('y')[k]:.2f} m; place .9 at {'+%.2f'%(t[near]-t[k]) if near else '-'}, highest place {fc[top]:.2f} at +{t[top]-t[k]:.2f}; throw at {t[th]-t[k]:+.2f}, shoulders 50 over at {'%+.2f'%(t[stop]-t[k]) if stop else '-'}; to the crest's height left at the foot {(1-fc[k])*np.max(c('faceHeight')[k:k+15]):.2f} m")
