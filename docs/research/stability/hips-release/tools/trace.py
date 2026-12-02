"""3.8k: one ride side by side in two or more arms of a bench, every STEP frames from FROM to TO (tS, s).
Columns per arm: H (deg toward the steer since tS 1.0, world), roll and bank (deg, the board's and the body's, + toward the
board's +x), twA (the hips' twist angle, deg), twAct (its active torque through the muscles' lag, N m), uT (the twist command
sent, N m, the model's sign), hR (the switch on), vS (m/s), res (the balance reserve) and lim (its binding term).

usage: FROM=1.9 TO=3.0 STEP=3 python3 -I trace.py <bench dir> <ride key> [arm ...]   (arms default braced hr)
"""
import json
import math
import os
import sys

FROM, TO, STEP = float(os.environ.get('FROM', 1.9)), float(os.environ.get('TO', 3.2)), int(os.environ.get('STEP', 3))
bench, key = sys.argv[1], sys.argv[2]
arms = sys.argv[3:] or ['braced', 'hr']
group, seed, wave, script = key.split(':')[0], key.split(':')[1][1:], key.split(':')[2][1:], ':'.join(key.split(':')[3:])
side = 1 if script.endswith('left') else -1 if script.endswith('right') else 1


def load(arm):
    o, f = {}, {}
    for line in open(f'{bench}/{arm}/{group}_s{seed}.jsonl'):
        if not line.startswith(('{"kind":"o"', '{"kind":"f"')):
            continue
        d = json.loads(line)
        if d.get('script') != script or str(d.get('wave')) != wave:
            continue
        (o if d['kind'] == 'o' else f)[round(d['tS'] * 60)] = d
    return o, f


data = {a: load(a) for a in arms}
lab = {}
for a in arms:
    p = f'{bench}/{a}/rides.jsonl'
    if os.path.exists(p):
        for line in open(p):
            r = json.loads(line)
            if r['id'] == key:
                lab[a] = 'lasts' if not r['fell'] else f"{r['cause']} {r['fellAt']:.2f}"
print(f'{key}: ' + '; '.join(f'{a} {lab.get(a, "?")}' for a in arms))
print('tS    ' + ' || '.join(f'{a:>6s}: H     roll  bank  twA   twAct  uT     hR vS    res   lim' for a in arms))
for n in range(round(FROM * 60), round(TO * 60) + 1, STEP):
    cells = []
    for a in arms:
        o, f = data[a]
        r, q = o.get(n), f.get(n)
        if r is None:
            cells.append(f'{"":>6s}  (off)' + ' ' * 52)
            continue
        h0 = o.get(60)
        H = side * ((r['hdg'] - h0['hdg'] + 180) % 360 - 180) if h0 else float('nan')
        cells.append(f'{"":>6s}  {H:5.1f} {r["roll"]:5.1f} {r["bank"]:5.1f} {math.degrees(r["twA"]):5.1f} {r["twAct"]:6.1f} {r["uT"]:6.1f} {r.get("hR", 0):1d} '
                     f'{r["vS"]:5.2f} {q["res"] if q else float("nan"):5.3f} {q.get("lim", "") if q else ""}')
    print(f'{n / 60:5.2f} ' + ' || '.join(cells))
