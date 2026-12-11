"""3.9q phase 20, amendment AC.3 controls 2-3 and the command by window, from the `lq` rows' `am` field (`AIMHOLD`). Read only.

usage: python3 -I p20aim.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated> <held states: 0,1 | 0,1,4>

Controls, on every `lq` row with an `am` field (every standing held step, all of the ride):
  2. raw1 = raw0 - T within 2e-9 rad; T recomputed from the row's own k0, xh, rx within phase 19's rounding bound
     (K0 to 6 decimals, the rest to 7); sent1 = clamp(raw1, lo, hi) within 1e-9; the row's `raw` and `sent` equal raw1 and
     sent1 within 1e-7; raw0 closes with every term (ref.u0 - b0 + sum + planned) within the rounding bound.
  3. fc = sent1 within 1e-9; on consecutive ticks, the next row's fp = this row's sent1 within 1e-9; ar = -raw1 within
     1e-9.
The `am` field's tick must be the row's own (`tk`), or the row is counted apart.

The command by window (U.7's rides, standing steps to the fall or 3 s, as p19lq.py): T, sent0 and sent1 (deg, + toward
the face), and the remaining groups' terms. The side is read once per ride, as p19line.py and p19lq.py.
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
HELD = [int(x) for x in sys.argv[5].split(',')]
DEG = 180 / math.pi
WINS = (('0-0.5 s', 0, 29), ('0.5-1 s', 30, 59), ('1-2 s', 60, 119), ('2-3 s', 120, 180), ('0.5-3 s pooled', 30, 180))
GROUPS = (('roll', (0, 1)), ('bank', (2, 3)), ('yaw', (4, 5)), ('twist', (6, 7)), ('lags', (8, 9)))


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def unit(v):
    m = math.sqrt(dot(v, v))
    return [x / m for x in v]


def axes(b):
    sx, sz = b['sl']
    n = unit([-sx, 1, -sz])
    s = unit([(1 if i == 1 else 0) - n[1] * n[i] for i in range(3)])
    return n, s


def q(xs, p=0.5):
    if not xs:
        return None
    xs = sorted(xs)
    i = p * (len(xs) - 1)
    lo = int(math.floor(i))
    hi = min(lo + 1, len(xs) - 1)
    return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)


def tri(xs, d=2):
    if not xs:
        return '-'
    return f'{q(xs):.{d}f} ({q(xs, .1):.{d}f} / {q(xs, .9):.{d}f})'


ROWS = (
    ('T', 'the term taken out, T (the held states\' -K0 (xh - ref))'),
    ('sent0', 'the original command sent (clamped)'),
    ('sent1', 'the rewritten command sent (clamped)'),
    ('d', 'the rewritten less the original, sent'),
    ('g_roll', 'the roll term (phi, phi-dot), as the tick formed it'),
    ('g_bank', 'the bank term (theta, theta-dot)'),
    ('g_yaw', 'the yaw term (r, beta), as the tick formed it'),
    ('g_twist', 'the twist term (theta_t, omega_u)'),
    ('g_lags', 'the lags\' term (delta, tau_a)'),
    ('b0', 'less the bias, -b0'),
    ('ru', 'the reference\'s command, ref.u0'),
    ('rP', 'the reference\'s board roll, ref.x[0]'),
    ('xP', 'the estimate\'s board roll, xh[0]'),
    ('rB', 'the reference\'s bank, ref.x[2]'),
    ('xB', 'the estimate\'s bank, xh[2]'),
    ('rR', 'the reference\'s yaw rate, ref.x[4], deg/s'),
    ('xR', 'the estimate\'s yaw rate, xh[4], deg/s'),
)

print(f'# 3.9q phase 20: the rewritten command (amendment AC; `tools/p20aim.py`), `{run}`, held states {HELD}\n')
print(f'Big seeds {", ".join(seeds)}; U.7\'s rides for the windows; every `lq` row with an `am` field for the controls. '
      'Degrees (deg/s for the yaw rate), + toward the face. p50 (p10 / p90).\n')
for sc in scripts:
    O = {w[0]: {k: [] for k, _ in ROWS} for w in WINS}
    c = dict(rows=0, own=0, rawT=0, Tre=0, clamp=0, rowraw=0, rowsent=0, close=0, fc=0, fp=0, fpn=0, ar=0, maxT=0.0, maxTre=0.0, maxfp=0.0)
    nride = 0
    tag = f'"script":"{sc}",'
    for seed in seeds:
        base = os.path.join(root, run, f'big_s{seed}')
        rides = {}
        for line in open(base + '.jsonl'):
            if tag not in line or not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in ('b', 'lq', 'summary', 'pp'):
                continue
            r = json.loads(line)
            if r.get('script') != sc:
                continue
            rd = rides.setdefault(r['wave'], {})
            if kind in ('summary', 'pp'):
                rd[kind] = r
            elif kind == 'lq':
                rd.setdefault('lqs', []).append(r)
            else:
                rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
        for wave, rd in rides.items():
            # The controls: every lq row of every ride, in order.
            prev = None
            for lq in rd.get('lqs', []):
                a = lq.get('am')
                if a is None:
                    continue
                c['rows'] += 1
                if a['tk'] != lq['tk']:
                    prev = None
                    continue
                c['own'] += 1
                n = lq['n']
                rx, xh, k0 = lq['rx'], lq['xh'], lq['k0']
                terms = [-k0[j] * (xh[j] - rx[j]) for j in range(n)]
                bound = sum(5e-7 * abs(xh[j] - rx[j]) + abs(k0[j]) * 1e-7 for j in range(n)) + 1.5e-7
                hbound = sum(5e-7 * abs(xh[j] - rx[j]) + abs(k0[j]) * 1e-7 for j in HELD) + 1e-9
                Tre = sum(terms[j] for j in HELD)
                c['rawT'] += abs(a['raw1'] - (a['raw0'] - a['term'])) <= 2e-9
                c['maxT'] = max(c['maxT'], abs(a['raw1'] - (a['raw0'] - a['term'])))
                c['Tre'] += abs(Tre - a['term']) <= hbound
                c['maxTre'] = max(c['maxTre'], abs(Tre - a['term']))
                c['clamp'] += abs(a['sent1'] - max(lq['lo'], min(lq['hi'], a['raw1']))) <= 1e-9 + 1e-6 * (a['raw1'] < lq['lo'] or a['raw1'] > lq['hi'])
                c['rowraw'] += abs(lq['raw'] - a['raw1']) <= 1e-7
                c['rowsent'] += abs(lq['sent'] - a['sent1']) <= 1e-7
                total = lq['ru'][0] - lq['b0'] + sum(terms) + (lq.get('pl') or 0)
                c['close'] += abs(total - a['raw0']) <= bound
                c['fc'] += abs(a['fc'] - a['sent1']) <= 1e-9
                c['ar'] += a['ar'] is not None and abs(a['ar'] + a['raw1']) <= 1e-9
                if prev is not None and a['tk'] == prev['tk'] + 1:
                    c['fpn'] += 1
                    c['fp'] += a['fp'] is not None and abs(a['fp'] - prev['sent1']) <= 1e-9
                    if a['fp'] is not None:
                        c['maxfp'] = max(c['maxfp'], abs(a['fp'] - prev['sent1']))
                prev = a
            # The windows: U.7's rides, as p19lq.py.
            sm = rd.get('summary') or {}
            if sm.get('stand') is None or not (rd.get('pp') or {}).get('placed'):
                continue
            B = rd.get('b', {})
            if 0 not in B or abs(cross(B[0]['bu'], B[0]['bf'])[1]) < math.sin(3 / DEG):
                continue
            nride += 1
            n0, s0 = axes(B[0])
            ss = 1 if dot(cross(B[0]['bu'], B[0]['bf']), s0) >= 0 else -1
            tf = sm.get('fellAfterStand')
            kend = 180 if tf is None else min(180, round(tf * 60) - 1)
            LQ = {round(lq['tS'] * 60): lq for lq in rd.get('lqs', [])}
            F = -ss * DEG
            for k in range(0, kend + 1):
                lq = LQ.get(k)
                if lq is None or lq.get('am') is None:
                    continue
                a = lq['am']
                n = lq['n']
                rx, xh, k0 = lq['rx'], lq['xh'], lq['k0']
                terms = [-k0[j] * (xh[j] - rx[j]) for j in range(n)]
                for o in [O[w[0]] for w in WINS if w[1] <= k <= w[2]]:
                    o['T'].append(F * a['term']); o['sent0'].append(F * a['sent0']); o['sent1'].append(F * a['sent1'])
                    o['d'].append(F * (a['sent1'] - a['sent0']))
                    for key, (name, idx) in zip(('g_roll', 'g_bank', 'g_yaw', 'g_twist', 'g_lags'), GROUPS):
                        o[key].append(F * sum(terms[j] for j in idx))
                    o['b0'].append(-F * lq['b0']); o['ru'].append(F * lq['ru'][0])
                    o['rP'].append(F * rx[0]); o['xP'].append(F * xh[0]); o['rB'].append(F * rx[2]); o['xB'].append(F * xh[2])
                    o['rR'].append(F * rx[4]); o['xR'].append(F * xh[4])
    print(f'## `{sc}`: {nride} rides read for the windows\n')
    print(f'Controls over {c["rows"]} rows with a rewrite ({c["own"]} with the rewrite of their own tick):')
    print(f'- 2: raw1 = raw0 - T within 2e-9 on {c["rawT"]} (largest {c["maxT"]:.1e}); T recomputed within its rounding on '
          f'{c["Tre"]} (largest {c["maxTre"]:.1e} rad); sent1 = clamp(raw1) on {c["clamp"]}; the row\'s raw = raw1 on '
          f'{c["rowraw"]} and sent = sent1 on {c["rowsent"]}; raw0 closes with every term within its rounding on {c["close"]}')
    print(f'- 3: fc = sent1 on {c["fc"]}; the next tick\'s fp = sent1 on {c["fp"]} of {c["fpn"]} consecutive pairs '
          f'(largest {c["maxfp"]:.1e}); ar = -raw1 on {c["ar"]}\n')
    print('| quantity | ' + ' | '.join(f'{w[0]} (n {len(O[w[0]]["T"])})' for w in WINS) + ' |')
    print('|---|' + '---|' * len(WINS))
    for key, label in ROWS:
        print(f'| {label} | ' + ' | '.join(tri(O[w[0]][key], 1 if key in ('rP', 'xP', 'rB', 'xB', 'rR', 'xR') else 2) for w in WINS) + ' |')
    print()
