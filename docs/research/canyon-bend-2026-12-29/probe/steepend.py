# at the white's front end: how steep is the face there, second by second, without (a) and with the wall (ad); g = wall share
import json,sys,numpy as np
ang='ad' if sys.argv[1]=='wall' else 'a'
for p in sys.argv[2:]:
    L=json.load(open(p+'.json')); x0=L['x0']
    for w in L['waves']:
        row=[]
        for f in w['frames']:
            if abs(f["t"]*2-round(f["t"]*2))>.0501 or f['t']<0 or f['t']>13: continue
            W=np.array(f['white'],float); A=np.array([np.nan if v is None else v for v in f[ang]],float); G=np.array(f['g'],float)
            on=np.where((W>=.15)&(np.arange(len(W))+x0>-45)&(np.arange(len(W))+x0<125))[0]
            if not len(on): row.append('  -  '); continue
            i=on[0]; k=slice(max(0,i-1),i+7); row.append(f"{np.nanmax(A[k]):2.0f}{'*' if np.nanmax(G[k])>.02 else ' '}{i+x0:3d}")
        print(p.split('/')[-1],w['wave'],' '.join(row))
