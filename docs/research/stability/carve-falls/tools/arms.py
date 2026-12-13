"""3.9v: every arm's falls, turn and speed against today's ride on the same waves, and the registered pass lines.

python3 -I arms.py <runs root> <arm> [<arm> ...]      (the first arm is today's: A0; a root holds <arm>/T1 and <arm>/T2)

The definitions are REGISTRATION.md's:
- a turn is one stick: on a 1 s or 2 s drive the whole stick; on a reversal the first second ("rev1", read as far as the
  reversal) and the second ("rev2", from the reversal);
- the nose's turn is toward the stick, from the heading at the stick's first step; t45 and t90 are the seconds from the
  stick to the first standing step at that much turn, counted only when it comes 0.25 s or more before a fall (a board
  going over spins, and that is not a turn);
- the peak yaw rate is toward the stick, from the stick to 1 s after the turn's exit (to the reversal for a reversal's
  first turn), over the turns with no fall inside that window or within 0.25 s after it;
- the exit is the release (the second release on a reversal); the speed is through the water;
- the classes: stand (fall before 2 s), turn at speed (the stick on or released within 1 s, v0 >= 6 m/s), slow (a later
  fall with v0 < 6), other (a later fall at v0 >= 6 with no stick within 1 s). v0 is 0.25 s before the fall.
- paired numbers are the arm less today on the same seed, wave and drive, over the rides that stand in both at that
  moment (for t45 and t90: that reach the angle in both).

LINE3=stand (REGISTRATION.md amendment 2, the coordinator's clarification of line 3): the heading 1 s after the stick, the
times to 45 and 90 deg and the peak yaw rate are read on the turns that stand in both today and the arm, where a turn
stands when its ride has no fall from the stick to 1.25 s after the turn's exit; and the turns an arm saves (a fall in the
turn at speed today, standing in the arm) are reported separately, with no line. Without it, the first batch's reading.
"""
import os, sys
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from common import med, q, standing

ROOT = sys.argv[1]
ARMS = sys.argv[2:]
STAND = os.environ.get('LINE3') == 'stand'
DRIVES = [('T1', 'hisway'), ('T1', 'hisway:left'), ('T1', 'hisway:right'), ('T1', 'hisway:rev'), ('T1', 'hisway:revR'), ('T2', 'hisway:left'), ('T2', 'hisway:right')]
SHARP = [d for d in DRIVES if d[1] != 'hisway']


def unwrap(prev, cur):
    d = cur - prev
    while d > 180:
        d -= 360
    while d < -180:
        d += 360
    return prev + d


