# The orchestration's own recount of the four stances on the 1 s turn (the stability report's big-wave rides).
import sys, json, statistics as st, collections
med=lambda v: round(st.median(v),1) if v else None
for path in sys.argv[1:]:
    rows=[json.loads(l) for l in open(path) if l.strip()]
    big=[r for r in rows if r['group']=='big' and ':' in r['script']]
    print('==','/'.join(path.split('/')[-2:]))
    T=collections.defaultdict(dict)
    for r in big:
        s,side=r['script'].split(':'); T[(r['seed'],r['wave'],side)][s]=r
    for s in ('none','compress','crouch','snap'):
        c=[r for r in big if r['script'].startswith(s+':')]
        stood=[r for r in c if r['stood']]
        causes=collections.Counter((r['cause'] or ('fell' if r['fell'] else 'up')) for r in stood)
        print(f'{s:9s} rides {len(c)} stood {len(stood)} {dict(causes)} | course1.0 med {med([abs(r["course10"]) for r in stood if r["course10"] is not None])} n {sum(r["course10"] is not None for r in stood)} | yaw peak {med([abs(r["yawPeak"]) for r in stood if r["yawPeak"] is not None])}')
    for s in ('compress','crouch','snap'):
        p=[(abs(v['none']['course10']),abs(v[s]['course10'])) for v in T.values() if 'none' in v and s in v and v['none']['course10'] is not None and v[s]['course10'] is not None]
        big_=[(a,b) for a,b in p if a>1]
        print(f'  paired {s}: n {len(p)} normal {med([a for a,_ in p])} {s} {med([b for _,b in p])} ratio med {round(st.median([b/a for a,b in big_]),2)} less on {sum(b<a for a,b in p)} of {len(p)}')
