"""3.9v's check of the coordinator's first sort, from the raw rows, with 3.9v's own reader (load.py), not the coordinator's.

python3 -I sort.py <scratch>/39u/runs/p1  [list]

For every ride that stood: the fall's time from the stand, the fall test, the speed through the water 0.25 s before the
fall, whether the stick was on at the fall or was released within 1 s before it, the rail at the last standing step, the
nearest limit over the last 0.25 s (mode), and the classes of the coordinator's brief. Then what the brief did not
ask: for the turn falls at speed, where the fall sits against the turn's apex (the deepest rail toward the stick, from the
stick to 0.5 s after its release), the side the capture point left the feet on (inside or outside of the turn), and
whether the knees' reserve was at zero at any step of the last 0.5 s.
"""
import os, sys
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from common import med, q, standing, normal_of, knee_cap, BW

R = sys.argv[1]
LIST = len(sys.argv) > 2 and sys.argv[2] == 'list'
SCRIPTS = {'T1': ['hisway', 'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR', 'hisway:sline', 'hisway:climb'],
           'T2': ['hisway:left', 'hisway:right']}


def fall_row(key, rd):
    v, seed, wave, sc = key
    sm = rd['sum']
    if not sm or sm.get('stand') is None:
        return None
    fa = sm.get('fellAfterStand')
    st = standing(rd)
    if not st:
        return None
    row = {'v': v, 'seed': seed, 'wave': wave, 'sc': sc, 'fell': fa is not None, 'v_stand': st[0]['vW'], 'n': len(st)}
    if fa is None:
        return row
    last = st[-1]
    nl = last['n']
    before = [s for s in st if s['tS'] <= fa - 0.25 + 1e-9]
    v0 = before[-1]['vW'] if before else None
    on = [s for s in st if (s.get('st') or 0) != 0]
    turn = 'stick' if (last.get('st') or 0) != 0 else 'after' if on and nl - on[-1]['n'] <= 60 else 'none'
    lims = Counter(s['lim'] for s in st if s['n'] >= nl - 15)
    ft = next((s.get('ft') for s in rd['steps'] if s['n'] >= nl and s.get('ft')), None)
    row.update({'t': fa, 'cause': sm.get('cause'), 'ft': ft, 'v0': v0, 'turn': turn, 'rail': abs(last['rail']), 'lim': lims.most_common(1)[0][0],
                'last': last, 'st': st, 'on': on})
    if on:
        sign = 1 if on[0]['st'] > 0 else -1
        rel = on[-1]['tS'] + 1 / 60
        row['since_rel'] = fa - rel
        win = [s for s in st if on[0]['tS'] <= s['tS'] <= rel + 0.5]
        apex = max(win, key=lambda s: sign * s['rail'])
        row['apex_t'] = apex['tS']
        row['apex_rail'] = sign * apex['rail']
        row['fall_minus_apex'] = fa - apex['tS']
        # the deepest rail of the whole turn, from the stick to the fall (no window)
        deep = max((s for s in st if s['tS'] >= on[0]['tS']), key=lambda s: sign * s['rail'])
        row['fall_minus_deep'] = fa - deep['tS']
        row['deep_rail'] = sign * deep['rail']
        l6 = [s for s in st if s['n'] >= nl - 6]
        row['rail_rate'] = (sign * l6[-1]['rail'] - sign * l6[0]['rail']) / ((l6[-1]['n'] - l6[0]['n']) / 60) if len(l6) > 1 else 0
        row['ask'] = sign * last['ask']
        row['side'] = 'inside' if (last['cT'] == 'left') == (sign > 0) and last['cT'] in ('left', 'right') else 'outside' if last['cT'] in ('left', 'right') else last['cT']
        row['sign'] = sign
        row['kn0'] = any(s['kn'] <= 0.005 for s in st if s['n'] >= nl - 30)
        row['knmin'] = min(s['kn'] for s in st if s['n'] >= nl - 30)
        row['mgmin_t'] = next((s['tS'] for s in st if s['n'] >= nl - 60 and s['mg'] < 0.3), None)
        row['bank'] = sign * last['bank']
    return row


