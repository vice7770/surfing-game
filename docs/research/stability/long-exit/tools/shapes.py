"""3.8i part 2: the shapes of the plans that last, per case. From the searches' `ride` rows: for each case with lasting rides,
the median and the share of positive values of each of the 16 values (x = value / its bound, toward the turn's side; knots
at 0.2, 0.4, 0.6, 0.8 s after the release; channels: the ankle's command, the twist's command, the lean asked, the twist
asked), lasting against falling rides; and the cosine between the cases' lasting medians. Also the lasting share by the
sign of each knot (does any one value decide?).

usage: python3 -I shapes.py <p2 dir>
"""
import glob
import json
import math
import statistics as st
import sys
from collections import defaultdict

CH = ('ankle', 'twist', 'lean', 'twistAsked')
BOUNDS = (0.25, 100.0, 50 * math.pi / 180, 0.87)
rides = defaultdict(list)
for p in sorted(glob.glob(f'{sys.argv[1]}/s*w*.jsonl')):
    if 'replay' in p:
        continue
    ctl = None
    for line in open(p):
        if line.startswith('{"kind":"control"'):
            ctl = json.loads(line)
        elif line.startswith('{"kind":"ride"'):
            o = json.loads(line)
            cid = f"big:s{ctl['seed']}:w{ctl['wave']}:{o['script']}"
            rides[cid].append((bool(o['lasts']), [v / BOUNDS[i // 4] for i, v in enumerate(o['values'])], o))
meds = {}
for cid, rs in sorted(rides.items()):
    last = [x for ok, x, _ in rs if ok]
    fall = [x for ok, x, _ in rs if not ok]
    print(f'== {cid}: {len(rs)} rides, {len(last)} last')
    if not last:
        continue
    m = [st.median(x[i] for x in last) for i in range(16)]
    mf = [st.median(x[i] for x in fall) for i in range(16)] if fall else [float('nan')] * 16
    meds[cid] = m
    for c in range(4):
        print(f'   {CH[c]:10s} lasting median ' + ' '.join(f'{m[c * 4 + k]:+.2f}' for k in range(4)) + ' | falling ' + ' '.join(f'{mf[c * 4 + k]:+.2f}' for k in range(4))
              + ' | lasting share among rides with the value > 0 / < 0: ' + ' '.join(
                  f'{sum(1 for ok, x, _ in rs if x[c * 4 + k] > 0 and ok) / max(1, sum(1 for ok, x, _ in rs if x[c * 4 + k] > 0)):.2f}/'
                  f'{sum(1 for ok, x, _ in rs if x[c * 4 + k] < 0 and ok) / max(1, sum(1 for ok, x, _ in rs if x[c * 4 + k] < 0)):.2f}' for k in range(4)))
    lr = [o['lowRel'] for ok, _, o in rs if ok and o.get('lowRel') is not None]
    print(f'   lasting rides: the lowest reserve after REL median {st.median(lr):.3f}, max {max(lr):.3f}; vS at REL+0.5 median {st.median([o["vRel5"] for ok, _, o in rs if ok and o.get("vRel5") is not None]):.2f};'
          f' run-on median {st.median([o["hRel5"] - o["hRel"] for ok, _, o in rs if ok and o.get("hRel5") is not None and o.get("hRel") is not None]):.1f} deg')
if len(meds) >= 2:
    ks = sorted(meds)
    cos = lambda a, b: sum(p * q for p, q in zip(a, b)) / max(1e-12, math.sqrt(sum(p * p for p in a) * sum(q * q for q in b)))
    print('== the cosine between the cases\' lasting medians: ' + '; '.join(f'{a} / {b}: {cos(meds[a], meds[b]):+.2f}' for i, a in enumerate(ks) for b in ks[i + 1:]))
