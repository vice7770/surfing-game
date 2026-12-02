"""3.8k: the switch's window on every deep turn (Compress and Crouch steer rides): the ticks with `hR` = 1 must be 18
consecutive frames from the release's first (`hT` = 0), or fewer only on a ride that falls inside them; no other ride may
have one. And the heading on the last frame before the release's first, against the reference arm (braced for A1, dry for
A2), must be identical (H: toward the steer from tS 1.0, the `o` row's `hdg`, world).

usage: python3 -I window.py <38k dir>
"""
import json
import sys
from collections import Counter

A = sys.argv[1]
for bench in ('b1', 'b2'):
    for arm, ref in (('hr', 'braced'), ('hrdry', 'dry')):
        o, ob = {}, {}
        for s in (1, 2, 3):
            for d, src in ((o, arm), (ob, ref)):
                for line in open(f'{A}/runs/{bench}/{src}/big_s{s}.jsonl'):
                    if line.startswith('{"kind":"o"'):
                        r = json.loads(line)
                        d.setdefault(f"s{s}:w{r['wave']}:{r['script']}", {})[round(r['tS'] * 60)] = r
        counts, same, n, other, firsts = Counter(), 0, 0, 0, Counter()
        for k, rows in o.items():
            on = sorted(t for t, r in rows.items() if r.get('hR') == 1)
            if k.split(':')[2] in ('compress', 'crouch') and k.endswith(('left', 'right')):
                if not on:
                    continue
                first = min(t for t, r in rows.items() if r.get('hT') == 0)
                firsts[round(first / 60, 4)] += 1
                ok = on == list(range(first, first + len(on)))
                counts[(len(on) if max(rows) >= first + 17 else 'fell inside the window', 'consecutive from the release' if ok else 'NOT')] += 1
                side = 1 if k.endswith('left') else -1
                t = first - 1
                if t in rows and t in ob.get(k, {}) and 60 in rows:
                    n += 1
                    h = lambda rr: side * ((rr[t]['hdg'] - rr[60]['hdg'] + 180) % 360 - 180)
                    same += h(rows) == h(ob[k])
            else:
                other += sum(1 for r in rows.values() if r.get('hR') == 1)
        print(f'{bench} {arm}: deep turns {dict(counts)}; the release\'s first frame at tS {dict(firsts)}; H on the last held frame '
              f'equal to {ref}: {same} of {n}; switched frames on every other ride: {other}')
