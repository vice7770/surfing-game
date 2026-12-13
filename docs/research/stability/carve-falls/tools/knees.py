"""3.9v: the knees, from the probe's tap (the `kv` row: every substep of every standing step).

python3 -I knees.py <runs root> <today's arm> [<arm> ...]

Today's arm (A0):
- how often the push the solve asks along the deck's normal passes the knees' cap (a substep "clipped"), by drive, and when;
- in the falls in the turn at speed: whether any substep was clipped in the last 0.25, 0.5 and 1 s, and the largest demand
  over the cap there;
- the largest push in the turn (from the stick to 1 s after its release), in body weights, against the cap at that depth,
  for the turns that fall at speed and the turns that hold.
Every other arm: the rides whose steps equal today's (the body's lean, the rail and the heading at every step), the rides
that differ, and the clipped substeps under the arm's own cap.
"""
import os, sys
from collections import Counter, defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
from common import med, q, standing, knee_strength

ROOT = sys.argv[1]
ARMS = sys.argv[2:]
DRIVES = [('T1', 'hisway'), ('T1', 'hisway:left'), ('T1', 'hisway:right'), ('T1', 'hisway:rev'), ('T1', 'hisway:revR'), ('T2', 'hisway:left'), ('T2', 'hisway:right')]


def rides_of(arm):
    out = {}
    for variant in ('T1', 'T2'):
        if not os.path.isdir(f'{ROOT}/{arm}/{variant}'):
            continue
        for (v, seed, wave, script), rd in load(f'{ROOT}/{arm}', variant).items():
            if (variant, script) in DRIVES and rd['sum'] and rd['sum'].get('stand') is not None:
                out[(variant, script, seed, wave)] = rd
    return out


def fall_class(rd):
    fa = rd['sum'].get('fellAfterStand')
    st = standing(rd)
    if fa is None or not st:
        return None, st
    on = [s for s in st if (s.get('st') or 0) != 0]
    last = st[-1]
    before = [s for s in st if s['tS'] <= fa - 0.25 + 1e-9]
    v0 = before[-1]['vW'] if before else None
    near = (last.get('st') or 0) != 0 or (on and last['n'] - on[-1]['n'] <= 60)
    c = 'stand' if fa < 2 else 'turn' if near and v0 is not None and v0 >= 6 else 'slow' if v0 is not None and v0 < 6 else 'other'
    return c, st


base = rides_of(ARMS[0])
print(f'## The knees today ({ARMS[0]}): {len(base)} rides that stood')
print()
print('| drive | rides | standing steps | steps with a clipped substep | rides with one | of those, clipped only in the first 0.5 s after the stand | clipped substeps of all | largest demand over the cap (p50 of the rides\' maxima; max) |')
print('|---|---|---|---|---|---|---|---|')
for d in DRIVES:
    rs = [rd for k, rd in base.items() if (k[0], k[1]) == d]
    steps = [s for rd in rs for s in standing(rd) if 'kv_n' in s]
    clipped = [s for s in steps if s['kv_ov'] > 0]
    with_one = [rd for rd in rs if any(s.get('kv_ov', 0) > 0 for s in standing(rd))]
    early_only = [rd for rd in with_one if all(s['tS'] < 0.5 for s in standing(rd) if s.get('kv_ov', 0) > 0)]
    maxima = [max((s['kv_dm'] for s in standing(rd) if 'kv_dm' in s), default=None) for rd in rs]
    print(f"| {d[0]} {d[1][7:] or 'straight'} | {len(rs)} | {len(steps)} | {len(clipped)} | {len(with_one)} | {len(early_only)} | {sum(s['kv_ov'] for s in steps)} of {sum(s['kv_n'] for s in steps)} | {med(maxima)}; {max(m for m in maxima if m is not None):.2f} |")

