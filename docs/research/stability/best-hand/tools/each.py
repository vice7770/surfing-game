"""each.py <folder>: every hand that rode beside the search, the same one on all its waves, no hindsight: how long up (10 s at most), how far along, who is down by 5 s and up at 8 s. On the waves that hand stands on; `straight` for comparison."""
import glob,json,sys
from collections import defaultdict
from statistics import mean
R=defaultdict(dict); LOST={'M1/1','M1/5','M1/6','M2/7','M2/9','M2/10','M2/12','M2/13','M3/4','M3/5'}
for f in sorted(glob.glob(sys.argv[1]+'/S-*.jsonl')):
    P=defaultdict(list)
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p' and d.get('start',0)==0: P[d['wave'],d['style']].append(d['p'])
        elif d['kind']=='end' and d.get('start',0)==0 and d['stand'] is not None and d['style']!='search':
            t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; r=[q for q in P[d['wave'],d['style']] if not t or q[0]<=min(t)]
            R[d['style']][f"{s}/{d['wave']}"]=(min(t+[10]),d['along'],max([q[I['nose']] or 0 for q in r] or [0]))
def table(name,W):
    print(f'\n{name}: {len(W)} waves\nhand                     up s   along m   top nose   down by 5 s   up at 8 s')
    L=[(h,[x[w] for w in W if w in x]) for h,x in R.items()]
    for h,v in sorted(L,key=lambda k:-mean(y[0] for y in k[1]) if k[1] else 0):
        if len(v)==len(W): print(f"{h.replace('+path',''):22} {mean(y[0] for y in v):6.2f}   {mean(y[1] for y in v):6.1f}   {mean(y[2] for y in v):6.0f}     {sum(y[0]<5 for y in v):3d}           {sum(y[0]>=8 for y in v):3d}")
W=sorted({w for x in R.values() for w in x})
table('Medium',[w for w in W if w[0]=='M']); table("Medium's ten lost waves",[w for w in W if w in LOST]); table('Big',[w for w in W if w[0]=='B'])
