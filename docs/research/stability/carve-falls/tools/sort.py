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

if LIST:
    print()
    for x in sorted(sharp, key=lambda x: (x['v'], x['seed'], x['wave'], x['sc'])):
        print(f"  {x['v']} s{x['seed']} w{x['wave']} {x['sc'][7:]:5s} t {x['t']:.2f} {x['turn']:5s} v0 {x['v0']:.1f} rail {x['rail']:.0f} bank {x['bank']:.0f} side {x['side']} lim {x['lim']} kn0 {x['kn0']} ft {x['ft']}")
    print()
    print('rides that stood and did not fall in the turn class, T1/T2 left and right: standing at the release + 1 s')
    for x in sorted(rows, key=lambda x: (x['v'], x['seed'], x['wave'], x['sc'])):
        if x['sc'] in ('hisway:left', 'hisway:right') and not (x['fell'] and cls(x) in ('turn', 'early')):
            print(f"  {x['v']} s{x['seed']} w{x['wave']} {x['sc'][7:]:5s} fell {x.get('t')} {cls(x) if x['fell'] else 'rode'}")
