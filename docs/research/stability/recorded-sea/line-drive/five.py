"""five.py <arm…>: the line drive on the five saved seas (l2: 1 and 4; l3: 2, 3 and 5), the four drives both have, today beside each arm. Pairs ride by ride."""
import json,sys,collections,statistics as st
DR=['hisway:line0.8-40-4L','hisway:line0.8-40-4R','hisway:line0.8-50-4L','hisway:line0.8-50-4R']
def load(arm):
    R={};E={}
    for root,seeds in (('l2',(1,4)),('l3',(2,3,5)),('l4',(1,2,3,4,5))):
        for s in seeds:
            try: f=open(f'runs/{root}/{arm}/U/big_s{s}.jsonl')
            except FileNotFoundError: continue
            for l in f:
                d=json.loads(l)
                if d.get('script') not in DR: continue
                k=(s,d['wave'],d['script'])
                if d['kind']=='ride': R[k]=d
                elif d['kind']=='summary': E[k]=d
    return R,E
def read(r,e):
    f=e.get('fellAfterStand'); n=int((f if f is not None else 8)*60); v=[x or 0 for x in r['v'][:n]]
    low=back=None
    # the speed comes back: after 2 s a low of 6.5 m/s or less, then 2.5 m/s or more above it and 7.5 or more, still up
    lo=99; got=False
    for i in range(120,len(v)):
        if v[i]<lo: lo=v[i]
        if lo<=6.5 and v[i]>=lo+2.5 and v[i]>=7.5: got=True
    end=f if f is not None else 8.0
    last=f is None
    late=[v[i] if i<len(v) else 0 for i in range(300,480)]
    return dict(end=end,last=last,got=got,late=st.mean(late),early=end<2,cause=e.get('cause') if f is not None else None, atend=(st.mean(v[-30:]) if last else 0))
bad=None
for arm in sys.argv[1:]:
    R,E=load(arm); Q={k:read(R[k],E[k]) for k in R if k in E}
    if arm=='zero': Z=Q; bad={(k[0],k[1]) for k in Q if all(Q[(k[0],k[1],d)]['early'] for d in DR)}; print('waves where today falls within 2 s with every drive:',sorted(bad),'of',len({(k[0],k[1]) for k in Q}))
    for name,sel in (('all',lambda k:True),('good stands',lambda k:(k[0],k[1]) not in bad),('good, right',lambda k:(k[0],k[1]) not in bad and k[2].endswith('R')),('good, left',lambda k:(k[0],k[1]) not in bad and k[2].endswith('L'))):
        q=[Q[k] for k in Q if sel(k)]
        print(f"{arm:6s}{name:13s} n {len(q):3d} | early {sum(x['early'] for x in q):3d} | falls 2-8 s {sum((not x['early']) and (not x['last']) for x in q):3d} | last 8 s {sum(x['last'] for x in q):3d} | speed back {sum(x['got'] for x in q):3d} | last and 7 m/s or more at the end {sum(x['last'] and x['atend']>=7 for x in q):3d} | median end {st.median(x['end'] for x in q):4.1f} | m/s 5-8 s {st.mean(x['late'] for x in q):.2f}")
