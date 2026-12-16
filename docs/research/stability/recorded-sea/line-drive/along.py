"""along.py: how fast the rides of 6 and of 10 s or more go along the wave, on the 16 s seas (l5 plain, l7 steep)."""
import json,statistics as st,math
for root,arm in(('l5','zero'),('l5','H1'),('l5','H1k'),('l7','H1'),('l7','H1k')):
    g=[];e=[];lo=[];n=0
    for s in(4,2):
        R={};E={}
        for l in open(f'runs/{root}/{arm}/V/big_s{s}.jsonl'):
            d=json.loads(l); k=(d.get('wave'),d.get('script'))
            if d['kind']=='ride': R[k]=d
            elif d['kind']=='summary': E[k]=d
        for k,r in R.items():
            f=E[k].get('fellAfterStand'); f=99 if f is None else f
            x=r['px']; w=-1 if k[1].endswith('R') else 1
            if f>=6 and len(x)>360: e.append(w*(x[360]-x[180])/3)
            if f>=10 and len(x)>600: lo.append(w*(x[600]-x[360])/4); g.append(w*(x[600]-x[180])/7)
    q=lambda v: f"{st.median(v):.1f} ({', '.join(f'{z:.1f}' for z in st.quantiles(v,n=4)[::2])}, n {len(v)})" if len(v)>3 else len(v)
    print(root,arm,'| along the wave, m/s: 3 to 6 s',q(e),'| 6 to 10 s',q(lo),'| 3 to 10 s',q(g))
