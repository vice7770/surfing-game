"""3.8f trace (REGISTRATION §5): today against braced on one ride, from G1's raw rows (f and o rows).
usage: python3 -I trace.py <runs/g1/<sea>_s<seed>.jsonl> <wave> <script, e.g. hisway^ or none:left> [step s, default 0.25]"""
import json
import math
import sys

path, wave, script = sys.argv[1], int(sys.argv[2]), sys.argv[3]
STEP = float(sys.argv[4]) if len(sys.argv) > 4 else 0.25
F, O, SUM, H5 = {}, {}, {}, {}
for line in open(path):
    r = json.loads(line)
    if r.get('wave') != wave or 'script' not in r:
        continue
    v, s = r['script'].split('/', 1)
    if s != script or v not in ('today', 'braced'):
        continue
    if r['kind'] == 'f':
        F.setdefault(v, []).append(r)
    elif r['kind'] == 'o':
        O.setdefault(v, {})[r['tS']] = r
    elif r['kind'] == 'summary':
        SUM[v] = r
    elif r['kind'] == 'h5':
        H5[v] = r['t']
a, b = F['today'], F['braced']
skip = {'kind', 'script', 't'}
first = next((x['tS'] for x, y in zip(a, b) if {k: v for k, v in x.items() if k not in skip} != {k: v for k, v in y.items() if k not in skip}), None)
print(f'{path.split("/")[-1]} w{wave} {script}: today fell {SUM["today"]["fellAfterStand"]} ({SUM["today"]["cause"]}), braced fell {SUM["braced"]["fellAfterStand"]} ({SUM["braced"]["cause"]})')
print(f'first f-row difference at tS {first}')
for key in ('bank', 'roll', 'hdg', 'twA'):
    lim = 1.0 if key != 'twA' else math.radians(1.0)
    t = next((tS for tS in sorted(O['today']) if tS in O['braced'] and O['today'][tS][key] is not None and O['braced'][tS][key] is not None and abs(O['today'][tS][key] - O['braced'][tS][key]) > lim), None)
    print(f'  first |{key} today - braced| > 1 deg: tS {t}')
COLS = [('vW', 'f', 2), ('res', 'f', 3), ('mg', 'f', 3), ('kn', 'f', 3), ('gr', 'f', 3), ('lim', 'f', 0), ('twA', 'o', 'deg'), ('twT', 'o', 1), ('twAct', 'o', 1), ('chain', 'o', 1),
        ('bank', 'o', 1), ('roll', 'o', 1), ('rail', 'o', 1), ('hdg', 'o', 1), ('crs', 'f', 1), ('yaw', 'f', 1), ('cPA', 'o', 3), ('cSA', 'o', 3), ('cM', 'o', 3), ('cHalf', 'o', 3), ('copX', 'o', 3), ('aT', 'o', 1)]
def val(v, tS, c, src, n):
    if src == 'f':
        row = next((x for x in F[v] if abs(x['tS'] - tS) < 1e-3), None)
    else:
        row = O[v].get(tS) or next((O[v][k] for k in O[v] if abs(k - tS) < 1e-3), None)
    if row is None or row.get(c) is None:
        return '·'
    x = row[c]
    if n == 'deg':
        return f'{math.degrees(x):.1f}'
    return str(x) if n == 0 else f'{x:.{n}f}'
end = float(sys.argv[6]) if len(sys.argv) > 6 else max(F['today'][-1]['tS'], F['braced'][-1]['tS'])
print('| tS | ' + ' | '.join(f'{c} T/B' for c, _, _ in COLS) + ' |')
print('| ' + ' | '.join(['---'] * (len(COLS) + 1)) + ' |')
t = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
while t <= end + 1e-9:
    tS = round(t, 4)
    print(f'| {tS:.2f} | ' + ' | '.join(f'{val("today", tS, c, s, n)} / {val("braced", tS, c, s, n)}' for c, s, n in COLS) + ' |')
    t += STEP
for v in ('today', 'braced'):
    st = [x for x in F[v] if x.get('res') is not None and x['t'] <= H5.get(v, 1e9) + 1e-9]
    lo = min(st, key=lambda x: x['res'])
    print(f'{v}: lowest reserve to 5 s {lo["res"]} at tS {lo["tS"]}, terms margin {lo["mg"]} knees {lo["kn"]} grip {lo["gr"]}, lim {lo["lim"]}; vW {lo["vW"]}')
    last = [x for x in F[v] if x['tS'] >= F[v][-1]['tS'] - 1.0 and x.get('res') is not None]
    if last:
        print(f'   over its last second: least margin {min(x["mg"] for x in last)}, least knees {min(x["kn"] for x in last)}, least grip {min(x["gr"] for x in last)}; lim counts', {k: sum(1 for x in last if x['lim'] == k) for k in set(x['lim'] for x in last)})
    fin = F[v][-1]
    print(f'   last row tS {fin["tS"]} at {fin["at"]} ft {fin.get("ft")}')
