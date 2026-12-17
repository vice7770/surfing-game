"""firstcount.py <T stick order, s> <prefix> <arm> <arm> ...: my first-turn runs <prefix>_<arm>h and c, the arm `none` first: falls by 1, 2 and 4 s after the order, and where both are up the nose and the surfer's own way round at 0.6, 1.0 and 1.5 s"""
import json,glob,sys
from statistics import median
R=''
T=float(sys.argv[1]); P=sys.argv[2]; arms=sys.argv[3:]
def load(n):
    o={}
    for t in 'hc':
        for f in glob.glob(f'{R}{P}_{n}{t}/*/*/big_s*.jsonl'):
            g=f.split('/')[-2]; s=t+f.split('_s')[-1][:-6]
            for l in open(f):
                if l.startswith('{"kind":"ride"'): d=json.loads(l); o.setdefault((g,s,d['script'],d['wave']),{})['r']=d
                elif l.startswith('{"kind":"summary"'): d=json.loads(l); o.setdefault((g,s,d['script'],d['wave']),{})['f']=d.get('fellAfterStand')
    return {k:v for k,v in o.items() if 'r' in v}
A={a:load(a) for a in arms}; base=A[arms[0]]; i0=round(T*60)
up=lambda x,t: x.get('f') is None or x['f']>t
def way(d,key,dt):
    h=d['r'].get(key); i=i0+round(dt*60)
    if not h or i>=len(h) or h[i] is None or h[i0] is None: return None
    s=d['r']['st'][min(len(d['r']['st'])-1,i0+3)] or 1
    v=(h[i]-h[i0]+180)%360-180
    return v if s>0 else -v
for g in ('K','N','T1'):
    K=[k for k in base if k[0]==g and up(base[k],T+0.02) and len(base[k]['r']['v'])>i0 and all(k in A[a] for a in arms)]
    if not K: continue
    print({'K':'Crouch','N':'standing tall','T1':'Compress'}[g],len(K),'starts; speed at the order median %.1f'%median(base[k]['r']['v'][i0] for k in K))
    for a in arms:
        D=A[a]; both=[k for k in K if up(base[k],T+1.6) and up(D[k],T+1.6)]
        new=[k for k in K if up(base[k],T+2) and not up(D[k],T+2)]; won=[k for k in K if not up(base[k],T+2) and up(D[k],T+2)]
        s=' '.join('%4.0f'%median([x for x in (way(D[k],'h',t) for k in both) if x is not None]) for t in (0.6,1.0,1.5)) if both else '-'
        sb=' '.join('%4.0f'%median([x for x in (way(base[k],'h',t) for k in both) if x is not None]) for t in (0.6,1.0,1.5)) if both else '-'
        lean=[max(abs(x) for x in D[k]['r']['b'][i0:i0+36]) for k in both]
        print(f'   {a:6s} down by +1 +2 +4 s',' '.join('%3d'%sum(not up(D[k],T+t) for k in K) for t in (1,2,4)),'| new falls by +2 s',len(new),'saved',len(won),f'| nose at 0.6 1.0 1.5 s {s}  (nothing {sb}; {len(both)} both up)')
