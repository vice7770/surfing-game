"""Which lean, rail and press belong to an asked pull, from the steady table: python3 lean.py <steady.jsonl> …   Lean = the leg's line from the vertical."""
import json, math, sys
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
ok = [r for r in rows if r['sLean'] < 1.5 and r['sPull'] < .25 and abs(r['moment']) < 12]
print('lean / rail / press mm, (body circle: how much smaller the pull of the body is than the board\'s)')
for p in (0.6, 0.8, 1.0, 1.26, 1.56):
    print(f'pull {p} g')
    for st in ('stand', 'crouch', 'compress'):
        out = []
        for v in (6, 7, 8, 9, 10.5, 12):
            rr = sorted([r for r in ok if r['stance'] == st and r['v0'] == v], key=lambda r: r['ask']); got = None
            for a, b in zip(rr, rr[1:]):
                if a['pull'] <= p <= b['pull'] and b['ask'] - a['ask'] <= 10:
                    k = (p - a['pull']) / max(1e-9, b['pull'] - a['pull']); m = lambda q: a[q] + k * (b[q] - a[q])
                    R = (v / math.cos(math.radians(0))) ** 2 / (p * 9.81); d = m('legs') * math.sin(math.radians(m('lean'))) - m('press') * math.cos(math.radians(m('rail')))
                    got = f"{m('lean'):4.0f}/{m('rail'):2.0f}/{1000 * abs(m('press')):4.0f} ({100 * d / R:2.0f}%)"; break
            out.append(got or '      -        ')
        print(f'  {st:9}', ' | '.join(out))
