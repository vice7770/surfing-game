"""The best the stick could do: python3 -I beam.py files…   (V=1: the ride, each half second)"""
import json, os, sys, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan']: continue
        c = r['climb']; v = [q[2] for q in c]; a = [q[6] for q in c if q[6] is not None]; s = r['plan']['sticks']
        turns = sum(1 for x, y in zip(s, s[1:] + [[99, 0]]) if x[1] != 0)
        print(f"{f.split('/')[-1]:18s} wave {r['wave']} x {r['x']:4.0f} {'caught' if caught(r) else 'not caught':10s} {r['end']:14s} {r['up']:5.2f} s   mean speed {st.mean(v):4.1f}, at 4/6/8/10/12 s " + ' '.join(f"{v[i]:4.1f}" if len(v) > i else '   -' for i in (40, 60, 80, 100, 119)) + f"   ahead of the crest {st.median(a):.1f} m   {turns} pushes: " + ' '.join(f"{x}:{'+' if y > 0 else '-' if y < 0 else '0'}" for x, y in s))
        if os.environ.get('V'):
            for i in range(0, len(c), 5): q = c[i]; print(f"    {i/10:4.1f} s nose {q[0]:4.0f} way {q[1]:4.0f} v {q[2]:4.1f} res {q[3]:.2f} lean {q[4]:4.0f} slope {q[5]:4.1f} ahead {q[6]} stick {q[7]} share {q[11]} feet {q[14]} foam {q[19]} height {q[18]}")
