"""Coordinator's check of the advisor's body-water numbers: on bl's slow-end rides (S, s1 w9 out), the water's force on the
rider's body (b row Frw) along the board's level track (b row vb, x and z), REL -> REL+0.5, pooled frames per stance; all
frames to the fall, and without the last 0.25 s before the fall; beside it the per-ride mean averaged (my review's
"-305 N"); and the pair's mass (mb + mr)."""
import json, collections, statistics as st, math
exec(open('r38h4.py').read().split("print(f'groups")[0])
for drop in (0.0, 0.25):
    pool = collections.defaultdict(list); per = []
    for k in Sg:
        r = L[k]; end = min(rel + 0.5, (r['fellAt'] - drop) if r['fell'] else 99)
        fr = [x for x in B[k] if rel - 1e-9 <= x['tS'] <= end + 1e-9 and (not r['fell'] or x['tS'] < r['fellAt'])]
        al = []
        for x in fr:
            v = (x['vb'][0], x['vb'][2]); vn = math.hypot(*v)
            if vn > 1e-6: al.append((x['Frw'][0] * v[0] + x['Frw'][2] * v[1]) / vn)
        pool[k.split(':')[3]] += al
        if al: per.append(st.mean(al))
    print(f'drop the last {drop:.2f} s before the fall: pooled mean along the track, N: ' + ', '.join(f'{s} {st.mean(v):+.0f} ({len(v)} frames)' for s, v in sorted(pool.items())) + f'; all {st.mean(sum(pool.values(), [])):+.0f}; per-ride mean averaged {st.mean(per):+.0f}')
m = [x['mb'] + x['mr'] for k in Sg for x in B[k][:1]]
print('mb + mr:', round(st.mean(m), 1), 'kg')
