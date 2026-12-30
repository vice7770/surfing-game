# whereround.py <tag> [waves] [arm]: WHERE on the wave the turns that come round (nose >= 10 up from above, then 45 below, feet loaded) happen (the coordinator's count; TT: the folder of the runs): share of the face's height and metres to the crest at the throw, at the highest nose and at 45 below
import json,sys,statistics as S
import numpy as np
import os
N=os.environ.get('TT','.')+'/runs/'; tag=sys.argv[1]; waves=(sys.argv[2] if len(sys.argv)>2 else 'b1_5,b2_6,m1_4,m2_6').split(','); want=sys.argv[3] if len(sys.argv)>3 else None
rows=[]
for w in waves:
    R=[];cols=None
    for l in open(N+tag+'-'+w+'.jsonl'):
        try: d=json.loads(l)
        except Exception: continue
        if 'columns' in d: cols=d['columns']
        if d.get('kind')=='ride' and (not want or d['arm']==want): R.append(d)
    a=np.memmap(N+tag+'-'+w+'.f32',dtype=np.float32,mode='r'); a=a[:len(a)//len(cols)*len(cols)].reshape(-1,len(cols)); c={k:i for i,k in enumerate(cols)}
    for r in R:
        if r['name'].split()[0] not in ('nose','time'): continue
        x=a[r['at']:r['at']+r['count']]
        if len(x)<10: continue
        t=x[:,c['t']]; over=np.where(x[:,c['stick']]<-0.1)[0]
        if not len(over): continue
        k=over[0]; fell=r['fell']; e=len(x) if fell is None else max(int(np.searchsorted(t,fell-0.02)),k+1)
        qx,qy,qz,qw=[x[:,c[m]].astype(float) for m in ('qx','qy','qz','qw')]
        nx=2*(qx*qz+qw*qy); nz=1-2*(qx*qx+qy*qy); ab=np.degrees(np.unwrap(np.arctan2(-nz,-nx))); ab-=360*round(ab[k]/360)
        v=ab[k:e]; h=int(np.argmax(v[:72])); j=k+h
        if v[h]<10: continue
        ld=np.nan_to_num(x[j:e,c['load']]); i45=np.where((ab[j:e]<=-45)&(ld>0.2))[0]
        rows.append(dict(w=w,name=r['name'],r45=len(i45)>0,f0=float(x[k,c['face']]),f1=float(x[j,c['face']]),f2=float(x[j+i45[0],c['face']]) if len(i45) else None,a0=float(x[k,c['ahead']]),a1=float(x[j,c['ahead']]),a2=float(x[j+i45[0],c['ahead']]) if len(i45) else None,fm=float(np.nanmax(x[k:e,c['face']])),t45=float(t[j+i45[0]]-t[j]) if len(i45) else None,top=float(v[h]),H=float(x[j,c['faceHeight']]),sp=float(np.hypot(x[j,c['vx']],x[j,c['vz']]))*3.6))
g=[r for r in rows if r['r45']]; m=lambda g,k:(lambda L: round(S.median(L),2) if L else None)([r[k] for r in g if r[k] is not None and r[k]==r[k]])
print(tag,want or '','with a nose up',len(rows),'come to 45 below',len(g))
for name,q in (('come round',g),('do not',[r for r in rows if not r['r45']])):
    print(f"{name:10s} n {len(q)}: share of the wave's height at the throw {m(q,'f0')}, at the highest nose {m(q,'f1')}, at 45 below {m(q,'f2')}, highest reached {m(q,'fm')} | metres in front of the crest {m(q,'a0')} {m(q,'a1')} {m(q,'a2')} | wave {m(q,'H')} m high")
for lo,hi in ((-1,.15),(.15,.3),(.3,.5),(.5,.75),(.75,2)):
    q=[r for r in rows if lo<=r['f1']<hi]; z=[r for r in q if r['r45']]
    print(f"highest nose at {lo}..{hi} of the height: n {len(q)}, come round {len(z)}, within 0.65 s {sum(r['t45']<=.65 for r in z)}, nose {m(z,'top')} up, {m(z,'sp')} km/h")