def read(rd, variant, script):
    """One ride's numbers: the fall and its class, and its turns."""
    sm = rd['sum']
    if not sm or sm.get('stand') is None:
        return None
    st = standing(rd)
    if not st:
        return None
    fa = sm.get('fellAfterStand')
    out = {'fell': fa is not None, 't': fa, 'turns': {}, 'st': st}
    on = [s for s in st if (s.get('st') or 0) != 0]
    if fa is not None:
        last = st[-1]
        before = [s for s in st if s['tS'] <= fa - 0.25 + 1e-9]
        v0 = before[-1]['vW'] if before else None
        near = (last.get('st') or 0) != 0 or (on and last['n'] - on[-1]['n'] <= 60)
        out['v0'] = v0
        out['cls'] = 'stand' if fa < 2 else 'turn' if near and v0 is not None and v0 >= 6 else 'slow' if v0 is not None and v0 < 6 else 'other'
        out['turnclass'] = fa >= 2 and bool(near)
    # the heading, unwrapped
    h = []
    for s in st:
        h.append(s['hdg'] if not h else unwrap(h[-1], s['hdg']))
    by_n = {s['n']: i for i, s in enumerate(st)}
    t_end = st[-1]['tS']
    safe_end = fa - 0.25 if fa is not None else 99

    def turn(name, i0, i_exit_t, sign, read_to):
        s0 = st[i0]
        t0 = s0['tS']
        tr = {'t0': t0, 'sign': sign, 'v_at': s0['vW']}
        for ang, key in ((45, 't45'), (90, 't90')):
            tr[key] = next((st[i]['tS'] - t0 for i in range(i0, len(st)) if st[i]['tS'] <= min(read_to, safe_end) and sign * (h[i] - h[i0]) >= ang), None)
        w_end = min(i_exit_t + 1.0, read_to)
        yw = [sign * st[i]['yaw'] for i in range(i0, len(st)) if st[i]['tS'] <= w_end]
        tr['yaw'] = max(yw) if yw else None
        tr['yaw_whole'] = fa is None or fa >= w_end + 0.25   # no fall inside the window, nor within 0.25 s after it
        tr['stands'] = fa is None or fa >= i_exit_t + 1.25 - 1e-9   # amendment 2: no fall from the stick to 1.25 s after the exit
        tr['fa'] = fa
        at1 = next((i for i in range(i0, len(st)) if st[i]['tS'] >= t0 + 1.0 - 1e-9), None)
        tr['h1'] = sign * (h[at1] - h[i0]) if at1 is not None and st[at1]['tS'] <= t0 + 1.0 + 0.02 else None
        for dt, key in ((0, 'vx'), (1, 'v1'), (2, 'v2'), (4, 'v4')):
            j = next((i for i in range(i0, len(st)) if st[i]['tS'] >= i_exit_t + dt - 1e-9), None)
            tr[key] = st[j]['vW'] if j is not None and st[j]['tS'] <= i_exit_t + dt + 0.02 else None
            # amendment 2, for information: the nose's turn at the exit and 1 s after it
            if dt in (0, 1):
                tr['hx' if dt == 0 else 'hx1'] = sign * (h[j] - h[i0]) if j is not None and st[j]['tS'] <= i_exit_t + dt + 0.02 else None
        out['turns'][name] = tr

    if on:
        i0 = by_n[on[0]['n']]
        sign = 1 if on[0]['st'] > 0 else -1
        rel = on[-1]['tS'] + 1 / 60
        flip = next((s for s in on if (s['st'] > 0) != (sign > 0)), None)
        if script in ('hisway:rev', 'hisway:revR'):
            # nominal times, so a ride that falls before the reversal still has its first turn's window
            t_flip = on[0]['tS'] + 1.0
            t_rel = on[0]['tS'] + 2.0
            turn('rev1', i0, t_rel, sign, t_flip)
            if flip is not None:
                turn('rev2', by_n[flip['n']], t_rel, -sign, 99)
        else:
            nominal = on[0]['tS'] + (1.0 if variant == 'T1' else 2.0)
            turn('turn', i0, nominal, sign, 99)
    return out


def table(arm):
    data = {}
    for variant in ('T1', 'T2'):
        root = f'{ROOT}/{arm}'
        if not os.path.isdir(f'{root}/{variant}'):
            continue
        rides = load(root, variant)
        for (v, seed, wave, script), rd in rides.items():
            if (variant, script) not in DRIVES:
                continue
            x = read(rd, variant, script)
            if x:
                data[(variant, script, seed, wave)] = x
    return data


def paired(a, b, drives, name, key, need=None):
    """The arm's and today's values on the rides where both have one; returns (n, p50 arm, p50 today, p50 of the differences)."""
    xs, ys, ds = [], [], []
    for k, x in a.items():
        if (k[0], k[1]) not in drives or k not in b:
            continue
        ta, tb = x['turns'].get(name), b[k]['turns'].get(name)
        if not ta or not tb or ta.get(key) is None or tb.get(key) is None:
            continue
        if need and not (ta.get(need) and tb.get(need)):
            continue
        xs.append(ta[key]); ys.append(tb[key]); ds.append(ta[key] - tb[key])
    return len(ds), med(xs), med(ys), med(ds)


tables = {arm: table(arm) for arm in ARMS}
base = tables[ARMS[0]]
print(f'today is {ARMS[0]}; rides that stood: ' + ', '.join(f'{arm} {len(t)}' for arm, t in tables.items()))
print()
print('## Falls by class (every drive: T1 straight, left, right, the two reversals; T2 left, right)')
print()
print('| arm | stood | fell by 8 s | at the stand (< 2 s) | in the turn at speed | after the speed is gone (< 6 m/s) | other (at speed, no stick within 1 s) | turn at speed, sharp drives only (line 1: 29 or fewer) | straight ride: falls by 8 s |')
print('|---|---|---|---|---|---|---|---|---|')
line1 = {}
for arm, t in tables.items():
    c = Counter(x['cls'] for x in t.values() if x['fell'])
    sharp = sum(1 for k, x in t.items() if x['fell'] and x['cls'] == 'turn' and (k[0], k[1]) in SHARP)
    line1[arm] = sharp
    straight = sum(1 for k, x in t.items() if x['fell'] and k[1] == 'hisway')
    print(f"| {arm} | {len(t)} | {sum(x['fell'] for x in t.values())} | {c['stand']} | {c['turn']} | {c['slow']} | {c['other']} | {sharp} of {sum(1 for k in t if (k[0], k[1]) in SHARP)} | {straight} of {sum(1 for k in t if k[1] == 'hisway')} |")
