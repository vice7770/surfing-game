"""3.9q phase 16, amendment X.6: the added-mass entry's split, on the wave and on flat water. Read only.

usage: python3 -I p16read.py <runs dir> <wave run> <scripts, comma-separated> <seeds, comma-separated> <captive dir>

Wave: U.7's 15 rides (as p15read), standing steps over tS 0-0.5 s (the `am` row of each step). + rolls the board into
the face (x sign(f.t), V.1's axes). Uphill side: the patches whose side of the centre line lies up the face (left.s > 0
puts the board's left side uphill). Per side, mass-weighted: m_a (kg), the patches' acceleration along the surface's
normal (m/s2, + out of the water), their velocity along it (m/s, + out), and the added mass gained per substep (kg).

Flat water (`<captive dir>/v*/cap.jsonl`): + rolls the board further onto its low rail (x sign(left.y)); low side:
the board's left side when left.y < 0. Windows: the ramp 0-0.25 s, the hold's first quarter second 0.25-0.5 s, and
the steady hold (the last 1 s).

X.4b: each part's force along its normal per side (N, + out of the water), and its roll moment about the board's own
centre (on the wave the same as the booked one; on the lab board, whose payload rider lifts the body's centre 0.9 m,
not). The flat-water comparison uses the forces and the own-centre moments.
"""
import glob
import json
import math
import os
import sys

root, run, scripts, seeds, capdir = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(x) for x in sys.argv[4].split(',')], sys.argv[5]
DEG = 180 / math.pi
PARTS = (('A', 'A: ruling 3 wall push'), ('imp', 'C: implicit added mass'), ('entE', 'C: entry, explicit'), ('entI', 'C: entry, implicit'), ('D', 'D: submerged plate'))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(a):
    m = math.sqrt(dot(a, a))
    return [x / m for x in a]


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    i = (len(xs) - 1) * p
    lo = int(i)
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else None


def f(x, n=1):
    return '-' if x is None else f'{x:.{n}f}'


def wmean(num, den):
    return sum(num) / sum(den) if den and sum(den) > 0 else None


print('# 3.9q phase 16: the added-mass entry split (amendment X; `tools/p16read.py`)\n')
print(f'Wave: `{run}`, Big seeds {seeds}, U.7\'s 15 rides, standing steps over tS 0-0.5 s; + rolls the board into the face. '
      'Means (p50 in brackets), N m.\n')
WAVE = {}
wallmax = accmax = nA = nB = 0
for sc in scripts:
    o = WAVE[sc] = {'steps': 0, 'rides': 0, 'tot': [], 'led': [], 'B': []}
    for k, _ in PARTS:
        o[k] = {'up': [], 'down': [], 'both': []}
    for x in ('ma', 'an', 'vn', 'ent'):
        o[x] = {'up': [], 'down': []}
    o['anw'] = {'up': [], 'down': []}
    for x in ('FA', 'Fimp', 'Fent', 'FD'):
        o[x] = {'up': [], 'down': []}
    o['vnw'] = {'up': [], 'down': []}
    for seed in seeds:
        path = os.path.join(root, run, f'big_s{seed}.jsonl')
        if not os.path.exists(path):
            continue
        tag = f'"script":"{sc}"'
        rides = {}
        for line in open(path):
            if tag not in line or not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in ('b', 'w', 'am', 'summary', 'pp'):
                continue
            r = json.loads(line)
            if r.get('script') != sc:
                continue
            rd = rides.setdefault(r['wave'], {})
            if kind in ('summary', 'pp'):
                rd[kind] = r
            else:
                rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
        for wave, rd in rides.items():
            sm = rd.get('summary') or {}
            B = rd.get('b', {})
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed') or 0 not in B:
                continue
            if abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
                continue
            o['rides'] += 1
            tf = sm.get('fellAfterStand')
            kf = round(tf * 60) if tf is not None else 10 ** 6
            AM, W = rd.get('am', {}), rd.get('w', {})
            for k in range(1, min(30, kf - 1) + 1):
                a, b = AM.get(k), B.get(k)
                if a is None or b is None:
                    continue
                wallmax = max(wallmax, a['wall'])
                accmax = max(accmax, a['accel'])
                nA += a['nA']
                nB += a['nB']
                sx, sz = b['sl']
                n = unit([-sx, 1, -sz])
                s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
                t = cross(n, s)
                left = cross(b['bu'], b['bf'])
                sg = 1 if dot(b['bf'], t) >= 0 else -1
                up = 0 if dot(left, s) > 0 else 1
                o['steps'] += 1
                o['tot'].append(sg * a['total'])
                if W.get(k):
                    o['led'].append(sg * W[k]['qAm'])
                o['B'].append(sg * a['B'])
                for key, _ in PARTS:
                    o[key]['up'].append(sg * a[key][up])
                    o[key]['down'].append(sg * a[key][1 - up])
                    o[key]['both'].append(sg * (a[key][0] + a[key][1]))
                for side, j in (('up', up), ('down', 1 - up)):
                    for x in ('FA', 'Fimp', 'Fent', 'FD'):
                        if a.get(x) is not None:
                            o[x][side].append(a[x][j])
                    ma = a['ma'][j] or 0
                    o['ma'][side].append(ma)
                    o['ent'][side].append(a['ent'][j])
                    if a['an'][j] is not None:
                        o['anw'][side].append((a['an'][j] * ma, ma))
                    if a['vn'][j] is not None:
                        o['vnw'][side].append((a['vn'][j] * ma, ma))

