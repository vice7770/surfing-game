"""3.9j C2b read b (REGISTRATION.md §13): one ride's anatomy, base against arm on the same water, from the reversal to the
fall.

usage: python3 -I anatomy.py <bench dir> <tap file> <seed> <wave> <script> [<base> <arm>]   (default A0 A1)

Rows: the f rows (st, yaw, res, vW) and the o rows (ask, bank, rail, dep, rv) of the standing frames, keyed by the frame
tick round(tS * 60); the summary (fellAfterStand, cause); the tap's share of the face every 0.25 s (ids mapped as
`tap.py`). Signs: toward the new side s2 (the reversal's), so ask, bank, rail and yaw are multiplied by s2 (+ = leaning,
railed or yawing the new way); dep is the legs' depth (m).
- t_rev: the last standing frame of the base whose stick is still the first turn's (as `turnback.py`).
- Table: per 0.05 s from t_rev to the first fall + 0.5 s: base / arm for each channel, and the share at the quarter seconds.
- **The first channel to diverge**: the first time from t_rev that |arm - base| exceeds its threshold and stays over it
  for 6 frames (0.1 s): 2 deg for ask, bank and rail; 5 deg/s for yaw; 0.01 m for dep; 0.05 for res; 0.1 m/s for vW.
"""
import json
import sys

bench, tap_path, seed, wave, script = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
base, arm = (sys.argv[6], sys.argv[7]) if len(sys.argv) > 7 else ('A0', 'A1')
THRESH = {'ask': 2.0, 'bank': 2.0, 'rail': 2.0, 'yaw': 5.0, 'dep': 0.01, 'res': 0.05, 'vW': 0.1}
CH = ['ask', 'bank', 'rail', 'yaw', 'dep', 'res', 'vW']


def ride(variant):
    f, o, summ = {}, {}, None
    pre_f = f'{{"kind":"f","script":"{script}","wave":{wave},'
    pre_o = f'{{"kind":"o","script":"{script}","wave":{wave},'
    with open(f'{bench}/{variant}/big_s{seed}.jsonl') as fh:
        control = json.loads(fh.readline())
        for line in fh:
            if line.startswith(pre_f):
                d = json.loads(line)
                if d.get('ph') == 'standing':
                    f[round(d['tS'] * 60)] = d
            elif line.startswith(pre_o):
                d = json.loads(line)
                o[round(d['tS'] * 60)] = d
            elif line.startswith('{"kind":"summary"') and f'"script":"{script}","wave":{wave},' in line:
                summ = json.loads(line)
    return control, f, o, summ


cb, fb, ob, sb = ride(base)
ca, fa, oa, sa = ride(arm)
ticks = sorted(fb)
first = None
for k in ticks:
    if fb[k]['st'] != 0:
        first = 1 if fb[k]['st'] > 0 else -1
        break
t_rev = None
for k in ticks:
    if first and fb[k]['st'] * first < 0:
        t_rev = prev
        break
    prev = k
if t_rev is None:
    sys.exit('no reversal in the base ride')
s2 = -first

# the tap's share
variants, scripts = cb['variants'], cb['scripts']
V, S = len(variants), len(scripts)
share = {base: {}, arm: {}}
with open(tap_path) as fh:
    for line in fh:
        r = json.loads(line)
        if 'id' not in r or r.get('end') or r.get('share') is None:
            continue
        n = r['id']
        w, v, sc = n // (V * S) + 1, variants[(n % (V * S)) // S], scripts[n % S]
        if w == wave and sc == script:
            name = v.split('/')[-1]
            if name in share:
                share[name][round(r['tS'] * 60)] = r['share']


def val(f, o, k, ch):
    if k not in f:
        return None
    if ch in ('yaw', 'res', 'vW'):
        x = f[k][ch]
        return x * s2 if ch == 'yaw' else x
    if k not in o:
        return None
    x = o[k][ch]
    return x * s2 if ch in ('ask', 'bank', 'rail') else x


end = max(max(fb), max(fa))
show = min(end, min(max(fb), max(fa)) + 30)  # the table: to the first fall + 0.5 s
print(f'== {bench} s{seed} w{wave} {script}: {base} {sb["cause"] if sb and sb.get("cause") else "lasts"} at {sb.get("fellAfterStand") if sb else "-"} s, '
      f'{arm} {sa["cause"] if sa and sa.get("cause") else "lasts"} at {sa.get("fellAfterStand") if sa else "-"} s; standSea {sb and sb.get("standSea")} / {sa and sa.get("standSea")}; '
      f't_rev {t_rev / 60:.3f} s, new side {"+" if s2 > 0 else "-"} (signs toward it)')
print('| tS | ' + ' | '.join(f'{c} {base} / {arm}' for c in CH) + f' | share {base} / {arm} | rv ({arm}) |')
print('| --- |' + ' --- |' * (len(CH) + 2))
for k in range(t_rev, show + 1, 3):
    cells = []
    for ch in CH:
        a, b = val(fb, ob, k, ch), val(fa, oa, k, ch)
        fm = (lambda x: '-' if x is None else (f'{x:+.3f}' if ch in ('dep', 'res') else f'{x:+.1f}'))
        cells.append(f'{fm(a)} / {fm(b)}')
    q = next((j for j in range(k, k + 3) if j in share[base] or j in share[arm]), None)
    sh = f'{share[base].get(q, "-")} / {share[arm].get(q, "-")} (tS {q / 60:.2f})' if q is not None else ''
    rv = oa.get(k, {}).get('rv')
    rvs = f'sd {rv["sd"]} low {rv["low"]} up {rv["up"]}' if rv else ''
    print(f'| {k / 60:.2f} | ' + ' | '.join(cells) + f' | {sh} | {rvs} |')
print('first divergence (|arm - base| over the threshold for 0.1 s), s after t_rev:')
order = []
for ch in CH:
    run = 0
    for k in range(t_rev, end + 1):
        a, b = val(fb, ob, k, ch), val(fa, oa, k, ch)
        if a is None or b is None:
            break
        run = run + 1 if abs(b - a) > THRESH[ch] else 0
        if run == 6:
            k0 = k - 5
            order.append(((k0 - t_rev) / 60, ch, val(fb, ob, k0, ch), val(fa, oa, k0, ch)))
            break
for dt, ch, a, b in sorted(order):
    print(f'  {ch}: +{dt:.3f} s ({base} {a:+.3f}, {arm} {b:+.3f})')
missing = [c for c in CH if c not in [x[1] for x in order]]
if missing:
    print(f'  never (while both stand): {", ".join(missing)}')
