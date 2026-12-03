"""3.9a Q4: his place and the speed, in 3.8x's lab run straight (REGISTRATION.md §7).

usage: python3 -I q4.py <lab.jsonl>

Per height: tables of the pitch, the local attack and the drag D (N) and D/W over place x speed; the drag split at his place
(-0.25) and forward (-0.15, -0.10); the worth of standing forward: dD (N), dD/M (m/s per s), the coasts' speeds at +1 and +2 s
from 6 and 8 m/s; and, descriptive, the speed each place holds on the face whose slope holds 8 m/s at -0.25.
"""
import json
import sys

G = 9.81
HIS = -0.25
FWD = (-0.15, -0.10)

cells = [json.loads(l) for l in open(sys.argv[1]) if l.startswith('{"kind":"cell"')]
heights = sorted({c['y'] for c in cells}, reverse=True)
for y in heights:
    cs = {(round(c['z'], 3), c['v']): c for c in cells if c['y'] == y}
    zs = sorted({k[0] for k in cs})
    vs = sorted({k[1] for k in cs})
    print(f'\n## the point rider at {y} m')
    for name, f in (('pitch to the water (deg) [peak to peak]', lambda c: f'{c["pitch"]:.1f} [{c["pitchPP"]:.2f}]'),
                    ('local attack (deg)', lambda c: f'{c["attack"]:.1f}'),
                    ('drag D (N) and D/W', lambda c: f'{c["D"]:.0f} ({c["DW"]:.3f})'),
                    ('wetted area m2 / length m', lambda c: f'{c["wetArea"]:.3f} / {c["wetLength"]:.2f}')):
        print(f'\n### {name}')
        print('| z \\ v | ' + ' | '.join(f'{v} m/s' for v in vs) + ' |')
        print('| --- | ' + ' | '.join('---' for _ in vs) + ' |')
        for z in zs:
            print(f'| {z:+.2f} | ' + ' | '.join((f(cs[(z, v)]) if cs.get((z, v)) and cs[(z, v)]['ok'] else 'fails') for v in vs) + ' |')
    print('\n### the drag split at his place and forward (N): pressure, buoyancy, friction, water inertia, radiation, fins, rails')
    for z in (HIS,) + FWD:
        for v in vs:
            c = cs.get((z, v))
            if c and c['ok']:
                d = c['drag']
                print(f'- z {z:+.2f}, {v} m/s: ' + ', '.join(f'{k} {d[k]:+.1f}' for k in d) + f'; total {c["D"]:.1f}; vertical {c["Lv"]:.0f} of W {c["W"]:.0f}')
    print('\n### the worth of standing forward (against his place, -0.25)')
    print('| v | z | pitch change deg | D change N | change / D | deceleration change m/s per s |')
    print('| --- | --- | --- | --- | --- | --- |')
    for v in vs:
        h = cs.get((HIS, v))
        if not (h and h['ok']):
            continue
        M = h['W'] / G
        for z in FWD:
            c = cs.get((z, v))
            if c and c['ok']:
                print(f'| {v} | {z:+.2f} | {c["pitch"] - h["pitch"]:+.2f} | {c["D"] - h["D"]:+.1f} | {(c["D"] - h["D"]) / h["D"]:+.3f} | {-(c["D"] - h["D"]) / M:+.3f} |')
    print('\n### the coasts (level speed, m/s; flat still water, the path held straight)')
    print('| from | z | +0.5 s | +1 s | +2 s | +3 s | under 2 m/s at |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    for v in vs:
        for z in zs:
            c = cs.get((z, v))
            if c and c.get('coast'):
                k = c['coast']
                print(f'| {v} | {z:+.2f} | {k.get("v0.5")} | {k.get("v1")} | {k.get("v2")} | {k.get("v3")} | {c.get("under2")} |')
    print('\n### the 1 s coast from 6 m/s against his place (the registered rule: worth something at +0.2 m/s or more)')
    for v0 in (6, 8):
        h = cs.get((HIS, v0))
        if not (h and h.get('coast')):
            continue
        for z in FWD:
            c = cs.get((z, v0))
            if c and c.get('coast'):
                d1 = c['coast']['v1'] - h['coast']['v1']
                d2 = c['coast']['v2'] - h['coast']['v2']
                print(f'- from {v0} m/s, z {z:+.2f}: +1 s {d1:+.3f} m/s ({d1 * 3.6:+.2f} km/h), +2 s {d2:+.3f} m/s ({d2 * 3.6:+.2f} km/h)' + (' -> worth something' if v0 == 6 and d1 >= 0.2 else ''))
    print('\n### descriptive: the speed each place holds on the face whose slope holds 8 m/s at -0.25')
    h8 = cs.get((HIS, 8))
    if h8 and h8['ok']:
        need = h8['D']
        import math
        theta = math.degrees(math.asin(min(1, need / h8['W'])))
        print(f'slope {theta:.2f} deg (D {need:.1f} N)')
        for z in zs:
            pts = [(v, cs[(z, v)]['D']) for v in vs if cs.get((z, v)) and cs[(z, v)]['ok']]
            held = None
            # the highest speed at which D crosses `need` going up (the stable branch past the hump)
            for (v0, d0), (v1, d1) in zip(pts, pts[1:]):
                if (d0 - need) * (d1 - need) <= 0 and d1 != d0:
                    held = v0 + (need - d0) * (v1 - v0) / (d1 - d0)
            print(f'- z {z:+.2f}: ' + (f'{held:.2f} m/s ({held * 3.6:.1f} km/h)' if held else 'no crossing in 4-10 m/s') + '; D(v) ' + ', '.join(f'{v}:{d:.0f}' for v, d in pts))
