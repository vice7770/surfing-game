"""The glide after the first turn, counted surfer by surfer: who is up 5 and 9 s after the stand, with R2 held or let go, a centred stick or a thumb, and each share of the new balance."""
import json,sys,collections
A=[]
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        if r['kind']=='approach' and r['plan'] and r['end']!='cut off': A.append(r)
def arm(r): p=r['plan']; return ('R2 let go' if p['rest'] else 'R2 held',  'thumb holds 50 deg' if p.get('thumb') else 'stick centred', p.get('charge') or 'as in the game')
B=collections.defaultdict(dict)
for r in A: B[(r['seed'],r['wave'],r['x'],r['plan']['dir'])][arm(r)]=r
arms=sorted({arm(r) for r in A})
print('surfers',len({(r['seed'],r['wave'],r['x']) for r in A}),'climbs with every arm',sum(len(v)==len(arms) for v in B.values()),'of',len(B))
up=lambda r,t: r['end']!='fell' or r['up']>=t
for a in arms:
    q=[v[a] for v in B.values() if len(v)==len(arms)]; e=sum(r['end']=='fell' and r['up']<2.5 for r in q)
    print(f"{a[0]:<10} {a[1]:<19} {a[2]:<15} n {len(q)} | fell before 2.5 s {e:>2} | up 5 s {sum(up(r,5) for r in q):>2} | up 9 s {sum(up(r,9) for r in q):>2} | surfers up 9 s {len({(r['seed'],r['wave'],r['x']) for r in q if up(r,9)}):>2} | crossed 28 / 35 deg {sum(28 in (r['crossed'] or []) for r in q)} / {sum(35 in (r['crossed'] or []) for r in q)}")
a,b=('R2 let go','stick centred','as in the game'),('R2 held','stick centred','as in the game')
q=[v for v in B.values() if a in v and b in v and not (v[a]['end']=='fell' and v[a]['up']<2.5 and v[b]['end']=='fell' and v[b]['up']<2.5)]
T=lambda r: 9 if r['end']!='fell' else r['up']
print('R2 held against let go, climbs past the first turn in one of the two:',len(q),'| lasts 0.5 s longer held',sum(T(v[b])>T(v[a])+.5 for v in q),'let go',sum(T(v[a])>T(v[b])+.5 for v in q))
