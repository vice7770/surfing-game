"""What each fall is, by what the surfer does a second before it: python3 -I why.py <prefix> seeds…   (caught waves only)
first: before 2.5 s | white: white water within 3 m on a side | slow: under 6.5 m/s a second before | rest"""
import json, os, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
pre, seeds = sys.argv[1], sys.argv[2:]
T = collections.defaultdict(collections.Counter); W = collections.defaultdict(lambda: collections.defaultdict(set)); D = collections.defaultdict(list)
for s in seeds:
    for l in open(f'runs/{pre}{s}.jsonl'):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off' or not caught(r): continue
        p = r['plan']; k = (r['face'], p.get('stance') or 'R2', 'weave ' + json.dumps([p['weave'][a] for a in ('low', 'high', 'near', 'far', 'pace')]) if p.get('weave') else 'let go')
        T[k]['turns'] += 1
        if r['end'] != 'fell': T[k]['up'] += 1; continue
        n = len(r['climb']) - 1; b = r['climb'][max(0, n - 10)]; e = [x for x in r.get('edges', []) if x[0] <= r['up']]
        near = bool(e) and min(e[-1][1:]) <= 3
        c = 'first' if r['up'] < 2.5 else 'white' if near or r['climb'][n][19] > .5 or max(x[19] for x in r['climb'][max(0, n - 5):]) > .5 else 'slow' if b[2] < 6.5 else 'rest'
        T[k][c] += 1; W[k][c].add((s, r['wave'])); D[(k, c)].append((s, r['wave'], r['x'], p['dir'], r['up'], b[2], p['dir'] * b[0]))
for k, C in sorted(T.items()):
    print(k, C['turns'], 'turns:', C['up'], 'up at the end;', ', '.join(f"{c} {C[c]} (on {len(W[k][c])} waves)" for c in ('first', 'white', 'slow', 'rest')))
    if os.environ.get('V'):
        for c in ('rest',): print('     ', c, D[(k, c)])