def cls(x):
    if x['t'] < 2:
        return 'early'
    if x['turn'] in ('stick', 'after'):
        return 'turn'
    if x['v0'] is not None and x['v0'] < 4:
        return 'slow'
    if x['v0'] is not None and x['v0'] < 6:
        return 'mid'
    return 'fast'


rows = []
for variant, scripts in SCRIPTS.items():
    rides = load(R, variant)
    for key, rd in rides.items():
        if key[3] in scripts:
            x = fall_row(key, rd)
            if x:
                rows.append(x)

groups = defaultdict(list)
for x in rows:
    groups[(x['v'], x['sc'])].append(x)
print('| drive | stood | fell | early (<2 s) | turn | slow (v0<4) | mid (4-6) | fast (>=6) | riding at 8 s |')
print('|---|---|---|---|---|---|---|---|---|')
for key in sorted(groups):
    xs = groups[key]
    fl = [x for x in xs if x['fell']]
    c = Counter(cls(x) for x in fl)
    print(f"| {key[0]} {key[1]} | {len(xs)} | {len(fl)} | {c['early']} | {c['turn']} | {c['slow']} | {c['mid']} | {c['fast']} | {len(xs) - len(fl)} |")

allf = [x for x in rows if x['fell']]
print()
print('Turn-class falls by drive: at speed (v0 >= 6); stick on / released; fall test; nearest limit (mode of the last 0.25 s)')
for key in sorted(groups):
    xs = [x for x in groups[key] if x['fell'] and cls(x) == 'turn']
    if not xs:
        continue
    sp = [x for x in xs if x['v0'] is not None and x['v0'] >= 6]
    print(f"  {key[0]} {key[1]}: turn falls {len(xs)}, at speed {len(sp)} (stick on {sum(x['turn'] == 'stick' for x in sp)}, released {sum(x['turn'] == 'after' for x in sp)});"
          f" v0 p50 {med([x['v0'] for x in sp])}; rail p50 {med([x['rail'] for x in sp])} (q10-q90 {q([x['rail'] for x in sp], .1)}-{q([x['rail'] for x in sp], .9)});"
          f" ft {dict(Counter(x['ft'] for x in xs))}; lim at speed {dict(Counter(x['lim'] for x in sp))}")

print()
print('The sharp turn at speed (T1 and T2, left and right; v0 >= 6; turn class): where the fall sits')
sharp = [x for x in allf if cls(x) == 'turn' and x['v0'] is not None and x['v0'] >= 6 and x['sc'] in ('hisway:left', 'hisway:right')]
for v in ('T1', 'T2'):
    xs = [x for x in sharp if x['v'] == v]
    print(f"  {v}: {len(xs)} falls at speed; lim {dict(Counter(x['lim'] for x in xs))}; side {dict(Counter(x['side'] for x in xs))};"
          f" knees at zero in the last 0.5 s: {sum(x['kn0'] for x in xs)}; rail at the fall p50 {med([x['rail'] for x in xs])} (min {min(x['rail'] for x in xs):.1f}, max {max(x['rail'] for x in xs):.1f});"
          f" body bank at the fall p50 {med([x['bank'] for x in xs])}; fall less apex p50 {med([x['fall_minus_apex'] for x in xs])} s")

print()
print('T1 turn-class falls (all 12): seconds after the stick centres; v0; rail at the fall; apex time and rail; fall less apex; side; lim; knees min of the last 0.5 s')
t1 = sorted([x for x in allf if cls(x) == 'turn' and x['v'] == 'T1' and x['sc'] in ('hisway:left', 'hisway:right')], key=lambda x: x['since_rel'])
for x in t1:
    print(f"  s{x['seed']} w{x['wave']} {x['sc'][7:]:5s}: +{x['since_rel']:.2f} s; v0 {x['v0']:.1f}; rail {x['rail']:.0f}; bank {x['bank']:.0f}; apex at tS {x['apex_t']:.2f} ({x['apex_rail']:.0f} deg); fall less apex {x['fall_minus_apex']:+.2f} s;"
          f" {x['side']}; lim {x['lim']}; ft {x['ft']}; kn min {x['knmin']:.2f}")