print()
print('## Falls in the turn at speed, by drive')
print()
print('| arm | ' + ' | '.join(f'{v} {s[7:] or "straight"}' for v, s in DRIVES) + ' |')
print('|---|' + '---|' * len(DRIVES))
for arm, t in tables.items():
    print(f'| {arm} | ' + ' | '.join(str(sum(1 for k, x in t.items() if (k[0], k[1]) == d and x['fell'] and x['cls'] == 'turn')) for d in DRIVES) + ' |')
print()
print('## Falls by 4 s, by drive (line 2: no drive up by more than 2); and at the stand')
print()
print('| arm | ' + ' | '.join(f'{v} {s[7:] or "straight"}' for v, s in DRIVES) + ' | at the stand, all drives |')
print('|---|' + '---|' * (len(DRIVES) + 1))
by4 = {}
for arm, t in tables.items():
    by4[arm] = [sum(1 for k, x in t.items() if (k[0], k[1]) == d and x['fell'] and x['t'] <= 4.0 + 1e-9) for d in DRIVES]
    stand = sum(1 for x in t.values() if x['fell'] and x['cls'] == 'stand')
    print(f'| {arm} | ' + ' | '.join(f"{n} of {sum(1 for k in t if (k[0], k[1]) == d)}" for n, d in zip(by4[arm], DRIVES)) + f' | {stand} |')

print()
print('## Outcomes that moved (today -> the arm, the same seed, wave and drive; "rode" is standing at 8 s)')
print()
for arm in ARMS[1:]:
    t = tables[arm]
    moved = Counter()
    for k, x in t.items():
        if k not in base:
            continue
        ca = x['cls'] if x['fell'] else 'rode'
        cb = base[k]['cls'] if base[k]['fell'] else 'rode'
        if ca != cb:
            moved[f'{cb} -> {ca}'] += 1
    sooner = sum(1 for k, x in t.items() if k in base and x['fell'] and base[k]['fell'] and x['t'] <= base[k]['t'] - 0.25)
    later = sum(1 for k, x in t.items() if k in base and x['fell'] and base[k]['fell'] and x['t'] >= base[k]['t'] + 0.25)
    print(f"- {arm}: " + (', '.join(f'{k}: {v}' for k, v in sorted(moved.items())) or 'none') + f'; falls 0.25 s or more sooner {sooner}, later {later}')

print()
print('## Falls in the turn at speed by the speed one second after the stick (tS 2.0), the 1 s and the 2 s sticks')
print()
print('Each cell: falls in the turn at speed / turns standing at tS 2.0 in that arm, by the arm\'s own speed through the water then.')
print()
BINS = ((0, 9, 'under 9'), (9, 10, '9–10'), (10, 11, '10–11'), (11, 11.5, '11–11.5'), (11.5, 99, '11.5 and more'))
print('| arm | stick | ' + ' | '.join(b[2] + ' m/s' for b in BINS) + ' |')
print('|---|---|' + '---|' * len(BINS))
for arm, t in tables.items():
    for variant, lab in (('T1', '1 s'), ('T2', '2 s')):
        cells = []
        for lo, hi, _ in BINS:
            g = []
            for k, x in t.items():
                if k[0] != variant or k[1] not in ('hisway:left', 'hisway:right'):
                    continue
                a = next((s for s in x['st'] if abs(s['tS'] - 2.0) < 0.009), None)
                if a is not None and lo <= a['vW'] < hi:
                    g.append(x['fell'] and x['cls'] == 'turn')
            cells.append(f'{sum(g)} of {len(g)}')
        print(f'| {arm} | {lab} | ' + ' | '.join(cells) + ' |')

