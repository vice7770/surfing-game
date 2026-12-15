"""Round B: the deep leans by how soon the stick is let go after the deck's 30 deg crossing (z), and by the held sign
(amendment A2). Not registered before seeds 1 to 5 were read: it came out of them. On seeds 6 to 10 it is read unchanged.

usage: python3 -I stick.py <leans.jsonl from sign.py> <chosen.json>
"""
import json, sys

rows = [json.loads(l) for l in open(sys.argv[1])]
ch = json.load(open(sys.argv[2])); a, b = ch['held']['thr']
L = [r for r in rows if r['kind'] == 'lean']
flag = lambda r: bool(r['x0']) and r['x0']['1'] >= a and r['x0']['3'] >= b
bins = (('the stick already off at z', lambda r: r['stick'] < 0.95),
        ('eased within 0.15 s of z', lambda r: r['stick'] >= 0.95 and r['ease'] is not None and r['ease'] <= 0.15),
        ('eased 0.15 to 0.3 s after z', lambda r: r['stick'] >= 0.95 and r['ease'] is not None and 0.15 < r['ease'] < 0.3),
        ('held 0.3 s or more', lambda r: r['held']))
print(f'the held sign: the lean\'s rate at z at {a:.2f} deg/s or more and the speed through the water at {b:.2f} m/s or more')
print(f'{"the stick after z":30s} {"leans":>5s} | flagged: fell, came back | not flagged: fell, came back')
tf = [0, 0]; th = [0, 0]
for name, f in bins:
    g = [r for r in L if f(r)]; fl = [r for r in g if flag(r)]; nf = [r for r in g if not flag(r)]
    c = lambda v, o: sum(r['out'] == o for r in v)
    print(f'{name:30s} {len(g):5d} | {len(fl):2d}: {c(fl, "fell"):2d}, {c(fl, "back"):2d}           | {len(nf):2d}: {c(nf, "fell"):2d}, {c(nf, "back"):2d}')
    if name.startswith('held'): th = [c(fl, 'fell'), c(fl, 'back')]
    else: tf[0] += c(fl, 'fell'); tf[1] += c(fl, 'back')
print(f'flagged leans: the stick let go before z + 0.3 s: {tf[1]} of {tf[0] + tf[1]} came back; held: {th[1]} of {th[0] + th[1]} came back')
print('\nthe flagged leans whose stick was let go before z + 0.3 s:')
for r in L:
    if flag(r) and not r['held']:
        print(f"   {r['set']:2s} s{r['seed']} {r['script']:14s} w{r['wave']:<2d} {r['out']:4s} ({r['class']}) z at tS {r['tz']:.2f}, stick eased after {r['ease']:.2f} s, lean rate {r['x0']['1']:.0f} deg/s, speed {r['x0']['3']:.2f} m/s")