print(f"  seconds after the stick centres: p50 {med([x['since_rel'] for x in t1])}; within 0.45 s: {sum(x['since_rel'] <= 0.45 for x in t1)}; after the apex window (> 0.5 s): {sum(x['since_rel'] > 0.5 for x in t1)}")
print(f"  at speed (v0 >= 6): {sum(x['v0'] >= 6 for x in t1)}; of those, the fall within 0.1 s of the deepest rail (apex window): {sum(x['v0'] >= 6 and abs(x['fall_minus_apex']) <= 0.1 for x in t1)}")
sp = [x for x in t1 if x['v0'] >= 6]
print(f"  the 11 at speed, against the deepest rail of the whole turn (the stick to the fall, no window): the fall comes {', '.join('%.2f' % x['fall_minus_deep'] for x in sp)} s after it;"
      f" within 0.1 s on {sum(x['fall_minus_deep'] <= 0.1 + 1e-9 for x in sp)}")
print(f"  at the fall: the body's lean {med([x['bank'] for x in sp], 1)} deg (min {min(x['bank'] for x in sp):.0f}, max {max(x['bank'] for x in sp):.0f}); the lean asked {med([x['ask'] for x in sp], 1)} (min {min(x['ask'] for x in sp):.0f}, max {max(x['ask'] for x in sp):.0f});"
      f" the rail over the last 0.1 s: rising (more than 5 deg/s) on {sum(x['rail_rate'] > 5 for x in sp)}, coming back up (under -5) on {sum(x['rail_rate'] < -5 for x in sp)}")

if LIST:
    print()
    for x in sorted(sharp, key=lambda x: (x['v'], x['seed'], x['wave'], x['sc'])):
        print(f"  {x['v']} s{x['seed']} w{x['wave']} {x['sc'][7:]:5s} t {x['t']:.2f} {x['turn']:5s} v0 {x['v0']:.1f} rail {x['rail']:.0f} bank {x['bank']:.0f} side {x['side']} lim {x['lim']} kn0 {x['kn0']} ft {x['ft']}")
    print()
    print('rides that stood and did not fall in the turn class, T1/T2 left and right: standing at the release + 1 s')
    for x in sorted(rows, key=lambda x: (x['v'], x['seed'], x['wave'], x['sc'])):
        if x['sc'] in ('hisway:left', 'hisway:right') and not (x['fell'] and cls(x) in ('turn', 'early')):
            print(f"  {x['v']} s{x['seed']} w{x['wave']} {x['sc'][7:]:5s} fell {x.get('t')} {cls(x) if x['fell'] else 'rode'}")


# ---------------------------------------------------------------------------------------------------------------
# What the sort does not show: which falls these are.
# ---------------------------------------------------------------------------------------------------------------
import math


def unwrap(prev, cur):
    d = cur - prev
    while d > 180:
        d -= 360
    while d < -180:
        d += 360
    return prev + d


def at(st, t, sign):
    """The turn's state at tS t: speed, lean, rail, the lean's rate, and the lean the board's own turn holds, atan(V x course rate / g)."""
    i = min(range(len(st)), key=lambda i: abs(st[i]['tS'] - t))
    if abs(st[i]['tS'] - t) > 0.02:
        return None
    crs = []
    for s in st:
        crs.append(s['crs'] if not crs else unwrap(crs[-1], s['crs']))
    a, b = max(0, i - 3), min(len(st) - 1, i + 3)
    if b <= a:
        return None
    rate = sign * (crs[b] - crs[a]) / ((st[b]['n'] - st[a]['n']) / 60)
    s = st[i]
    holds = math.degrees(math.atan2(s['vG'] * math.radians(rate), 9.81))
    return {'v': s['vW'], 'bank': sign * s['bank'], 'rail': sign * s['rail'], 'rate': sign * s['bankRate'], 'holds': holds, 'cop': sign * s['copX'],
            'hull': sign * s['rPress'], 'n': normal_of(s) / BW}