GROUPS = [('1 s turn (T1 left, right)', [('T1', 'hisway:left'), ('T1', 'hisway:right')], 'turn'),
          ('2 s turn (T2 left, right)', [('T2', 'hisway:left'), ('T2', 'hisway:right')], 'turn'),
          ('reversal, 2nd turn (rev, revR)', [('T1', 'hisway:rev'), ('T1', 'hisway:revR')], 'rev2')]
print()
print('## The turn and the speed, each arm against today on the same waves')
print()
print('Each cell: the arm\'s p50; today\'s p50 on the same rides; the p50 of the paired differences (n pairs).')
print()
print('| arm | group | t45, s | t90, s | reach 45 / 90 (arm; today) | peak yaw rate, deg/s | heading 1 s after the stick, deg | speed at the exit, m/s | 2 s after | 4 s after |')
print('|---|---|---|---|---|---|---|---|---|---|')
verdict = defaultdict(list)
for arm, t in tables.items():
    for label, drives, name in GROUPS:
        cells = []
        for key, need in (('t45', None), ('t90', None)):
            n, a, b, d = paired(t, base, drives, name, key, 'stands' if STAND else None)
            cells.append(f'{a}; {b}; {d:+.2f} ({n})' if n else '– (0)')
            if n and arm != ARMS[0]:
                verdict[arm].append((f'{label} {key}', d <= 0.1 + 1e-9, f'{d:+.2f} s over {n}'))
        reach = lambda tab, k: sum(1 for kk, x in tab.items() if (kk[0], kk[1]) in drives and x['turns'].get(name, {}).get(k) is not None)
        turns_n = lambda tab: sum(1 for kk, x in tab.items() if (kk[0], kk[1]) in drives and name in x['turns'])
        cells.append(f"{reach(t, 't45')} / {reach(t, 't90')} of {turns_n(t)}; {reach(base, 't45')} / {reach(base, 't90')} of {turns_n(base)}")
        n, a, b, d = paired(t, base, drives, name, 'yaw', 'stands' if STAND else 'yaw_whole')
        cells.append(f'{a}; {b}; {d:+.1f} ({n})' if n else '– (0)')
        if n and arm != ARMS[0]:
            note = ''
            if STAND:
                # Beside the registered reading (the arm's p50 over today's p50), the p50 of the paired ratios, and how many pairs are under 90 %.
                rs = [x['turns'][name]['yaw'] / base[k]['turns'][name]['yaw'] for k, x in t.items()
                      if (k[0], k[1]) in drives and k in base and name in x['turns'] and name in base[k]['turns']
                      and x['turns'][name].get('stands') and base[k]['turns'][name].get('stands') and base[k]['turns'][name]['yaw']]
                note = f'; the p50 of the paired ratios {100 * med(rs, 3):.0f} %, {sum(r < 0.9 for r in rs)} of {len(rs)} pairs under 90 %'
            verdict[arm].append((f'{label} peak yaw', a >= 0.9 * b, f'{a} against {b} ({100 * a / b:.0f} %) over {n}{note}'))
        n, a, b, d = paired(t, base, drives, name, 'h1', 'stands' if STAND else None)
        cells.append(f'{a}; {b}; {d:+.1f} ({n})' if n else '– (0)')
        if n and arm != ARMS[0]:
            verdict[arm].append((f'{label} heading at +1 s', d >= -2 - 1e-9, f'{d:+.1f} deg over {n}'))
        for key in ('vx', 'v2', 'v4'):
            n, a, b, d = paired(t, base, drives, name, key)
            cells.append(f'{a}; {b}; {d:+.2f} ({n})' if n else '– (0)')
            if n and arm != ARMS[0] and key != 'vx':
                verdict[arm].append((f'{label} speed {key[1]} s after', d >= -0.3 - 1e-9, f'{d:+.2f} m/s over {n}'))
        print(f'| {arm} | {label} | ' + ' | '.join(cells) + ' |')

