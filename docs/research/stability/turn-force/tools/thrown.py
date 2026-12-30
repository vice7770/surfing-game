# thrown.py RUN=label … : the line from where the feet press to the body's middle against the way their force points, deg, + inward: the body falls in while the line lies further over than the force
import json,os,sys,numpy as np
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'short.py')).read().split("for x in sys.argv[1:]:")[0])
D=180/np.pi
for x in sys.argv[1:]:
    run,n=x.split('='); p=B+run; L=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in L if 'columns' in d); C={k:i for i,k in enumerate(cols)}; W=len(cols); m=np.fromfile(p+'.f32',dtype=np.float32); m=m[:len(m)//W*W].reshape(-1,W); R=[]
    for d in L:
        if d['kind']!='ride' or d.get('stand') is None: continue
        q=m[d['at']:d['at']+d['count']]; s=q[:,C['stick']]; on=np.abs(s)>.05
        if not on.any(): continue
        b=int(np.argmax(on))
        if abs(s[min(len(q)-1,b+15)])<.98: continue
        sg=np.sign(s[b+15]); e=b+12
        while e<len(q) and s[e]*sg>.9: e+=1
        ph=q[:,C['phase']]; f=np.nonzero(ph[b:]!=ph[b])[0]; e=min(e,b+int(f[0]) if len(f) else len(q)); g=-sg
        X,Y,Z,Wq=(q[:,C['q'+c]] for c in 'xyzw'); ax,az=1-2*(Y*Y+Z*Z),2*(X*Z-Wq*Y); h=np.hypot(ax,az); ax,az=ax/h,az/h
        F=lambda k:np.convolve(k,np.ones(5)/5,'same'); fa=np.degrees(np.arctan2(F(q[:,C['fx']]*ax+q[:,C['fz']]*az),F(q[:,C['fy']])))*g
        ln=np.degrees(np.arctan2((q[:,C['bx']]-q[:,C['px']])*ax+(q[:,C['bz']]-q[:,C['pz']])*az,q[:,C['by']]-q[:,C['py']]))*g
        F9=lambda k:np.convolve(k,np.ones(9)/9,'same'); al=(np.gradient(F9(q[:,C['vx']]))*ax+np.gradient(F9(q[:,C['vz']]))*az)*60*g; av=np.gradient(F9(q[:,C['vy']]))*60; tn=np.degrees(np.arctan2(al,9.81+av)); om=np.abs(q[:,C['turn']]); ov=np.degrees(np.arctan(om/D*q[:,C['speed' if 'speed' in C else 'through']]/9.81))
        R.append(dict(tn=tn,ov=ov,om=om,q=q,b=b,e=e,g=g,fa=fa,ln=ln,bank=q[:,C['bank']]*g,rate=np.gradient(q[:,C['bank']]*g)*60,plr=q[:,C['planRate']]*g,pull=np.abs(q[:,C['fx']]*ax+q[:,C['fz']]*az)/(np.abs(q[:,C['fy']])+1)))
    print(n,len(R))
    for t in (.3,.5,.6,.7,.8,.9,1.0,1.1,1.2):
        r=[(o,o['b']+int(t*60)) for o in R if o['b']+int(t*60)<o['e']-3]
        if len(r)<4: break
        v=lambda k,f='.0f':format(float(np.median([o[k][i] for o,i in r])),f); print(f"  {t:.1f} s {len(r):3d}: body {v('bank')} line from the feet {v('ln')} force {v('fa')} | in by {np.median([o['ln'][i]-o['fa'][i] for o,i in r]):+.0f} | the board drawn in {v('tn')} deg (by its turn {v('ov')}, {v('om')} deg/s), line past it {np.median([o['ln'][i]-o['tn'][i] for o,i in r]):+.0f} | lean rate {v('rate')} plan's {v('plr')} deg/s")
