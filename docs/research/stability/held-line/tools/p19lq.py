"""3.9q phase 19, amendment AB.2: the ankle command's terms, from the `lq` rows (`LQTAP=on`). Read only.

usage: python3 -I p19lq.py <runs dir> <run> <scripts, comma-separated> <seeds, comma-separated>

U.7's rides; standing steps to the fall or 3 s; windows by tS 0-0.5, 0.5-1, 1-2, 2-3 s; p50 (p10 / p90).

The command (predictiveBalance.ts:2338-2349): u0 = ref.u0 - b0 - sum_j K0j (xh_j - ref_j), clamped (:2362). Each state
group's term is -sum K0j (xh_j - ref_j) over its states: roll (phi, phi-dot), bank (theta, theta-dot), yaw (r, beta), twist
(theta_t, omega_u), lags (delta, tau_a), heave (the four heave states, when carried). The model's angles are + to the
board's right; here every angle and term is signed + toward the face (the side read once per ride, as p19line.py) and
given in degrees (the ankle's rest is an angle).
"""
import json
import math
import os
import sys

root, run, scripts, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
DEG = 180 / math.pi
WINS = (('0-0.5 s', 0, 29), ('0.5-1 s', 30, 59), ('1-2 s', 60, 119), ('2-3 s', 120, 180), ('0.5-3 s pooled', 30, 180))
GROUPS = (('roll', (0, 1)), ('bank', (2, 3)), ('yaw', (4, 5)), ('twist', (6, 7)), ('lags', (8, 9)), ('heave', (10, 11, 12, 13)))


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


def tri(xs, d=1):
    if not xs:
        return '-'
    return f'{q(xs):.{d}f} ({q(xs, .1):.{d}f} / {q(xs, .9):.{d}f})'


ROWS = (
    ('ask', 'the lean asked (`o` row)'),
    ('bank', 'the body\'s `bank` (`o` row)'),
    ('rB', 'the reference\'s bank, ref.x[2]'),
    ('xB', 'the estimate\'s bank, xh[2]'),
    ('rP', 'the reference\'s board roll, ref.x[0]'),
    ('xP', 'the estimate\'s board roll, xh[0]'),
    ('rR', 'the reference\'s yaw rate, ref.x[4], deg/s'),
    ('xR', 'the estimate\'s yaw rate, xh[4], deg/s'),
    ('rS', 'the reference\'s slip, ref.x[5]'),
    ('xS', 'the estimate\'s slip, xh[5]'),
    ('rD', 'the reference\'s ankle rest, ref.x[8]'),
    ('xD', 'the estimate\'s ankle rest, xh[8]'),
    ('ru', 'the reference\'s command, ref.u0'),
    ('b0', 'less the bias, -b0'),
    ('g_roll', 'the roll term (phi, phi-dot)'),
    ('g_bank', 'the bank term (theta, theta-dot)'),
    ('g_yaw', 'the yaw term (r, beta)'),
    ('g_twist', 'the twist term (theta_t, omega_u)'),
    ('g_lags', 'the lags\' term (delta, tau_a)'),
    ('g_heave', 'the heave term'),
    ('g_phi', 'of the roll term, the roll (phi) alone (added after the first read)'),
    ('g_phid', 'of the roll term, its rate (phi-dot) alone (added after the first read)'),
    ('g_th', 'of the bank term, the bank (theta) alone (added after the first read)'),
    ('g_thd', 'of the bank term, its rate (theta-dot) alone (added after the first read)'),
    ('xPd', 'the estimate\'s board roll rate, xh[1], deg/s (added after the first read)'),
    ('raw', 'the raw command'),
    ('sent', 'the sent command (clamped)'),
    ('short', 'the reference\'s command less the sent'),
    ('half', 'half the shortfall (the ask less the body\'s `bank`)'),
)

print('# 3.9q phase 19: the ankle command\'s terms (amendment AB.2; `tools/p19lq.py`)\n')
print(f'`{run}`, Big seeds {", ".join(seeds)}; U.7\'s rides; standing steps. Degrees (deg/s for the yaw rate), + toward the '
      'face. p50 (p10 / p90). Each term is -K0 (xh - ref) over its states, so a term below 0 holds the ankle\'s rest away '
      'from the face.\n')