if STAND:
    print()
    print('## For information, no line: the nose\'s turn at the exit and 1 s after it, on the turns that stand in both')
    print()
    print('| arm | turn | turn at the exit, deg (arm; today; paired) | turn 1 s after the exit, deg |')
    print('|---|---|---|---|')
    for arm in ARMS[1:]:
        for label, drives, name in GROUPS:
            cells = []
            for key in ('hx', 'hx1'):
                n, a, b, d = paired(tables[arm], base, drives, name, key, 'stands')
                cells.append(f'{a}; {b}; {d:+.1f} ({n})' if n else '– (0)')
            print(f'| {arm} | {label} | ' + ' | '.join(cells) + ' |')
    print()
    print('## For information, no line: the turns that stand in both, split by whether the arm changed the ride')
    print()
    print('A ride is changed when its heading 1 s after the exit, or its peak yaw rate, is not today\'s. Each cell: the arm\'s p50; today\'s p50; the p50 of the paired differences.')
    print()
    print('| arm | turn | stand in both | changed | changed: heading 1 s after the stick, deg | changed: turn at the exit, deg | changed: turn 1 s after the exit, deg | changed: peak yaw rate, deg/s | changed: speed 2 s after the exit, m/s |')
    print('|---|---|---|---|---|---|---|---|---|')
    for arm in ARMS[1:]:
        t = tables[arm]
        for label, drives, name in GROUPS:
            both = [k for k, x in t.items() if (k[0], k[1]) in drives and k in base and name in x['turns'] and name in base[k]['turns']
                    and x['turns'][name]['stands'] and base[k]['turns'][name]['stands']]
            ch = [k for k in both if t[k]['turns'][name].get('hx1') != base[k]['turns'][name].get('hx1') or t[k]['turns'][name].get('yaw') != base[k]['turns'][name].get('yaw')]
            cells = []
            for key, nd in (('h1', 1), ('hx', 1), ('hx1', 1), ('yaw', 1), ('v2', 2)):
                xs = [(t[k]['turns'][name][key], base[k]['turns'][name][key]) for k in ch if t[k]['turns'][name].get(key) is not None and base[k]['turns'][name].get(key) is not None]
                cells.append(f"{med([a for a, b in xs], nd)}; {med([b for a, b in xs], nd)}; {med([a - b for a, b in xs], nd):+.{nd}f} ({len(xs)})" if xs else '– (0)')
            print(f'| {arm} | {label} | {len(both)} | {len(ch)} | ' + ' | '.join(cells) + ' |')
    print()
    print('## The turns an arm saves (a fall in the turn at speed today; in the arm, no fall from the stick to 1.25 s after the exit). No line.')
    print()
    print('Each cell: the arm\'s p50; today\'s p50 on the same rides; the p50 of the differences (rides). The heading and the lean are 1 s after the stick.')
    print()
    print('| arm | turn | today\'s falls in the turn at speed | saved | still fall in the turn at speed | fall otherwise before exit + 1.25 s | heading at 1 s, deg | speed then, m/s | arm: reach 45 deg, and after how long, s | arm: peak yaw rate, deg/s | arm: the nose\'s turn at the exit; 1 s after, deg | arm: speed 2 s after the exit, m/s | then: ride to 8 s / fall slow / fall at speed |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for arm in ARMS[1:]:
        t = tables[arm]
        for label, drives, name in GROUPS:
            today = [k for k, x in base.items() if (k[0], k[1]) in drives and x['fell'] and x['cls'] == 'turn']
            saved = [k for k in today if k in t and name in t[k]['turns'] and t[k]['turns'][name]['stands']]
            still = [k for k in today if k in t and t[k]['fell'] and t[k]['cls'] == 'turn']
            other = [k for k in today if k in t and k not in saved and k not in still]
            first = 'turn' if name == 'turn' else 'rev1'
            hs = [(t[k]['turns'][first]['h1'], base[k]['turns'][first]['h1']) for k in saved if t[k]['turns'][first].get('h1') is not None and base[k]['turns'][first].get('h1') is not None]
            vs = []
            for k in saved:
                a = next((s['vW'] for s in t[k]['st'] if abs(s['tS'] - (t[k]['turns'][first]['t0'] + 1.0)) < 0.009), None)
                b = next((s['vW'] for s in base[k]['st'] if abs(s['tS'] - (base[k]['turns'][first]['t0'] + 1.0)) < 0.009), None)
                if a is not None and b is not None:
                    vs.append((a, b))
            t45 = [t[k]['turns'][name]['t45'] for k in saved if t[k]['turns'][name].get('t45') is not None]
            yaw = [t[k]['turns'][name]['yaw'] for k in saved]
            v2 = [t[k]['turns'][name]['v2'] for k in saved if t[k]['turns'][name].get('v2') is not None]
            hx = [t[k]['turns'][name]['hx'] for k in saved if t[k]['turns'][name].get('hx') is not None]
            hx1 = [t[k]['turns'][name]['hx1'] for k in saved if t[k]['turns'][name].get('hx1') is not None]
            after = Counter('ride' if not t[k]['fell'] else 'slow' if t[k]['cls'] == 'slow' else 'at speed' for k in saved)
            hcell = f"{med([a for a, b in hs], 1)}; {med([b for a, b in hs], 1)}; {med([a - b for a, b in hs], 1):+.1f} ({len(hs)})" if hs else '–'
            vcell = f"{med([a for a, b in vs])}; {med([b for a, b in vs])}; {med([a - b for a, b in vs]):+.2f} ({len(vs)})" if vs else '–'
            print(f"| {arm} | {label} | {len(today)} | {len(saved)} | {len(still)} | {len(other)} | {hcell} | {vcell} | {len(t45)} of {len(saved)}; {med(t45)} | {med(yaw, 1)} | {med(hx, 1)}; {med(hx1, 1)} | {med(v2)} ({len(v2)}) | {after['ride']} / {after['slow']} / {after['at speed']} |")
    print()
    print('The turns that fall in the turn at speed in the arm and not today:')
    for arm in ARMS[1:]:
        t = tables[arm]
        new = [k for k, x in t.items() if x['fell'] and x['cls'] == 'turn' and k in base and not (base[k]['fell'] and base[k]['cls'] == 'turn')]
        print(f"- {arm}: {len(new)}" + (': ' + ', '.join(f"{k[0]} {k[1][7:]} s{k[2]} w{k[3]} (today {'rode' if not base[k]['fell'] else base[k]['cls'] + ' at %.2f' % base[k]['t']}; arm at {t[k]['t']:.2f})" for k in sorted(new)) if new else ''))

print()
print('## The pass lines')
print()
print('| arm | line 1: sharp-turn falls at speed (29 or fewer of 180) | line 2: falls by 4 s by drive (worst rise), the stand, the straight ride | line 3: the turn | line 4: the speed | all four |')
print('|---|---|---|---|---|---|')
for arm in ARMS[1:]:
    t = tables[arm]
    l1 = line1[arm] <= 29
    rises = [a - b for a, b in zip(by4[arm], by4[ARMS[0]])]
    stand_a = sum(1 for x in t.values() if x['fell'] and x['cls'] == 'stand')
    stand_b = sum(1 for x in base.values() if x['fell'] and x['cls'] == 'stand')
    str_a = sum(1 for k, x in t.items() if x['fell'] and k[1] == 'hisway')
    str_b = sum(1 for k, x in base.items() if x['fell'] and k[1] == 'hisway')
    l2 = max(rises) <= 2 and stand_a <= stand_b and str_a <= str_b
    turn_items = [v for v in verdict[arm] if 'speed' not in v[0]]
    speed_items = [v for v in verdict[arm] if 'speed' in v[0]]
    l3 = all(v[1] for v in turn_items)
    l4 = all(v[1] for v in speed_items)
    fails3 = '; '.join(f'{v[0]}: {v[2]}' for v in turn_items if not v[1]) or 'every item met'
    fails4 = '; '.join(f'{v[0]}: {v[2]}' for v in speed_items if not v[1]) or 'every item met'
    yn = lambda b: 'MET' if b else 'NOT MET'
    print(f"| {arm} | {yn(l1)}: {line1[arm]} (today {line1[ARMS[0]]}) | {yn(l2)}: worst rise {max(rises):+d}; the stand {stand_a} (today {stand_b}); straight {str_a} (today {str_b}) | {yn(l3)}: {fails3} | {yn(l4)}: {fails4} | {'PASS' if l1 and l2 and l3 and l4 else 'no'} |")
print()
print('Every item of lines 3 and 4, by arm:')
for arm in ARMS[1:]:
    print(f'- {arm}: ' + '; '.join(f"{v[0]} {'ok' if v[1] else 'FAIL'} ({v[2]})" for v in verdict[arm]))
