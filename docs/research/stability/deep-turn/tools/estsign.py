"""Round B: the held sign read on the balance's own estimate (the `lq` rows of the climbs, `L`), as a rule in the rider
would read it: the tick its estimate of the deck's roll passes 30 deg toward the lean, its estimate of the bank's rate on
that tick, and the speed it is given. The thresholds are the held sign's, unchanged. Not registered: it says whether
the sign survives the balance's own picture of now. Also the game's own bank rate at z (the `o` row's `bankRate`).

usage: DT1=<round scratch> python3 -I estsign.py <chosen.json> [seeds a-b]
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import load as ld
import episodes as ep

ch = json.load(open(sys.argv[1])); a, b = ch['held']['thr']
x, y = (sys.argv[2] if len(sys.argv) > 2 else '1-5').split('-'); seeds = tuple(range(int(x), int(y) + 1))
R = ld.load('new', 'L', seeds)
res = {}; lag = []; n = 0
for key, e in sorted(R.items()):
    o = e['o']; f = e['f']; q = e.get('lq', {}); ks = sorted(o)
    for d in ep.deep_leans(e):
        z, sg = d['z'], d['sg']
        if z is None or z - 3 not in o or z + 3 not in o: continue
        ease = next((k for k in ks if k >= z and abs(f[k]['st']) < 0.95), None)
        held = sg * f[z]['st'] >= 0.95 and (ease is None or ease - z >= 18)
        if not held: continue
        n += 1
        er = lambda k: -sg * math.degrees(q[k]['xh'][0]) if k in q else None       # the estimate of the deck's roll, toward the lean
        ze = next((k for k in range(z - 12, z + 19) if er(k) is not None and er(k - 1) is not None and er(k) >= 30 and er(k - 1) < 30), None)
        reads = {'the sign (six steps around z)': (sg * (o[z + 3]['bank'] - o[z - 3]['bank']) * 10, f[z]['vW']),
                 'the game\'s bank rate at z': (sg * o[z]['bankRate'], f[z]['vW'])}
        if ze is not None:
            reads['the balance\'s own estimate at its crossing'] = (-sg * math.degrees(q[ze]['xh'][3]), f[ze]['vW']); lag.append((ze - z) / 60)
        for nm, (rate, v) in reads.items():
            r = res.setdefault(nm, {'fell': [0, 0], 'back': [0, 0]})
            r[d['out']][1] += 1
            if rate >= a and v >= b: r[d['out']][0] += 1
print(f'the climbs, seeds {seeds[0]} to {seeds[-1]}, held leans: {n}; thresholds {a:.2f} deg/s and {b:.2f} m/s')
for nm, r in res.items(): print(f"  {nm:44s} flags {r['fell'][0]} of {r['fell'][1]} that fell first, {r['back'][0]} of {r['back'][1]} that came back")
if lag:
    lag.sort(); print(f'  the estimate passes 30 deg {lag[len(lag) // 2]:+.3f} s after the deck does (median; {lag[0]:+.3f} to {lag[-1]:+.3f}; found on {len(lag)} of {n})')
