"""Read-only: K0's T rows (prone probe `q` rows): the K - T upward-flow estimate at the board, u.grad(eta) = ub_x sl_x +
ub_z sl_z (m/s, ub the depth-mean flow), by phase through the pop-up, and the attack-angle change it makes against the board's speed through the
water. usage: python3 -I dw.py <K0 T dir>"""
import json, sys, math, statistics as st, collections
d = sys.argv[1]
acc = collections.defaultdict(list)
for s in (1, 2, 3):
    for l in open(f'{d}/big_s{s}.jsonl'):
        if not l.startswith('{"kind":"q"'): continue
        r = json.loads(l)
        if r.get('pop', 0) != 1 and r['ph'] == 'prone': continue
        dw = r['ub'][0] * r['sl'][0] + r['ub'][1] * r['sl'][1]
        acc[r['ph']].append((dw, math.degrees(math.atan2(-dw, max(r['vW'], 0.5))), r['vW']))
for ph, v in acc.items():
    a = [x[0] for x in v]; b = [x[1] for x in v]; c = [x[2] for x in v]
    q = lambda x, p: sorted(x)[int(p * (len(x) - 1))]
    print(f'{ph:9s} rows {len(v):5d}  dw p50 {st.median(a):+.3f} (p10 {q(a,.1):+.3f}, p90 {q(a,.9):+.3f}) m/s;  attack change p50 {st.median(b):+.2f} deg;  vW p50 {st.median(c):.2f}')