for sc in scripts:
    O = {w[0]: {k: [] for k, _ in ROWS} for w in WINS}
    close = [0, 0, 0.0, 0]
    clamp = [0, 0]
    nride = 0
    nstate = set()
    tag = f'"script":"{sc}",'
    for seed in seeds:
        base = os.path.join(root, run, f'big_s{seed}')
        rides = {}
        for line in open(base + '.jsonl'):
            if tag not in line or not line.startswith('{"kind":"'):
                continue
            kind = line[9:line.index('"', 9)]
            if kind not in ('b', 'o', 'lq', 'summary', 'pp'):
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
            LQ, Ob = rd.get('lq', {}), rd.get('o', {})
            prev_tk = None
            for k in range(0, kend + 1):
                lq = LQ.get(k)
                if lq is None:
                    continue
                n = lq['n']
                nstate.add(n)
                rx, xh, k0, ru = lq['rx'], lq['xh'], lq['k0'], lq['ru']
                F = -ss * DEG  # the model's + right to + toward the face, in degrees
                terms = [-k0[j] * (xh[j] - rx[j]) for j in range(n)]
                total = ru[0] - lq['b0'] + sum(terms) + (lq.get('pl') or 0)
                close[0] += 1
                err = abs(total - lq['raw'])
                close[1] += err <= 1e-6
                close[2] = max(close[2], err)
                # the rows' own rounding: K0 written to 6 decimals, ref, xh, b0, the commands to 7
                bound = sum(5e-7 * abs(xh[j] - rx[j]) + abs(k0[j]) * 1e-7 for j in range(n)) + 1.5e-7
                close[3] += err <= bound
                clamp[0] += 1
                clamp[1] += lq['raw'] < lq['lo'] - 1e-12 or lq['raw'] > lq['hi'] + 1e-12
                for o in [O[w[0]] for w in WINS if w[1] <= k <= w[2]]:
                    for key, (name, idx) in zip(('g_roll', 'g_bank', 'g_yaw', 'g_twist', 'g_lags', 'g_heave'), GROUPS):
                        if max(idx) < n:
                            o[key].append(F * sum(terms[j] for j in idx))
                    o['g_phi'].append(F * terms[0]); o['g_phid'].append(F * terms[1])
                    o['g_th'].append(F * terms[2]); o['g_thd'].append(F * terms[3]); o['xPd'].append(F * xh[1])
                    o['rB'].append(F * rx[2]); o['xB'].append(F * xh[2])
                    o['rP'].append(F * rx[0]); o['xP'].append(F * xh[0])
                    o['rR'].append(F * rx[4]); o['xR'].append(F * xh[4])
                    o['rS'].append(F * rx[5]); o['xS'].append(F * xh[5])
                    o['rD'].append(F * rx[8]); o['xD'].append(F * xh[8])
                    o['ru'].append(F * ru[0]); o['b0'].append(-F * lq['b0'])
                    o['raw'].append(F * lq['raw']); o['sent'].append(F * lq['sent'])
                    o['short'].append(F * (ru[0] - lq['sent']))
                    ob = Ob.get(k)
                    if ob is not None and ob.get('ask') is not None:
                        o['ask'].append(ss * ob['ask']); o['bank'].append(ss * ob['bank'])
                        o['half'].append(0.5 * (ss * ob['ask'] - ss * ob['bank']))
    print(f'## `{sc}`: {nride} rides; states {sorted(nstate)}; the split closes within 1e-6 rad on {close[1]} of {close[0]} '
          f'rows (largest error {close[2]:.2e} rad), and within its own rounding (K0 to 6 decimals, the rest to 7) on {close[3]}; the clamp binds on {clamp[1]} of {clamp[0]}\n')
    print('| quantity | ' + ' | '.join(f'{w[0]} (n {len(O[w[0]]["ru"])})' for w in WINS) + ' |')
    print('|---|' + '---|' * len(WINS))
    for key, label in ROWS:
        print(f'| {label} | ' + ' | '.join(tri(O[w[0]][key], 2 if key.startswith('g_') or key in ('ru', 'b0', 'raw', 'sent', 'short') else 1) for w in WINS) + ' |')
    print()