print()
print('## Which falls these are')
print()
print('The sharp turns standing 1 s after the stick (tS 2.0; T1 and T2 are one ride until then), by the speed through the water at that moment:')
print('falls in the turn at speed / turns.')
print()
print('| speed at tS 2.0, m/s | 1 s stick (T1) | 2 s stick (T2) |')
print('|---|---|---|')
state = {}
for x in rows:
    if x['sc'] not in ('hisway:left', 'hisway:right') or (x['fell'] and x['t'] < 2):
        continue
    st = x.get('st') or None
    if st is None:
        # a ride that did not fall keeps no steps in its row: read it again
        continue
    state[(x['v'], x['seed'], x['wave'], x['sc'])] = x
# rides that never fell are not in `rows` with their steps; load them here
for variant in ('T1', 'T2'):
    rides = load(R, variant)
    for key, rd in rides.items():
        if key[3] not in ('hisway:left', 'hisway:right') or not rd['sum'] or rd['sum'].get('stand') is None:
            continue
        fa = rd['sum'].get('fellAfterStand')
        if fa is not None and fa < 2:
            continue
        st = standing(rd)
        on = [s for s in st if (s.get('st') or 0) != 0]
        if not on:
            continue
        sign = 1 if on[0]['st'] > 0 else -1
        x = state.get(key) or {'fell': False}
        infall = bool(x['fell']) and cls(x) == 'turn' and x['v0'] is not None and x['v0'] >= 6
        state[key] = {'infall': infall, 'a20': at(st, 2.0, sign), 'a18': at(st, 1.8, sign), 'fa': fa}
BINS = ((0, 9), (9, 10), (10, 11), (11, 11.5), (11.5, 99))
for lo, hi in BINS:
    cells = []
    for v in ('T1', 'T2'):
        g = [x for k, x in state.items() if k[0] == v and x['a20'] and lo <= x['a20']['v'] < hi]
        cells.append(f"{sum(x['infall'] for x in g)} of {len(g)}")
    print(f"| {'under 9' if lo == 0 else '11.5 and more' if hi == 99 else f'{lo}–{hi}'} | {cells[0]} | {cells[1]} |")
