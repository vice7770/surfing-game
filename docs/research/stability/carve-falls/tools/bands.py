"""3.9v amendment 2, for information: what the arm costs the turns that hold today, by speed.

python3 -I bands.py <runs root> <today's arm> <arm>

The 1 s and the 2 s turns that stand in both today and the arm (no fall from the stick to 1.25 s after the exit), by
today's speed through the water one second after the stick. For each band: the turns, how many the arm changed, and over
all the band's pairs the peak yaw rate (the arm over today, as a ratio: the least, the p50 and the largest), the nose's
turn 1 s after the exit (the arm less today, deg: the least, the p50, the largest) and the deepest rail in the window
(the arm's p50; today's p50).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from common import med, standing

ROOT, BASE, ARM = sys.argv[1], sys.argv[2], sys.argv[3]
BANDS = ((0, 10.5, 'under 10.5'), (10.5, 11.0, '10.5–11.0'), (11.0, 11.5, '11.0–11.5'), (11.5, 99, '11.5 and more'))


def unwrap(prev, cur):
    d = cur - prev
    while d > 180:
        d -= 360
    while d < -180:
        d += 360
    return prev + d


def turn(rd, dur):
    fa = rd['sum'].get('fellAfterStand')
    st = standing(rd)
    on = [s for s in st if (s.get('st') or 0) != 0]
    if not on:
        return None
    sign = 1 if on[0]['st'] > 0 else -1
    t0 = on[0]['tS']
    ex = t0 + dur
    if fa is not None and fa < ex + 1.25 - 1e-9:
        return None
    h = []
    for s in st:
        h.append(s['hdg'] if not h else unwrap(h[-1], s['hdg']))
    i0 = st.index(on[0])
    win = [s for s in st if t0 <= s['tS'] <= ex + 1.0]
    j = next((i for i in range(i0, len(st)) if st[i]['tS'] >= ex + 1.0 - 1e-9), None)
    v1 = next((s['vW'] for s in st if abs(s['tS'] - (t0 + 1.0)) < 0.009), None)
    return {'yaw': max(sign * s['yaw'] for s in win), 'hx1': sign * (h[j] - h[i0]) if j is not None else None, 'v1': v1,
            'rail': max(sign * s['rail'] for s in win)}


for variant, dur, lab in (('T1', 1.0, '1 s turn'), ('T2', 2.0, '2 s turn')):
    a_all, b_all = load(f'{ROOT}/{ARM}', variant), load(f'{ROOT}/{BASE}', variant)
    pairs = []
    for key, rb in b_all.items():
        if key[3] not in ('hisway:left', 'hisway:right') or key not in a_all or not rb['sum'] or rb['sum'].get('stand') is None or not a_all[key]['sum']:
            continue
        ta, tb = turn(a_all[key], dur), turn(rb, dur)
        if ta and tb and ta['hx1'] is not None and tb['hx1'] is not None and tb['v1'] is not None:
            pairs.append((ta, tb))
    print(f'## {ARM} against {BASE}, the {lab}: {len(pairs)} turns stand in both')
    print()
    print('| today\'s speed 1 s after the stick, m/s | turns | changed | peak yaw rate, the arm over today (least; p50; largest) | nose\'s turn 1 s after the exit, the arm less today, deg (least; p50; largest) | deepest rail, deg (arm; today) |')
    print('|---|---|---|---|---|---|')
    for lo, hi, name in BANDS:
        g = [(a, b) for a, b in pairs if lo <= b['v1'] < hi]
        if not g:
            print(f'| {name} | 0 | – | – | – | – |')
            continue
        ch = sum(1 for a, b in g if a['yaw'] != b['yaw'] or a['hx1'] != b['hx1'])
        rs = [a['yaw'] / b['yaw'] for a, b in g]
        ds = [a['hx1'] - b['hx1'] for a, b in g]
        print(f"| {name} | {len(g)} | {ch} | {min(rs):.2f}; {med(rs)}; {max(rs):.2f} | {min(ds):+.0f}; {med(ds, 1):+.1f}; {max(ds):+.0f} | {med([a['rail'] for a, b in g], 0):.0f}; {med([b['rail'] for a, b in g], 0):.0f} |")
    print()
