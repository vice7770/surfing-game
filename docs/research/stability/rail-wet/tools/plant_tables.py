"""3.8m: the balance's two free tables from the lab's rows, the switch off and on.

PLANT_SPEEDS' reduction (reproduced from 3.2's plant-speeds.jsonl against the shipped table, `--check32`): at each speed the
lab's part `captive` rows, the whole water ('all'): roll = [N, Y, Kdeck] at 1 deg of roll per rad; slip the same at 1 deg of
slip; yaw = [N, Y, Kdeck] at -0.1 rad/s of yaw rate per rad/s; rate = the mean of the deck's roll rate at 0.2 and 0.5 rad/s,
per rad/s. RAIL_PLANT's: settled.probe.ts PART=free, each derivative's kept number (`per`, the last second's central
difference) [N, Y, K]; trimYaw, trimSlipDeg and pull from the trim.

usage: python3 -I plant_tables.py <lab dir> [--check32 <plant-speeds.jsonl>]   (reads captive-{off,on}.jsonl, settled-{off,on}.jsonl)
Prints the control (the off rows against the shipped tables), the difference on - off, and the wet tables (shipped + on - off) as TS.
"""
import json, math, os, re, sys
D = 180 / math.pi
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '../../../../../src/physics/predictiveBalance.ts')


def shipped():
    s = open(SRC).read()
    ps = {}
    for m in re.finditer(r"'([\d.]+)': \{ roll: \[([^\]]+)\], slip: \[([^\]]+)\], yaw: \[([^\]]+)\], rate: \[([^\]]+)\], drag: ([\d.]+) \}", s):
        ps[m.group(1)] = {k: [float(x) for x in m.group(i).split(',')] for i, k in ((2, 'roll'), (3, 'slip'), (4, 'yaw'), (5, 'rate'))}
        ps[m.group(1)]['drag'] = float(m.group(6))
    rp = {}
    for m in re.finditer(r"'(\d+\|\d+)': \{ roll: \[([^\]]+)\], slip: \[([^\]]+)\], yaw: \[([^\]]+)\], rate: \[([^\]]+)\], trimYaw: ([-\d.]+), trimSlipDeg: ([-\d.]+), pull: ([\d.]+|null) \}", s):
        rp[m.group(1)] = {k: [float(x) for x in m.group(i).split(',')] for i, k in ((2, 'roll'), (3, 'slip'), (4, 'yaw'), (5, 'rate'))}
        rp[m.group(1)].update(trimYaw=float(m.group(6)), trimSlipDeg=float(m.group(7)), pull=None if m.group(8) == 'null' else float(m.group(8)))
    return ps, rp


def captive(path):
    out = {}
    for line in open(path):
        d = json.loads(line)
        if d.get('part') != 'captive':
            continue
        v = d['v']; a = d['parts']['all']; row = out.setdefault(v, {})
        three = lambda k: [a['N'] / k, a['Y'] / k, a['Kdeck'] / k]
        if d['case'] == 'roll' and d['deg'] == 1: row['roll'] = three(1 / D)
        elif d['case'] == 'slip' and d['deg'] == 1: row['slip'] = three(1 / D)
        elif d['case'] == 'yawRate' and abs(d['rate'] + 0.1) < 1e-9: row['yaw'] = three(-0.1)
        elif d['case'] == 'rollRate-deck': row.setdefault('_rate', []).append(three(d['rate']))
    for v, row in out.items():
        rr = row.pop('_rate', [])
        if len(rr) == 2: row['rate'] = [(x + y) / 2 for x, y in zip(*rr)]
    return out


def settled(path):
    out = {}
    for line in open(path):
        d = json.loads(line)
        if d.get('part') != 'free':
            continue
        key = f"{d['v']}|{d['rail']}"
        if d.get('stalled'):
            out[key] = None; continue
        out[key] = {k: d[k]['per'][:3] for k in ('roll', 'slip', 'yaw', 'rate')}
        out[key]['settled'] = {k: d[k]['settled'] for k in ('roll', 'slip', 'yaw', 'rate')}
        t = d['trim']; out[key].update(trimYaw=t['yawRate'], trimSlipDeg=t['slipDeg'], pull=t['pull'])
    return out


def fmt(x, d=1):
    return f"{round(x, d):g}" if abs(x) >= 1e-12 else '0'