print()
print('The same turns at tS 1.8 and 2.0, those that then fall in the 2 s turn at speed against those that hold (p50):')
print()
print('| moment | group | turns | speed, m/s | body lean, deg | rail, deg | lean less rail | lean rate, deg/s | the lean the board\'s turn holds, deg | lean less that | feet\'s pressure toward the inside rail, m (edge 0.13) | hull\'s righting moment, N m | push, body weights |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for tk, tl in (('a18', 'tS 1.8'), ('a20', 'tS 2.0')):
    for lab, sel in (('fall', True), ('hold', False)):
        g = [x[tk] for k, x in state.items() if k[0] == 'T2' and x[tk] and x['infall'] == sel]
        print(f"| {tl} | {lab} | {len(g)} | {med([a['v'] for a in g])} | {med([a['bank'] for a in g], 1)} | {med([a['rail'] for a in g], 1)} | {med([a['bank'] - a['rail'] for a in g], 1)} | {med([a['rate'] for a in g], 0)} |"
              f" {med([a['holds'] for a in g], 1)} | {med([a['bank'] - a['holds'] for a in g], 1)} | {med([a['cop'] for a in g], 3)} | {med([a['hull'] for a in g], 0)} | {med([a['n'] for a in g])} |")

print()
print('The reversals\' 12 falls in the turn at speed: which turn they belong to')
rv = sorted([x for x in allf if cls(x) == 'turn' and x['v0'] is not None and x['v0'] >= 6 and x['sc'] in ('hisway:rev', 'hisway:revR')], key=lambda x: x['t'])
first = [x for x in rv if x['side'] == 'inside']
second = [x for x in rv if x['side'] != 'inside']
times = lambda xs: ', '.join('%.2f' % x['t'] for x in xs)
print(f"  inside of the first turn (the 1 s turn's own fall): {len(first)}, at tS {times(first)}")
print(f"  inside of the second turn: {len(second)}, at tS {times(second)}; knees at zero in the last 0.5 s on {sum(x['kn0'] for x in second)}; knees under 0.05 on {sum(x['knmin'] < 0.05 for x in second)}")
print()
print('All 44: the knees\' reserve at zero at any step of the last 0.5 s (the step\'s last substep):', sum(x['kn0'] for x in allf if cls(x) == 'turn' and x['v0'] is not None and x['v0'] >= 6 and x['sc'] != 'hisway:sline' and x['sc'] != 'hisway:climb'))

print()
print('## What tells a turn that falls from a turn that holds, and how early')
print()
print('Every sharp turn standing at tS 2.0, from the stick to 1 s after its release (to 0.05 s before the fall on a turn that falls at speed).')
print('The line is the one value that best splits the two groups\' peaks; "ahead" is how long before the fall a falling turn first passes it.')
print()
print('| stick | read-out, toward the inside of the turn | peak in the falls (p50; q10) | peak in the holds (p50; q90) | the line | falls past it | holds past it | ahead of the fall, s (p50; q10) |')
print('|---|---|---|---|---|---|---|---|')
READS = (('the body\'s lean less the board\'s rail, deg', lambda s, g: g * (s['bank'] - s['rail']), 1),
         ('the centre of mass inside the line the feet push along, m (the feet\'s edge is 0.13)', lambda s, g: g * s['cPA'], 3),
         ('the feet\'s pressure toward the inside rail, m (edge 0.13)', lambda s, g: g * s['copX'], 3),
         ('the lean\'s rate, deg/s', lambda s, g: g * s['bankRate'], 0),
         ('the body\'s lean, deg', lambda s, g: g * s['bank'], 1),
         ('1 less the knees\' reserve', lambda s, g: 1 - s['kn'], 2))
for variant, dur in (('T1', 1.0), ('T2', 2.0)):
    rides = load(R, variant)
    turns = []
    for key, rd in rides.items():
        x = state.get(key)
        if not x:
            continue
        st = standing(rd)
        on = [s for s in st if (s.get('st') or 0) != 0]
        sign = 1 if on[0]['st'] > 0 else -1
        end = x['fa'] - 0.05 if x['infall'] else on[0]['tS'] + dur + 1.0
        turns.append((x['infall'], x['fa'], sign, [s for s in st if on[0]['tS'] <= s['tS'] <= end]))
    for name, fn, nd in READS:
        fmax = [max(fn(s, g) for s in win) for infall, fa, g, win in turns if infall]
        hmax = [max(fn(s, g) for s in win) for infall, fa, g, win in turns if not infall]
        best = None
        for thr in sorted(set(fmax + hmax)):
            score = sum(v >= thr for v in fmax) - sum(v >= thr for v in hmax)
            if best is None or score > best[0]:
                best = (score, thr)
        thr = best[1]
        leads = []
        for infall, fa, g, win in turns:
            if infall:
                first = next((s['tS'] for s in win if fn(s, g) >= thr), None)
                if first is not None:
                    leads.append(fa - first)
        print(f"| {'1 s' if variant == 'T1' else '2 s'} | {name} | {med(fmax, nd)}; {q(fmax, .1, nd)} | {med(hmax, nd)}; {q(hmax, .9, nd)} | {round(thr, nd)} | {sum(v >= thr for v in fmax)} of {len(fmax)} | {sum(v >= thr for v in hmax)} of {len(hmax)} | {med(leads)}; {q(leads, .1)} |")
