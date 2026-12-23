"""The turn at once (stick 0.2 to 1.2 s): python3 -I legsatread.py files…"""
import json,collections,statistics as st,sys
A=collections.defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f):
        if '"approach"' not in l: continue
        try: r=json.loads(l)
        except Exception: continue
        p=r.get('plan')
        if not p or 'climb' not in r or r.get('up') is None or r.get('end')=='cut off': continue
        n={0:'none',1:'0.3-0.8',4:'pump'}[len(p['presses'])]
        A[(f,r['wave'],r['x'],p['dir'],f"L2 {p['from']}, R2 {n}")][r['face']]=r
c=lambda v:'now' in v and len(v['now']['climb'])>2 and v['now']['climb'][2][2]>=7 and v['now']['climb'][2][6]>=1
S={k:v for k,v in A.items() if c(v)}
print('turn at once:',len({k[:3] for k in S}),'surfers on',len({k[:2] for k in S}),'waves')
at=lambda r,t,k:r['climb'][round(t*10)][k] if len(r['climb'])>round(t*10) else None
for h in ['all']+sorted({k[4] for k in S}):
    P={k:v for k,v in S.items() if h in('all',k[4])}
    print(h,len(P))
    for a in ('now','both 6','low','low, both 6'):
        Q={k:v for k,v in P.items() if a in v}
        sv=[k for k,v in Q.items() if v[a]['up']>=4>v['now']['up']]; lo=[k for k,v in Q.items() if v['now']['up']>=4>v[a]['up']]
        t=[]
        for x in (1.0,1.5,2.0,3.0):
            d=[abs(at(v[a],x,0))-abs(at(v['now'],x,0)) for v in Q.values() if v[a]['up']>x and v['now']['up']>x and at(v[a],x,0) is not None and at(v['now'],x,0) is not None]
            t.append(f"{st.median(d):+.1f}" if d else '-')
        print(f"   {a:12s}{len(Q):3d} up at 1.5/2.5/4/5 s "+'/'.join(str(sum(v[a]['up']>=x for v in Q.values())) for x in (1.5,2.5,4,5))+f" | at 4 s +{len(sv)} on {len({k[:2] for k in sv})}, -{len(lo)} on {len({k[:2] for k in lo})} | nose at 1/1.5/2/3 s "+'/'.join(t))
