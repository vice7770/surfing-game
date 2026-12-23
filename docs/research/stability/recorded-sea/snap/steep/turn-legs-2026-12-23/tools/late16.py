"""R2 let go at 1.6 s, in the turn: lean, nose and depth by tenth of a second, today and slower legs, the same surfers while both are up."""
import json,collections,statistics as st,sys
A=collections.defaultdict(dict)
for f in ('legs6','legs11','legs3','legs1','legsb2','legsb8'):
    for l in open('%s.jsonl'%f):
        if '"approach"' not in l: continue
        try: r=json.loads(l)
        except Exception: continue
        p=r.get('plan')
        if not p or 'climb' not in r or r.get('up') is None or r.get('end')=='cut off' or len(p['presses'])!=1 or p['presses'][0]!=[float(sys.argv[1]),float(sys.argv[2])] and p['presses'][0]!=[float(sys.argv[1]),int(float(sys.argv[2]))]: continue
        A[(f,r['wave'],r['x'],p['dir'])][r['face']]=r
S={k:v for k,v in A.items() if 'now' in v and 'both 6' in v and len(v['now']['climb'])>2 and v['now']['climb'][2][2]>=7 and v['now']['climb'][2][6]>=1}
print(len(S),'turns'); one=next(iter(S.values()))['now']; print('keys',list(one)[:40]); print('row',one['climb'][12])
for c in range(len(one['climb'][12])):
    for a in ('now','both 6'):
        print(c,a.ljust(7),' '.join(f"{st.median([abs(v[a]['climb'][t][c]) if c in (0,1,3,4,5) else v[a]['climb'][t][c] for v in S.values() if min(v['now']['up'],v['both 6']['up'])>t/10+.05 and len(v['now']['climb'])>t and len(v['both 6']['climb'])>t and isinstance(v[a]['climb'][t][c],(int,float))] or [0]):6.2f}" for t in range(8,34,2)))
