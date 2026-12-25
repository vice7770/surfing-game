"""thrown18.py <files>: how the thrown-back surfers of order 18 go down. For each ride whose stick was thrown: the lean and the nose at the throw, how the lean goes on, and to which side the surfer falls (lean is plus into the first turn)."""
import json,sys,re,statistics as st,collections
med=lambda v: st.median(v) if v else float('nan')
R={}; C=None
for f in sys.argv[1:]:
    sea=re.search(r'([MB]\d+)',f.split('/')[-1])[1]
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': C={n:i for i,n in enumerate(d['cols'])}; continue
        if 'style' not in d or '-throw' not in d['style']: continue
        g=R.setdefault((sea,d['wave'],d['style']),dict(rows=[],back=None,end=None))
        if d['kind']=='p': g['rows'].append(d['p'])
        elif d['kind']=='back': g['back']=d
        elif d['kind']=='end': g['end']=d
for S in('r2-0.2-throw','l2-0.2-throw+path','p3i-0.2-throw+path'):
    G=[g for k,g in R.items() if k[2]==S and g['back'] and g['end'] and g['end']['stand'] is not None]
    at=collections.defaultdict(list); fell=[]; side=collections.Counter(); speed=[]; turned=[]
    for g in G:
        t0=g['back']['tS']; e=g['end']; x=[v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None]; down=min(x) if x else 99
        rows=[r for r in g['rows'] if r[C['tS']]<=down]; fell.append(down-t0)
        s=1 if next((r[C['lean']] for r in rows if abs(r[C['tS']]-t0)<=.03),0)>=0 else -1
        for q in(0,.1,.2,.3,.4,.5,.6,.8):
            r=next((r for r in rows if abs(r[C['tS']]-(t0+q))<=.026),None)
            if r: at[q].append((s*r[C['lean']],r[C['nose']],r[C['throughWater']],r[C['load']],r[C['reserve']]))
        last=rows[-1]; side['into the first turn' if s*last[C['lean']]>0 else 'over the other side']+=1
    print(f'{S}: thrown {len(G)}; down after the throw, middle {med(fell):.2f} s (from {min(fell):.2f} to {max(fell):.2f}); last lean {dict(side)}')
    for q in at: v=at[q]; print(f'   {q:.1f} s after: {len(v):2d} up, lean {med([a for a,_,_,_,_ in v]):5.1f} deg, nose {med([b for _,b,_,_,_ in v]):5.1f}, water {med([c for _,_,c,_,_ in v]):.1f} m/s, load {med([d for _,_,_,d,_ in v]):.2f}, bar {med([e for _,_,_,_,e in v]):.2f}')
