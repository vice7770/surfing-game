"""pairreport.py <run folder> [full|quick] [other run folder]: every stance of a stability report, ride against ride with the baseline (or with the other run): how much longer or shorter the surfer stands (5 s counts as the end), by stance, with the count of rides more than 0.25 s longer and shorter and the sign test's chance."""
import json,sys,math,statistics as st,collections
W='wt/water-picture/docs/research/stability/'
def rides(p): return {r['id']:r for r in map(json.loads,open(p))}
def base(m):
    r=json.load(open(f'{W}baseline-{m}.json'))['rides']; return {x['id']:x for x in (r if isinstance(r,list) else r.values())}
A=rides(sys.argv[1]+'/rides.jsonl'); B=rides(sys.argv[3]+'/rides.jsonl') if len(sys.argv)>3 else base(sys.argv[2] if len(sys.argv)>2 else 'full')
stance=lambda i:'hisway' if 'hisway' in i else next(s for s in('none','crouch','compress','snap') if s in i)
G=collections.defaultdict(list)
def up(r): return 5.0 if not r['fell'] else min(5.0,r['fellAt'])
for i,a in A.items():
    b=B.get(i)
    if not b or not b['stood'] or not a['stood']: continue
    G[stance(i)+' '+('test wave' if i.startswith('tw') else i.split(':')[0])].append((up(a)-up(b),i,up(b),up(a)))
def chance(p,m):
    n=p+m
    if not n: return 1.
    k=min(p,m); return min(1.,2*sum(math.comb(n,j) for j in range(k+1))/2**n)
for k in sorted(G):
    d=[x[0] for x in G[k]]; p=sum(x>.25 for x in d); m=sum(x<-.25 for x in d)
    print(f"{k:20} {len(d):3} rides  mean {st.mean(x[2] for x in G[k]):.2f} -> {st.mean(x[3] for x in G[k]):.2f} s ({st.mean(d):+.2f})  longer {p}, shorter {m}, chance {chance(p,m):.2f}")
