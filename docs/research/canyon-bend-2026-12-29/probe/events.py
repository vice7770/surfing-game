# events.py <one/size...>: when the old lip comes back with ?lipThrow=steep: the time, the largest share and where
import json,sys,numpy as np
sm=lambda t: (lambda c: c*c*(3-2*c))(np.clip(t,0,1))
for p in sys.argv[1:]:
    L=json.load(open(p+'.json')); x0=L['x0']
    for w in L['waves']:
        rows=[]
        for f in w['frames']:
            W=np.array(f['white'],float); A=np.array([np.nan if v is None else v for v in f['ad']],float); G=np.array(f['g'],float)
            on=np.where((W>=.15)&(np.arange(len(W))+x0>-60)&(np.arange(len(W))+x0<140))[0]
            if not len(on): continue
            a=max(0,on[0]-1); k=slice(a,on[0]+11); s=np.nan_to_num(sm((A[k]-30)/12)*(1-sm((G[k]-.02)/.08))); j=int(s.argmax())
            if s[j]>.05: rows.append((f['t'],a+j+x0,a+1+x0,s[j],A[k][j],G[k][j]))
        # runs
        out=[]; 
        for r in rows:
            if out and r[0]-out[-1][-1][0]<.25: out[-1].append(r)
            else: out.append([r])
        for o in out:
            m=max(o,key=lambda r:r[3]); print(p.split('/')[-1],'wave',w['wave'],f"{o[0][0]:.1f} to {o[-1][0]:.1f} s, most {m[3]:.2f} at {m[0]:.1f} s x {m[1]} (white end {m[2]}), face {m[4]:.0f}, wall {m[5]:.2f}",' '.join(f'{r[3]:.1f}' for r in o)[:80])