print()
print('### In the falls in the turn at speed (today)')
print()
print('| drives | falls | a clipped substep in the last 0.25 s | in the last 0.5 s | in the last 1 s | largest demand over the cap in the last 0.5 s (p50; max) | largest push in the last 0.5 s, body weights (p50; max) | cap there, body weights (p50) |')
print('|---|---|---|---|---|---|---|---|')
for label, ds in (('1 s turn (T1 left, right)', DRIVES[1:3]), ('2 s turn (T2 left, right)', DRIVES[5:7]), ('reversals (T1 rev, revR)', DRIVES[3:5])):
    fl = []
    for k, rd in base.items():
        if (k[0], k[1]) in ds:
            c, st = fall_class(rd)
            if c == 'turn':
                fl.append(st)
    def any_in(st, w):
        last = st[-1]['n']
        return any(s.get('kv_ov', 0) > 0 for s in st if s['n'] >= last - round(w * 60))
    dm = [max(s['kv_dm'] for s in st if s['n'] >= st[-1]['n'] - 30 and 'kv_dm' in s) for st in fl]
    nm = [max(s['kv_nm'] for s in st if s['n'] >= st[-1]['n'] - 30 and 'kv_nm' in s) for st in fl]
    cp = [min(s['kv_cp'] for s in st if s['n'] >= st[-1]['n'] - 30 and 'kv_cp' in s) for st in fl]
    print(f"| {label} | {len(fl)} | {sum(any_in(st, 0.25) for st in fl)} | {sum(any_in(st, 0.5) for st in fl)} | {sum(any_in(st, 1.0) for st in fl)} | {med(dm)}; {max(dm):.2f} | {med(nm)}; {max(nm):.2f} | {med(cp)} |")

print()
print('### The largest push in the turn, from the stick to 1 s after its release (today)')
print()
print('| drives | group | turns | largest push, body weights (p50; q90; max) | the cap at that step (p50) | push over cap (p50; max) | turns with a clipped substep in the window |')
print('|---|---|---|---|---|---|---|')
for label, ds, dur in (('1 s turn', DRIVES[1:3], 1.0), ('2 s turn', DRIVES[5:7], 2.0), ('reversals', DRIVES[3:5], 2.0)):
    groups = defaultdict(list)
    for k, rd in base.items():
        if (k[0], k[1]) not in ds:
            continue
        c, st = fall_class(rd)
        if c == 'stand':
            continue
        on = [s for s in st if (s.get('st') or 0) != 0]
        if not on:
            continue
        win = [s for s in st if on[0]['tS'] <= s['tS'] <= on[0]['tS'] + dur + 1.0 and 'kv_nm' in s]
        if not win:
            continue
        top = max(win, key=lambda s: s['kv_nm'])
        groups['falls in the turn at speed' if c == 'turn' else 'holds'].append((top['kv_nm'], top['kv_cp'], max(s['kv_dm'] for s in win), any(s['kv_ov'] > 0 for s in win)))
    for g in ('falls in the turn at speed', 'holds'):
        xs = groups[g]
        if not xs:
            continue
        print(f"| {label} | {g} | {len(xs)} | {med([x[0] for x in xs])}; {q([x[0] for x in xs], .9)}; {max(x[0] for x in xs):.2f} | {med([x[1] for x in xs])} | {med([x[2] for x in xs])}; {max(x[2] for x in xs):.2f} | {sum(x[3] for x in xs)} |")

for arm in ARMS[1:]:
    t = rides_of(arm)
    same = differ = 0
    first = []
    moved = Counter()
    for k, rd in t.items():
        if k not in base:
            continue
        a, b = standing(rd), standing(base[k])
        n = min(len(a), len(b))
        i = next((i for i in range(n) if (a[i]['bank'], a[i]['rail'], a[i]['hdg']) != (b[i]['bank'], b[i]['rail'], b[i]['hdg'])), None)
        if i is None and len(a) == len(b):
            same += 1
        else:
            differ += 1
            first.append(a[i]['tS'] if i is not None else a[n - 1]['tS'])
        ca, cb = fall_class(rd)[0], fall_class(base[k])[0]
        if ca != cb:
            moved[f'{cb or "rode"} -> {ca or "rode"}'] += 1
    steps = [s for rd in t.values() for s in standing(rd) if 'kv_n' in s]
    print()
    print(f"## {arm} against {ARMS[0]}: {same} rides equal step for step, {differ} differ (first difference at tS p50 {med(first)}, min {min(first) if first else None});"
          f" substeps over today's cap {sum(s['kv_ov'] for s in steps)}, over the arm's own {sum(s['kv_oa'] for s in steps)} of {sum(s['kv_n'] for s in steps)};"
          f" the cap's factor at most {max((s['kv_fx'] for s in steps), default=None)}")
    print('  outcomes that moved (today -> arm): ' + (', '.join(f'{k}: {v}' for k, v in sorted(moved.items())) or 'none'))
