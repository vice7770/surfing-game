"""Compress turn falls by time window and cause, A0 against A2 (b1, seeds 1-3), and the side of the fall (the body's bank
toward the steer on the last attached o row)."""
import json, sys, collections
def load(v):
    out = {}; last = {}
    for s in (1, 2, 3):
        for l in open(f'{sys.argv[1]}/{v}/big_s{s}.jsonl'):
            d = json.loads(l)
            sc = d.get('script', '')
            if not sc.startswith('compress:') or sc.endswith('straight'): continue
            if d['kind'] == 'o': last[(s, d['wave'], sc)] = d
            if d['kind'] == 'summary' and d['stand'] is not None:
                out[(s, d['wave'], sc)] = (d['fellAfterStand'], d['cause'])
    return out, last
for v in ('A0', 'A2'):
    rs, last = load(v)
    bins = collections.Counter(); side = collections.Counter()
    for k, (t, c) in rs.items():
        if t is None: bins['lasted'] += 1; continue
        w = '<1.0' if t < 1.0 else '1.0-1.5' if t < 1.5 else '1.5-2.0' if t < 2.0 else '2.0-2.5' if t < 2.5 else '2.5-3.5' if t < 3.5 else '>=3.5'
        bins[(c, w)] += 1
        o = last.get(k); s = 1 if k[2].endswith('left') else -1
        if c == 'balance' and o: side['in (bank toward)' if s * o['bank'] > 10 else 'out/upright'] += 1
    print(v, len(rs), sorted(bins.items(), key=str), dict(side))
