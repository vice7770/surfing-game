# The whole face beside the foam, by distance ahead of the white's leading edge, while that edge is moving: the median
# slope at 25, 33, 50, 75 and 80 % of the face's height, the steepest (median, p90, p99), the bottom's least radius
# (`bend`: median, p10), the crest-to-trough length and the height. `group=<n>` keeps one arm (SpillingFront's groups).
# usage: face.py [group=<n>] <label>=<file>[,<file>...] ...
import json, sys
from collections import defaultdict
def q(v, p):
    v = sorted(v); k = (len(v) - 1) * p; i = int(k); j = min(i + 1, len(v) - 1)
    return v[i] + (v[j] - v[i]) * (k - i)
only = None
for arg in sys.argv[1:]:
    label, files = arg.split('=')
    if label == 'group': only = int(files); continue
    at = defaultdict(lambda: defaultdict(list)); last = {}
    for k, path in enumerate(files.split(',')):
        for line in open(path):
            r = json.loads(line)
            if r['kind'] != 'f' or not r['faces'] or r['faces'][0]['H'] < 1.0: continue
            if only is not None and r['g'] != only: continue
            key = (k, r['id']); prev = last.get(key); last[key] = r
            if prev is None or r['t'] - prev['t'] > 0.35 or (r['front'] - prev['front']) * r['way'] < 0.2: continue
            for f in r['faces']:
                if f['H'] < 1.0: continue
                for name in ('q25', 'q33', 'half', 'top', 'q80', 'max', 'bend', 'len', 'H'):
                    if f.get(name) is not None: at[f['d']][name].append(f[name])
    print(label, f'group {only}' if only is not None else 'all arms', '| metres ahead: slope at 25/33/50/75/80 % | steepest med/p90/p99 | bottom radius med (p10) | crest to trough | H | n')
    for d in (0, 2, 4, 6, 8, 12):
        a = at[d]
        if not a['half']: continue
        print(f"  {d:2d} m: " + ' / '.join(f"{q(a[n], .5):.1f}" for n in ('q25', 'q33', 'half', 'top', 'q80'))
              + f" | {q(a['max'], .5):.1f} / {q(a['max'], .9):.1f} / {q(a['max'], .99):.1f} | {q(a['bend'], .5):.1f} ({q(a['bend'], .1):.1f}) m | {q(a['len'], .5):.1f} m | {q(a['H'], .5):.2f} m | {len(a['half'])}")