def compare(name, measured, table, keys, fields=('roll', 'slip', 'yaw', 'rate')):
    worst = []
    for k in keys:
        m, t = measured.get(k), table.get(k)
        if not m or not t:
            print(f'  {name} {k}: missing ({"measured" if not m else "shipped"})'); continue
        cells = []
        for f in fields:
            for i in range(3):
                a, b = m[f][i], t[f][i]
                cells.append((abs(a - b), abs(a - b) / max(1.0, abs(b)), f'{f}[{i}]', a, b))
        big = max(cells, key=lambda c: c[1])
        close = sum(1 for c in cells if c[1] <= 0.01 or c[0] <= 0.15)
        worst.append(big[1])
        print(f'  {name} {k:>6}: {close:2d}/12 within 1% (or 0.15); largest {big[2]} measured {big[3]:.2f} shipped {big[4]:.2f} ({100 * big[1]:.1f}%)')
    return worst


def main():
    lab = sys.argv[1]
    ps, rp = shipped()
    if '--check32' in sys.argv:
        m = captive(sys.argv[sys.argv.index('--check32') + 1])
        print('3.2 plant-speeds.jsonl, reduced, against the shipped PLANT_SPEEDS:')
        compare('PLANT_SPEEDS(3.2 rows)', {f'{v:g}': r for v, r in m.items()}, ps, sorted(ps, key=float))
    co = {f'{v:g}': r for v, r in captive(f'{lab}/captive-off.jsonl').items()}
    cn = {f'{v:g}': r for v, r in captive(f'{lab}/captive-on.jsonl').items()}
    so = settled(f'{lab}/settled-off.jsonl'); sn = settled(f'{lab}/settled-on.jsonl')
    print('\nC. the switch off, this lab today, against the shipped tables:')
    compare('PLANT_SPEEDS', co, ps, sorted(ps, key=float))
    compare('RAIL_PLANT', so, rp, sorted(rp, key=lambda k: tuple(map(float, k.split('|')))))
    print('\nThe switch on minus off (this lab):')
    for k in sorted(ps, key=float):
        if k in co and k in cn:
            print(f'  {k:>5}: ' + '  '.join(f'{f} [' + ', '.join(fmt(cn[k][f][i] - co[k][f][i]) for i in range(3)) + ']' for f in ('roll', 'slip', 'yaw', 'rate')))
    for k in sorted(rp, key=lambda k: tuple(map(float, k.split('|')))):
        a, b = so.get(k), sn.get(k)
        if a and b:
            unsettled = [f for f in ('roll', 'slip', 'yaw', 'rate') if not (a['settled'][f] and b['settled'][f])]
            print(f'  {k:>5}: ' + '  '.join(f'{f} [' + ', '.join(fmt(b[f][i] - a[f][i]) for i in range(3)) + ']' for f in ('roll', 'slip', 'yaw', 'rate'))
                  + f"  trimYaw {b['trimYaw'] - a['trimYaw']:+.4f} slip {b['trimSlipDeg'] - a['trimSlipDeg']:+.3f} pull "
                  + (f"{b['pull'] - a['pull']:+.3f}" if a['pull'] is not None else '-') + (f'  not settled: {unsettled}' if unsettled else ''))
        else:
            print(f'  {k:>5}: off {"lost" if not a else "ok"}, on {"lost" if not b else "ok"}')
    print('\nPLANT_SPEEDS_WET (shipped + on - off):')
    for k in sorted(ps, key=float):
        t = ps[k]
        if k not in co or k not in cn:
            raise SystemExit(f'missing {k}')
        w = {f: [t[f][i] + cn[k][f][i] - co[k][f][i] for i in range(3)] for f in ('roll', 'slip', 'yaw', 'rate')}
        dec = {'roll': 1, 'slip': 1, 'yaw': 1, 'rate': 2}
        print(f"  '{k}': {{ " + ', '.join(f"{f}: [{', '.join(fmt(w[f][i], dec[f]) for i in range(3))}]" for f in ('roll', 'slip', 'yaw', 'rate')) + f", drag: {t['drag']} }},")
    print('\nRAIL_PLANT_WET (shipped + on - off):')
    for k in sorted(rp, key=lambda k: tuple(map(float, k.split('|')))):
        t = rp[k]; a = so.get(k); b = sn.get(k)
        if not a or not b:
            raise SystemExit(f'lost {k}')
        w = {f: [t[f][i] + b[f][i] - a[f][i] for i in range(3)] for f in ('roll', 'slip', 'yaw', 'rate')}
        pull = 'null' if t['pull'] is None else fmt(t['pull'] + b['pull'] - a['pull'], 3)
        print(f"  '{k}': {{ " + ', '.join(f"{f}: [{','.join(fmt(w[f][i]) for i in range(3))}]" for f in ('roll', 'slip', 'yaw', 'rate'))
              + f", trimYaw: {fmt(t['trimYaw'] + b['trimYaw'] - a['trimYaw'], 4)}, trimSlipDeg: {fmt(t['trimSlipDeg'] + b['trimSlipDeg'] - a['trimSlipDeg'], 3)}, pull: {pull} }},")


main()
