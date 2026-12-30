# turned.py RUN=label … : the first turn of like hands: nose round .5, 1, 1.5 and 2 s after the stick over the pairs still up in all, with the lean, the speed, and how long before their fall that is; then each run by itself
import os,sys; args=sys.argv[1:]; sys.argv=['x']
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'pair.py')).read().split("A=[(x.split")[0]; src=src.replace("cover=d.get('cover')","v=np.hypot(q[:,C['vx']],q[:,C['vz']]),cover=d.get('cover')"); exec(src)
A=[(x.split('=')[1],load(x.split('=')[0])) for x in args]; ks=[k for k in A[0][1] if all(k in o and o[k]['b'] is not None for _,o in A)]; md=lambda v,f='.0f':format(median(v),f) if len(v)>2 else '-'
for t in (.5,.75,1,1.25,1.5):
    n=int(t*60); K=[k for k in ks if all(o[k]['end']*60>o[k]['b']+n+2 for _,o in A)]
    print(f"{t} s, {len(K)} of {len(ks)}: "+' | '.join(f"{nm} nose {md([abs(o[k]['yaw'][o[k]['b']+n]-o[k]['yaw'][o[k]['b']]) for k in K])} lean {md([o[k]['bank'][o[k]['b']+n] for k in K])} {md([o[k]['v'][o[k]['b']+n] for k in K],'.1f')} m/s, {md([o[k]['end']-(o[k]['b']+n)/60 for k in K],'.2f')} s before the end" for nm,o in A))
for nm,o in A:
    v=[o[k] for k in ks]; print(nm,'most degrees round before the fall',md([float(np.abs(x['yaw'][x['b']:]-x['yaw'][x['b']]).max()) for x in v]),'; 45 degrees round and still up half a second later',sum(bool(len(w:=np.nonzero(np.abs(x['yaw'][x['b']:]-x['yaw'][x['b']])>=45)[0])) and x['end']*60>x['b']+int(w[0])+30 for x in v),'of',len(v),'; best .85 s',md([float(np.abs(x['yaw'][x['b']+51:]-x['yaw'][x['b']:-51]).max()) for x in v if len(x['yaw'])>x['b']+55]))
