"""What the wave still had when a surfer fell: python3 -I fade.py seeds…   (caught waves; the steepest slope on the surfer's line of the wave, deg)"""
import json, os, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
G = collections.defaultdict(list); U = []
for s in sys.argv[1:]:
    f = f'runs/fade{s}.jsonl'
    if not os.path.exists(f): continue
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or not caught(r): continue
        n = len(r['climb']) - 1; b = r['climb'][max(0, n - 10)]; e = [x for x in r.get('edges', []) if x[0] <= r['up']]; w = r['waves']
        near = bool(e) and min(e[-1][1:]) <= 3
        c = 'up' if r['end'] != 'fell' else 'first' if r['up'] < 2.5 else 'white' if near or max(x[19] for x in r['climb'][max(0, n - 5):]) > .5 else 'slow' if b[2] < 6.5 else 'rest'
        G[c].append((s, r['wave'], r['x'], r['plan']['dir'], r['plan'].get('stance') or 'R2', r['up'], [x[1] for x in w], [x[3] for x in w]))
for c, L in G.items():
    last = [x[6][-1] for x in L]; before = [x[6][max(0, len(x[6]) - 3)] for x in L]
    print(f"{c:6s} {len(L):3d}: steepest at the end, median {st.median(last):.0f} deg; under 8 deg {sum(a < 8 for a in last)}, under 12 {sum(a < 12 for a in last)}; a second before {st.median(before):.0f}, under 8 {sum(a < 8 for a in before)}; crest over trough at the end {st.median(x[7][-1] for x in L):.1f} m")
if os.environ.get('V'):
    for x in G['slow']: print('  slow', x[:6], 'steepest each 0.5 s', ' '.join(f'{a:.0f}' for a in x[6]))
