# kinds.py NAME : the last round of a search, by the kind of start: how high the nose goes and how far it comes down
import json,sys,glob,os,collections,numpy as np
T=os.environ['TT']; G=json.load(open(f'{T}/stripspec/seek_all.json')); D=collections.defaultdict(list)
for p in glob.glob(f'{T}/seek/{sys.argv[1]}-?.jsonl'):
    for l in open(p):
        q=json.loads(l)
        if q.get('kind')=='ride' and ' c' in q['name']: D[q['name'].split()[2 if ' up/' in q['name'] or 'meet' in q['name'] else 1][0]+' '+q['name'].rsplit(' c',1)[0]].append(q)
for k,q in sorted(D.items()):
    t=[r['m']['sTop'] for r in q if (r['m'].get('sTop') or {}).get('nose')]; ok=[x for x in t if x['nose']>=30 and x['face']>=.5 and (x['load'] or 0)>=.35 and x['v']>=2 and (x['foam'] or -1)>=0]
    lev=[r for r in q if (r['m'].get('sTop') or {}).get('nose',0) and r['m']['sTop']['nose']>=30 and 's0' in r['m']]; f=lambda x: '-' if not x else f'{np.median(x):.2f}'
    print(f"{k:26s} rides {len(q)}, nose {f([x['nose'] for x in t])} face {f([x['face'] for x in t])} load {f([x['load'] or 0 for x in t])} v {f([x['v'] for x in t])} foam {f([x['foam'] for x in t if x['foam'] is not None])} | 30 up and good {len(ok)}, to level {len(lev)} | down {f([r['m']['after'] for r in q if r['m'].get('after')])} s after the throw, deep {f([r['m']['did']['deep'] or 0 for r in q if r['m'].get('did')])}")