print('| script | rides, steps | the entry (tap) | the ledger\'s qAm | ' + ' | '.join(name for _, name in PARTS) + ' | B: plate wall |')
print('|---|---|---|---|' + '---|' * len(PARTS) + '---|')
for sc in scripts:
    o = WAVE[sc]
    cells = [f"{f(mean(o[k]['both']))} ({f(q(o[k]['both']))})" for k, _ in PARTS]
    print(f"| `{sc}` | {o['rides']}, {o['steps']} | {f(mean(o['tot']))} ({f(q(o['tot']))}) | {f(mean(o['led']))} | " + ' | '.join(cells) + f" | {f(mean(o['B']))} |")
print('\n**By side** (mean, N m; uphill / downhill):\n')
print('| script | ' + ' | '.join(name for _, name in PARTS) + ' |')
print('|---|' + '---|' * len(PARTS))
for sc in scripts:
    o = WAVE[sc]
    print(f"| `{sc}` | " + ' | '.join(f"{f(mean(o[k]['up']))} / {f(mean(o[k]['down']))}" for k, _ in PARTS) + ' |')
print('\n**The patches, per side** (uphill / downhill; m_a and e per substep, mass-weighted acceleration and velocity along the surface normal, + out of the water):\n')
print('| script | m_a, kg | acceleration along nu, m/s2 | velocity along nu, m/s | added mass gained, kg per substep |')
print('|---|---|---|---|---|')
for sc in scripts:
    o = WAVE[sc]
    an = [wmean([x for x, _ in o['anw'][s]], [w for _, w in o['anw'][s]]) for s in ('up', 'down')]
    vn = [wmean([x for x, _ in o['vnw'][s]], [w for _, w in o['vnw'][s]]) for s in ('up', 'down')]
    print(f"| `{sc}` | {f(mean(o['ma']['up']))} / {f(mean(o['ma']['down']))} | {f(an[0], 2)} / {f(an[1], 2)} | {f(vn[0], 3)} / {f(vn[1], 3)} | "
          f"{f(mean(o['ent']['up']), 4)} / {f(mean(o['ent']['down']), 4)} |")
print('\n**The forces along the normal, per side** (mean N, uphill / downhill, + out of the water):\n')
print('| script | A: wall push | C: implicit added mass | C: entry | D: plate |')
print('|---|---|---|---|---|')
for sc in scripts:
    o = WAVE[sc]
    print(f"| `{sc}` | " + ' | '.join(f"{f(mean(o[x]['up']), 0)} / {f(mean(o[x]['down']), 0)}" for x in ('FA', 'Fimp', 'Fent', 'FD')) + ' |')
print(f'\n**Question 3** (every `am` row read above): the most patches in a substep with wall water {wallmax}, with the library\'s acceleration {accmax}; writes at A {nA}, at B {nB}.\n')
if 'hisway:slip0' in WAVE:
    base = WAVE['hisway:slip0']
    print('**X.7, responsible:** each part\'s mean minus `slip0`\'s, against the whole entry\'s:\n')
    for sc in scripts:
        if sc == 'hisway:slip0':
            continue
        o = WAVE[sc]
        dt = (mean(o['tot']) or 0) - (mean(base['tot']) or 0)
        cells = []
        for k, name in PARTS:
            dk = (mean(o[k]['both']) or 0) - (mean(base[k]['both']) or 0)
            cells.append(f"{name} {f(dk)} ({f(dk / dt if dt else None, 2)})")
        print(f"- `{sc}`: the entry {f(dt)}; " + '; '.join(cells))
    print()

print('## Flat water: the captive board (`am-captive.ts`)\n')
print('+ rolls the board further onto its low rail. Means over each window, N m. The sides are low / high.\n')
CAP = {}
for path in sorted(glob.glob(os.path.join(capdir, 'v*', 'cap.jsonl'))):
    for line in open(path):
        r = json.loads(line)
        if r.get('kind') != 'cap':
            continue
        CAP.setdefault((r['v'], r['rail']), []).append(r)
