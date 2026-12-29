# share.py <one...>: with ?lipThrow=steep, how much lip is left at the white's front end (from it to 10 m behind), by the steepest face measured in my recordings (0.25 m steps: a little steeper than the game's own reading)
import json,sys,numpy as np
sm=lambda t: (lambda c: c*c*(3-2*c))(np.clip(t,0,1))
for wall in (True,False):
    print('with the wall, the pieces take the lip where the wall is' if wall else 'without the wall'); 
    for p in sys.argv[1:]:
        L=json.load(open(p+'.json')); x0=L['x0']; tot=0; some=0; half=0; best=0; jump=0; waves=len(L['waves']); mx=[]
        for w in L['waves']:
            prev=None; m=0
            for f in w['frames']:
                W=np.array(f['white'],float); A=np.array([np.nan if v is None else v for v in f['ad' if wall else 'a']],float); G=np.array(f['g'],float)
                on=np.where((W>=.15)&(np.arange(len(W))+x0>-60)&(np.arange(len(W))+x0<140))[0]
                if not len(on): prev=None; continue
                k=slice(max(0,on[0]-1),on[0]+11); s=sm((A[k]-30)/12); 
                if wall: s=s*(1-sm((G[k]-.02)/.08))
                s=np.nan_to_num(s); v=s.max(); m=max(m,v); tot+=1; some+=v>.05; half+=v>.5
                if prev is not None: jump=max(jump,abs(v-prev))
                prev=v
            mx.append(m)
        print(f"  {p.split('/')[-1]:12s} {waves} waves, {tot} moments of 0.1 s: any lip (over 5 %) in {some/max(1,tot)*100:4.1f} %, over half of it in {half/max(1,tot)*100:4.1f} %; most per wave", ' '.join(f'{v:.2f}' for v in mx), f' biggest change in 0.1 s {jump:.2f}')
