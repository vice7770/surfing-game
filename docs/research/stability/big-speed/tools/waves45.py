"""Per wave from the usual start: the highest number in the first 3 s and after 4 s, over the stored rides of the nearer-start work (rows each 0.2 s) and my own; the wave's height at the stand from my rides."""
import sys,json,glob,collections; STORED,MINE,T=sys.argv[1:4]; sys.path.insert(0,T)
import numpy as np, budget as B
first=collections.defaultdict(list); late=collections.defaultdict(list); stand={}; H={}
for f in sorted(glob.glob(STORED+'/r/*.jsonl')+glob.glob(STORED+'/near.*.jsonl')+glob.glob(STORED+'/med.*.jsonl')):
    c={}
    for l in open(f):
        d=json.loads(l)
        if not isinstance(d,dict): continue
        if d['kind']=='control': c=d
        else:
            s=c['starts'][d['start']] if 'start' in d else None
            if s and s['x']==105:
                k=(c['swell'][0]+str(c['seed']),d['wave'])
                if d['kind']=='stand': stand[k]=d['at']
                if d['kind']=='p' and d['p'][3] is not None: (first if d['p'][0]<=3 else late if d['p'][0]>4 else {}).setdefault(k,[]).append((3.6*d['p'][3],d['p'][0],d['hand'])) if (d['p'][0]<=3 or d['p'][0]>4) else None
for f in glob.glob(MINE+'/*.jsonl'):
    if any(x in f for x in ('hard-','again-','late13-','straight','old-')): continue
    for r in B.load([f])[0]:
        if '@' in r.name: continue
        k=(r.sea,r.wave); v=3.6*np.hypot(r['vx'],r['vz'])[:r.end]; t=r.since[:r.end]; H.setdefault(k,r['crestY'][r.k0]-r['footY'][r.k0]); stand.setdefault(k,r.stand)
        for D,m in ((first,(t>=0)&(t<=3)),(late,t>4)):
            if m.any(): i=np.flatnonzero(m)[np.argmax(v[m])]; D[k].append((v[i],t[i],r.name))
rows=[]
for k in sorted(set(first)|set(late)):
    a=max(first.get(k,[(0,0,'')])); b=max(late.get(k,[(0,0,'')])); rows.append((k,a[0],b[0])); print(k,'stand %.1f'%stand.get(k,0),'height %.2f'%H.get(k,np.nan),'first drop %.1f at %.1f %s'%a,'| after 4 s %.1f at %.1f %s'%b)
for s in 'bm':
    q=[r for r in rows if r[0][0][0]==s]; m=[r for r in q if r[2]>0]
    print('Big' if s=='b' else 'Medium',len(q),'waves; first drop over 40/45/50:',[sum(r[1]>x for r in q) for x in (40,45,50)],'; ridden past 4 s:',len(m),'over 40/45/50:',[sum(r[2]>x for r in m) for x in (40,45,50)],'; either over 45:',sum(max(r[1:])>45 for r in q),'over 50:',sum(max(r[1:])>50 for r in q))