WINS = (('ramp 0-0.25 s', 0, 0.25 + 1e-6), ('hold 0.25-0.5 s', 0.25 + 1e-6, 0.5 + 1e-6), ('steady, last 1 s', 1.25 + 1e-6, 9))
print('| speed, rail | window | roll, deg | the entry, booked | the entry about the board\'s own centre | own centre: C implicit, low / high | own centre: C entry, low / high | own centre: D, low / high | force N: C implicit, low / high | force N: C entry, low / high | force N: D, low / high | pressure, booked | low side: m_a kg, acceleration m/s2, velocity m/s |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
steady = {}
for (v, rail), rows in sorted(CAP.items()):
    for name, t0, t1 in WINS:
        sel = [x for x in rows if t0 < x['t'] <= t1]
        if not sel:
            continue
        acc = {k: [] for k in ('tot', 'impL', 'impH', 'entL', 'entH', 'DL', 'DH', 'P', 'Rad', 'roll', 'ma', 'an', 'vn', 'own', 'oiL', 'oiH', 'oeL', 'oeH', 'odL', 'odH', 'fiL', 'fiH', 'feL', 'feH', 'fdL', 'fdH')}
        for x in sel:
            sig = 1 if (x['leftY'] or 0) >= 0 else -1
            lo = 0 if (x['leftY'] or 0) < 0 else 1
            acc['tot'].append(sig * x['total'])
            acc['impL'].append(sig * x['imp'][lo])
            acc['impH'].append(sig * x['imp'][1 - lo])
            acc['entL'].append(sig * (x['entE'][lo] + x['entI'][lo]))
            acc['entH'].append(sig * (x['entE'][1 - lo] + x['entI'][1 - lo]))
            acc['DL'].append(sig * x['D'][lo])
            acc['DH'].append(sig * x['D'][1 - lo])
            acc['P'].append(sig * x['qP'])
            acc['Rad'].append(sig * x['qRad'])
            acc['roll'].append(x['roll'])
            acc['ma'].append(x['ma'][lo])
            acc['an'].append(x['an'][lo])
            acc['vn'].append(x['vn'][lo])
            acc['own'].append(sig * (sum(x['oA']) + sum(x['oimp']) + sum(x['oent']) + sum(x['oD'])))
            for key, nm in (('oimp', 'oi'), ('oent', 'oe'), ('oD', 'od')):
                acc[nm + 'L'].append(sig * x[key][lo])
                acc[nm + 'H'].append(sig * x[key][1 - lo])
            for key, nm in (('Fimp', 'fi'), ('Fent', 'fe'), ('FD', 'fd')):
                acc[nm + 'L'].append(x[key][lo])
                acc[nm + 'H'].append(x[key][1 - lo])
        m = {k: mean(vv) for k, vv in acc.items()}
        if name.startswith('steady'):
            steady[(v, rail)] = m
        print(f"| {v} m/s, {rail}° | {name} | {f(m['roll'])} | {f(m['tot'])} | {f(m['own'])} | {f(m['oiL'])} / {f(m['oiH'])} | {f(m['oeL'])} / {f(m['oeH'])} | "
              f"{f(m['odL'])} / {f(m['odH'])} | {f(m['fiL'], 0)} / {f(m['fiH'], 0)} | {f(m['feL'], 0)} / {f(m['feH'], 0)} | {f(m['fdL'], 0)} / {f(m['fdH'], 0)} | "
              f"{f(m['P'])} | {f(m['ma'])}, {f(m['an'], 2)}, {f(m['vn'], 3)} |")
print('\n**Controls 3 and 4:**\n')
for v in sorted({k[0] for k in steady}):
    z = steady.get((v, 0))
    if z:
        print(f"- {v} m/s, rail 0, steady: the entry {f(z['tot'], 2)} N m booked, {f(z['own'], 2)} about the board's own centre (within +-1: {'yes' if abs(z['tot']) <= 1 else 'no'})")
p, m_ = steady.get((9, 20)), steady.get((9, -20))
if p and m_:
    ok = all(abs(p[k] - m_[k]) <= max(0.5, 0.05 * max(abs(p[k]), abs(m_[k]))) for k in ('tot', 'impL', 'impH', 'entL', 'entH', 'DL', 'DH', 'own', 'oiL', 'oiH', 'oeL', 'oeH', 'odL', 'odH'))
    print(f"- 9 m/s, rail 20 against -20, steady: the entry {f(p['tot'], 2)} against {f(m_['tot'], 2)}; implicit low {f(p['impL'], 2)} / {f(m_['impL'], 2)}; "
          f"entry low {f(p['entL'], 2)} / {f(m_['entL'], 2)}; plate low {f(p['DL'], 2)} / {f(m_['DL'], 2)}; every part within 5 % or 0.5: {'yes' if ok else 'no'}")
