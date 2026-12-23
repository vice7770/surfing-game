"""What a surfer who weaves was doing when he fell: python3 -I steerfall.py files…"""
import json, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
T = collections.defaultdict(collections.Counter); W = collections.defaultdict(lambda: collections.defaultdict(set)); E = []
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
        w = p.get('weave'); k = (p.get('stance') or 'R2', r['face'], 'let go' if not w else f"{w['low']}-{w['high']}")
        T[k]['turns'] += 1
        if r['end'] != 'fell': T[k]['up'] += 1; continue
        d = p['dir']; c = r['climb']; n = len(c) - 1; b = c[max(0, n - 6)]; foam = max(q[19] for q in c[max(0, n - 6):]) > .5
        stick = d * b[7]; lean = d * c[max(0, n - 3)][4]; edge = max(abs(q[14]) for q in c[max(0, n - 6):n]) >= .124
        if r['up'] < 2.5 and not (w and any(d * q[7] < 0 for q in c)): kind = 'first turn'
        elif foam: kind = 'white water'
        elif b[2] < 6.5: kind = 'slow'
        elif stick < 0 and lean < 0: kind = 'turning down, ' + ('at the edge' if edge else 'not at the edge')
        elif stick > 0 and lean > 0: kind = 'turning up, ' + ('at the edge' if edge else 'not at the edge')
        else: kind = 'other'
        T[k][kind] += 1; W[k][kind].add((f, r['wave'])); E.append((k, kind, f.split('/')[-1], r['wave'], r['x'], d, r['up'], round(b[2], 1), round(lean), round(d * b[0])))
for k, C in sorted(T.items()): print(k, C['turns'], 'turns,', C['up'], 'up;', ', '.join(f"{a} {b} ({len(W[k][a])} waves)" for a, b in C.most_common() if a not in ('turns', 'up')))
if len(sys.argv) < 8:
    for e in E:
        if e[0][2] != 'let go' and (e[1].startswith('turning') or e[1] == 'other'): print('  ', e)
