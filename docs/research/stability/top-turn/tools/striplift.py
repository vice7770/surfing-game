# striplift.py TAG : the same climbs with one thing changed at a time (the words behind the hand's name)
import sys,os,collections; sys.path.insert(0,os.environ['TT']+'/py'); from striptop import load,m
R,ST,H=load(sys.argv[1]); g=collections.defaultdict(list)
for d in R:
    if d['m'].get('top') and d['name'].split()[0]!='trunk': g[' '.join(d['name'].split()[3:])].append(d)
for k,Z in g.items():
    q=[d for d in Z if (d['m']['throw']['foam'] or -1)>=0]; U=[d for d in q if d['m']['top']['nose']>=10]; c=[d for d in U if 'c45' in d['m'] and d['m']['at45']['foam']>=0]; hi=[d for d in U if d['m']['top']['face']>=.5]; ch=[d for d in c if d['m']['top']['face']>=.5]; w=[d for d in U if d['m']['throw']['slope']>=15]; cw=[d for d in c if d['m']['throw']['slope']>=15]
    v=[d for d in q if (d['m'].get('sTop') or {}).get('nose') and (d['m']['sTop']['foam'] or -1)>=0 and 30<=d['m']['sTop']['nose']<=90 and (d['m']['sTop']['load'] or 0)>.2 and d['m']['sTop']['face']>=.5]; st=lambda q:f"{len(q)} ({len({d['wave'] for d in q})} st)"
    print(f"{k or 'as it is':28s}: thrown {len(q)}, nose 10 up {len(U)} | 20 / 45 below {st([d for d in U if 'c20' in d['m']])} / {st(c)}, in {m([d['m']['c45'] for d in c])} s | thrown on 15 deg of water or more {len(w)}, round {st(cw)} | highest nose in the upper half {len(hi)}, round {st(ch)} | climbs as in the videos {len(v)}: seen 20 / 45 below {sum('s20' in d['m'] for d in v)} / {st([d for d in v if 's45' in d['m']])}, within 0.65 s {sum(d['m'].get('s45',9)<=.65 for d in v)} | down within 1 s {sum(d['fell'] is not None and d['m']['after']<1 for d in q)}")
