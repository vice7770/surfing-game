"""The glide test: every climb by what steers it and who balances it. Rows: [heading, way, speed, reserve, lean, face, ahead, steer, compress, snap, snapping, share, tilt across, foam]."""
import json,sys,collections,statistics as st
A=[];S=[]
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        if r['kind']=='approach' and r['plan']: A.append(r)
        elif r['kind']=='snap': S.append(r)
key=lambda p:(('R2 held' if not p['rest'] else 'R2 let go'),('thumb' if p.get('thumb') else 'stick centred'),(p.get('charge') or 'now'))
G=collections.defaultdict(list)
for r in A: G[key(r['plan'])].append(r)
n=len({(r['seed'],r['wave'],r['x']) for r in A}); print('surfers',n,'climbs',len(A))
print(f"{'':44}{'climbs':>7}{'up 2.5s':>8}{'up 5 s':>7}{'up 9 s':>7}{'28 deg':>7}{'35 deg':>7} | fell between 2.5 and 9 s: speed, foam>0.3")
for k in sorted(G):
    q=G[k]; late=[r for r in q if r['end']=='fell' and r['up']>=2.5]
    up=lambda s:sum(r['up']>=s or r['end']!='fell' for r in q)
    c=lambda s:sum(1 for r in q if s in (r['crossed'] or []))
    foam=sum(1 for r in late if max((x[13] or 0) for x in r['climb'][-12:])>0.3)
    print(f"{' | '.join(k):44}{len(q):>7}{up(2.5):>8}{up(5):>7}{sum(r['end']!='fell' for r in q):>7}{c(28):>7}{c(35):>7} | {len(late):>3} {round(st.median([r['climb'][-1][2] for r in late]),1) if late else '-'} {foam}")
T=collections.defaultdict(list)
for r in S: T[key(r['plan'])+(r['plan']['slope'],r['tap']['id'])].append(r)
print('turns back: up 2 s, up 5 s, of')
for k in sorted(T,key=str):
    q=T[k]; print('  ',' | '.join(map(str,k)).ljust(74),sum(len(r['rows'])>=120 for r in q),sum(r['end']=='up' for r in q),'of',len(q))
