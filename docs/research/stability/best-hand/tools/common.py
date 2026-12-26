"""common.py <folder of the search's files> [--try]: what the longest rides have in common, beside today's 18 hands on the same waves. Read after hand.py; nothing here is a line.
Three groups on every wave: the search's three longest that turned (`best`), December's surfers up longest (two), today's 18 hands. For each ride, from the rows: the moment and the nose when the stick first leaves `over`; the farthest nose up to 3.5 s; the share of the time after 2 s with the nose past 80 deg; from 3 s on the middle nose, speed through the water, metres ahead of the crest; how often the stick changes its place in a second."""
import glob,json,os,re,sys
from collections import defaultdict
from statistics import median
TODAY=re.compile(r'^(r2|l2|p[236][ir])-[\d.]+$'); DRIVE=re.compile(r'^(line|surf)')
LOST={'M1/1','M1/5','M1/6','M2/7','M2/9','M2/10','M2/12','M2/13','M3/4','M3/5'}
def look(r,I):
    g=lambda q,c:q[I[c]]; went=[q for q in r if q[0]>0.2 and g(q,'stick')>=.45]
    if not went: return None
    a=went[0][0]; ease=next((q for q in r if q[0]>a+.25 and g(q,'stick')<.45),None); late=[q for q in r if q[0]>=3]; two=[q for q in r if q[0]>=2]
    m=lambda L,c:median(g(q,c) for q in L if g(q,c) is not None) if L else None
    return dict(start=a,ease=ease and ease[0],easenose=ease and g(ease,'nose'),top=max(g(q,'nose') for q in r if q[0]<=3.5),past=sum(g(q,'nose')>80 for q in two)/len(two) if two else None,
                nose=m(late,'nose'),v=m(late,'throughWater'),ahead=m(late,'ahead'),changes=sum(abs(g(q,'stick')-g(p,'stick'))>=.45 for p,q in zip(r,r[1:]))/max(.5,r[-1][0]-r[0][0]))
G=defaultdict(list); W={}
for f in sorted(glob.glob(os.path.join(sys.argv[1],'S-*.jsonl'))):
    P=defaultdict(list); E={}; B=defaultdict(list)
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif d['kind']=='p': P[d['wave'],d['style']].append(d['p'])
        elif d['kind']=='end' and d['stand'] is not None: E[d['wave'],d['style']]=d
        elif d['kind']=='best': B[d['wave']].append(d)
    for w in sorted(B):
        T=lambda e:min([x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None] or [10]); H=[h for (ww,h) in E if ww==w and TODAY.match(h)]
        D=sorted((h for (ww,h) in E if ww==w and DRIVE.match(h)),key=lambda h:-T(E[w,h]))[:2]; far=max(E[w,h]['along'] for h in H); key=f'{s}/{w}'; kind='lost' if key in LOST else 'other'
        b=sorted((x for x in B[w] if x['turned'] is not None and x['far']>=far-1e-9),key=lambda x:(-(10 if x['T'] is None else x['T']),-x['far']))[:3]
        for name,L in(('best',[(10 if x['T'] is None else x['T'],x['rows']) for x in b]),('December',[(T(E[w,h]),P[w,h]) for h in D]),('today',[(T(E[w,h]),P[w,h]) for h in H])):
            for t,r in L:
                k=look([q for q in r if q[0]<=t],I)
                if k: G[s[0],kind,name].append((t,k)); G[s[0],kind,name+' by wave'].append((key,t,k))
fmt=lambda L,k,n=1:(lambda v:f'{median(v):.{n}f}' if v else '-')([x[1][k] for x in L if x[1][k] is not None])
print('group                      rides  up | stick over at, eased at, nose then | farthest nose to 3.5 s | share past 80° | from 3 s: nose, speed, ahead of the crest | changes of the stick a second')
for (z,kind,name),L in sorted(G.items()):
    if 'by wave' in name: continue
    print(f"{'Medium' if z=='M' else 'Big':6} {kind:6} {name:9} {len(L):4d} {median(t for t,_ in L):5.1f} | {fmt(L,'start',2)} {fmt(L,'ease',2)} s {fmt(L,'easenose',0)}° | {fmt(L,'top',0)}° | {fmt(L,'past',2)} | {fmt(L,'nose',0)}° {fmt(L,'v')} m/s {fmt(L,'ahead')} m | {fmt(L,'changes')}")
print('\non one wave, the longest rides beside the middle of today\'s hands:')
for (z,kind,name),L in sorted(G.items()):
    if name!='best by wave': continue
    A=defaultdict(list); O=defaultdict(list)
    for k,t,x in L: A[k].append(x)
    for k,t,x in G[z,kind,'today by wave']: O[k].append(x)
    for c,n in(('easenose','the nose when the stick is eased'),('top','the farthest nose to 3.5 s'),('past','the share past 80 deg'),('v','the speed from 3 s'),('ahead','metres ahead of the crest from 3 s'),('nose','the nose from 3 s')):
        d=[median(q)-median(p) for k in A for q,p in [([x[c] for x in A[k] if x[c] is not None],[x[c] for x in O[k] if x[c] is not None])] if q and p]
        if d: print(f"  {'Medium' if z=='M' else 'Big'}, {kind}: {n}: middle difference {median(d):+.2f}, lower on {sum(x<0 for x in d)}, higher on {sum(x>0 for x in d)} of {len(d)} waves")
