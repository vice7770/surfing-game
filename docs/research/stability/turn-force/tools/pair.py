# pair.py RUNA=label RUNB=label [soon] : like hands beside each other; the least of the balance's own parts (margin, 1 - grip used, 1 - knee used) while both still ride, up to .5 s before the earlier fall
import json,os,sys,numpy as np
from statistics import median
B=os.environ['TF']+'/runs/'
def yaw(q,C): x,y,z,w=(q[:,C['q'+c]] for c in 'xyzw'); return np.degrees(np.unwrap(np.arctan2(2*(x*z+w*y),1-2*(x*x+y*y))))
def load(run):
    p=B+run; L=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in L if 'columns' in d); C={k:i for i,k in enumerate(cols)}; W=len(cols); m=np.fromfile(p+'.f32',dtype=np.float32); m=m[:len(m)//W*W].reshape(-1,W); o={}
    for d in L:
        if d['kind']!='ride' or d.get('stand') is None: continue
        q=m[d['at']:d['at']+d['count']]; ph=q[:,C['phase']]; i0=min(len(q)-1,5); e=np.nonzero(ph[i0:]!=ph[i0])[0]; end=i0+int(e[0]) if len(e) else len(q); fell=len(e)>0; q=q[:end]; st=np.abs(q[:,C['stick']])>.05
        o[d['wave'],d['name']]=dict(end=end/60,fell=fell,b=int(np.argmax(st)) if st.any() else None,yaw=yaw(q,C),parts=np.minimum(np.minimum(q[:,C['margin']],1-q[:,C['grip']]),1-q[:,C['knee']]),bank=np.abs(q[:,C['bank']]),cover=d.get('cover') or 0,test=d.get('test'),force=d.get('force'),free=d.get('free'))
    return o
A=[(x.split('=')[1],load(x.split('=')[0])) for x in sys.argv[1:] if '=' in x]; (na,a),(nb,b)=A[0],A[-1]; ks=[k for k in a if k in b]; md=lambda v,f='.0f':format(median(v),f) if len(v)>2 else '-'
def line(name,K):
    if not K: return
    out=[f"{name:22s} {len(K):3d}"]
    for n,o in A:
        v=[o[k] for k in K]; dn=lambda t:sum(x['fell'] and x['end']<t for x in v)
        s=[k for k in K if o[k]['b'] is not None]; af=lambda t:sum(o[k]['fell'] and o[k]['end']-o[k]['b']/60<t for k in s); T=[k for k in s if all(p[k]['b'] is not None and p[k]['end']*60>p[k]['b']+92 for _,p in A)]
        pt=[float(np.nanmin(o[k]['parts'][20:max(24,int(60*min(p[k]['end'] for _,p in A))-30)])) for k in K if min(p[k]['end'] for _,p in A)>1.2]
        out.append(f"{n}: down 2.5/5 {dn(2.5)}/{dn(5)}"+(f", from the stick {af(2.5)}/{af(5)}, nose 1.5 s {md([abs(o[k]['yaw'][o[k]['b']+90]-o[k]['yaw'][o[k]['b']]) for k in T])} ({len(T)})" if s else '')+f", falls at {md([x['end'] for x in v if x['fell']],'.2f')}, parts {md(pt,'.2f')}, covered {sum(x['cover']>.05 for x in v)} most {max(x['cover'] for x in v):.2f} sum {sum(x['cover'] for x in v):.1f}")
    d=[b[k]['end']-a[k]['end'] for k in K if a[k]['fell'] or b[k]['fell']]; out.append(f"pairs: sooner {sum(x<-.25 for x in d)} later {sum(x>.25 for x in d)}, middle {md(d,'+.2f')}"); print(' | '.join(out))
print(na,'force',sum(bool(x['force']) for x in a.values()),'|',nb,'force',sum(bool(x['force']) for x in b.values()),'free',sum(bool(x['free']) for x in b.values()))
line('all',ks)
for w in sorted({k[0] for k in ks}): line(f'wave/take-off {w}',[k for k in ks if k[0]==w])
for g in sorted({k[1].split()[0] for k in ks}):
    G=[k for k in ks if k[1].split()[0]==g]; line(g,G)
    for s in ('tall','crouch','compress'): line('   '+s,[k for k in G if k[1].split()[1]==s])
if any(k[1][-1] in '+-' for k in ks):
    for s in '+-': line('side '+s,[k for k in ks if k[1].endswith(s)])
W=sorted((b[k]['end']-a[k]['end'],k) for k in ks if b[k]['fell'] and b[k]['end']<a[k]['end']-.25); print('sooner:',[(f'{x:+.2f}',k[0],k[1],f"{a[k]['end']:.2f}",b[k]['test']) for x,k in W[:14]])
