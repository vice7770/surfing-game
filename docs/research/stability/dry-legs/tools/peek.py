"""3.8j: a first look at a run's new `b` columns (the hollow, the tail, the deck, the legs), a few frames per ride.

usage: python3 -I peek.py <rows .jsonl> [script] [every]
"""
import json
import sys

path = sys.argv[1]
want = sys.argv[2] if len(sys.argv) > 2 else None
every = int(sys.argv[3]) if len(sys.argv) > 3 else 15
seen = {}
for line in open(path):
    if not line.startswith('{"kind":"b"'):
        continue
    d = json.loads(line)
    if want and d['script'] != want:
        continue
    key = (d['wave'], d['script'])
    seen[key] = seen.get(key, -1) + 1
    if seen[key] % every:
        continue
    e = [d['vb'][0] - d['w'][0], d['vb'][2] - d['w'][2]]
    n = (e[0] ** 2 + e[1] ** 2) ** 0.5 or 1
    al = lambda F: (F[0] * e[0] + F[2] * e[1]) / n  # noqa: E731
    mask = format(d['hM'], '012b')[::-1]
    print(f"w{d['wave']:>2} {d['script']:16s} tS {d['tS']:5.2f} u {n:5.2f} hO {d['hO']} mask(tail->nose) {mask} entry {d['hE']} tD {d['tD']} tF {d['tF']} tO {d['tO']} "
          f"deck {d['dA']}/{d['dW']} legs {al(d['Fleg']):7.1f} body {al(d['Fbod']):7.1f} Frw {al(d['Frw']):7.1f} L5 {d['L5']} L6 {d['L6']}")
