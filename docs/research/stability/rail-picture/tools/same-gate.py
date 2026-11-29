"""3.6q control (README §0.10): the amended gate's runs with m12 = m0 (Q = R1) against 3.6n's R1 gate rows, measure by
measure, and the loop dampings shared by both. Usage: python3 -I same-gate.py <this gate .json> <3.6n gate-R1.json>"""
import json, sys
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
def walk(x, y, path, out):
    if isinstance(x, dict):
        for k in x:
            if k in y: walk(x[k], y[k], path + [k], out)
    elif isinstance(x, list):
        for i, (p, q) in enumerate(zip(x, y)): walk(p, q, path + [str(i)], out)
    elif isinstance(x, (int, float)) and isinstance(y, (int, float)) and not isinstance(x, bool):
        out.append((abs(x - y), '.'.join(path)))
out = []
walk(a['rows'], b['rows'], ['rows'], out)
for z, w in zip(a['zeta'], b['zeta']):
    for key in ('rail0', 'cap'):
        for k in ('measOnMeas', 'measOnToday', 'todayOnMeas', 'todayOnToday'):
            walk(z[key][k], w[key][k], ['zeta', key, k], out)
m = max(out) if out else (0, '')
print(f'compared {len(out)} numbers; max |delta| = {m[0]} ({m[1]})')
