"""3.8m: the arms on one bench against A0 (braced) - REGISTRATION.md §4.

usage: python3 -I arms.py <bench dir> [ARMS=A0,A1,A2,A3]      (the bench dir holds A0/, A1/, ... each one run: big|med_s{1,2,3}.jsonl + rides.jsonl)

Rides: (seed, script, wave). Labels: the arm's rides.jsonl (the report's own cause rule, `--reuse`). REL = 1 + the run's
stick length, HOLD its hold (control row). The steer's side: +1 left, -1 right; his way sends no steer (`parseScript`'s
`hisway`), so on m8 only the falls and the speed are read (by 5 s and 8 s; vS at tS 3, 5 and 8).
- Falls: balance falls within the hold, by stance (tall = none); on a 2 s turn also after REL.
- H: the heading change toward the steer from tS 1.0 to H_AT (2.5 for REL 2, 3.0 for REL 3, 2.5 for his way), o row `hdg`,
  wrapped to +-180. The run-on: from REL to REL + 0.5 and REL + 1.0. Paired with A0 where both rides have the frames.
- The lean: o rows `bank` (the body) and `rail` (the board against the water's up), times the side (toward the steer),
  medians over standing frames of the steered rides in the steer (tS 1.0 -> REL) and REL -> REL + 0.5, without the last
  0.25 s before a fall. The lean the turn holds: atan(vS * psi' / g), psi' the heading's rate (toward the steer) over
  +-0.05 s, the same frames. Pooled medians per arm, over the frames of rides stood in both arms.
- Speed: vS at REL + 0.5 and REL + 1.5 (the o row nearest, within 0.05 s), paired.
- Rule 9 line 1 on b1: balance falls on the 36 Compress turns; line 2 the paired H by 2.5 on them; line 3 rides that last in A0
  (not fell, not cut) and fall in the arm (balance; and any cause), every script.
"""
import json
import math
import os
import statistics as st
import sys

G = 9.81
bench = sys.argv[1]
ARMS = os.environ.get('ARMS', 'A0,A1,A2,A3').split(',')


def load(folder):
    rides = {}
    rel = hold = None
    group = None
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.jsonl') or '_s' not in name:
            continue
        group = name.split('_')[0]
        seed = None
        for line in open(os.path.join(folder, name)):
            if not line.startswith('{"kind":"'):
                continue
            d = json.loads(line)
            k = d['kind']
            if k == 'control':
                rel = 1 + d['turnFor']; hold = d['hold']; seed = d['seed']
            elif k == 'o' and 'script' in d:
                rides.setdefault((seed, d['script'], d['wave']), {'o': []})['o'].append(d)
    labels = {}
    lp = os.path.join(folder, 'rides.jsonl')
    if os.path.exists(lp):
        for line in open(lp):
            d = json.loads(line)
            labels[(d['seed'], d['script'], d['wave'])] = d
    return rides, labels, rel, hold, group


def stance(s):
    return s.split(':')[0]


def wrap(x):
    return ((x + 180) % 360) - 180


def at(o, t):
    if not o:
        return None
    best = min(o, key=lambda d: abs(d['tS'] - t))
    return best if abs(best['tS'] - t) < 0.05 else None


def med(xs):
    xs = [x for x in xs if x is not None and not math.isnan(x)]
    return st.median(xs) if xs else float('nan')


data = {a: load(os.path.join(bench, a)) for a in ARMS if os.path.isdir(os.path.join(bench, a))}
ARMS = [a for a in ARMS if a in data]
rides0, labels0, REL, HOLD, GROUP = data['A0']
H_AT = 2.5 if REL <= 2.0 + 1e-9 else 3.0
print(f'== {bench}: REL {REL}, hold {HOLD}, H by {H_AT}; arms ' + ', '.join(f'{a} ({len(data[a][1])} labels, {sum(1 for r in data[a][0].values() if r["o"])} stood with o rows)' for a in ARMS))


def side_of(key, arm_rides=rides0):
    """+1 a left steer, -1 a right steer; 0 straight, the twin and his way (`hisway` sends no steer: `parseScript`)."""
    s = key[1]
    return 1 if s.endswith(':left') else -1 if s.endswith(':right') else 0


def fell(lab):
    return lab is not None and lab.get('fell')


def bal(lab, upto=None):
    return fell(lab) and lab.get('cause') == 'balance' and (upto is None or lab['fellAt'] <= upto)


# --- Falls ---
print('\nFalls (balance, within the hold; the report\'s labels), by stance; stood rides:')
for a in ARMS:
    rides, labels, rel, hold, _ = data[a]
    stood = {k: v for k, v in labels.items() if v.get('stood')}
    by = {}
    for k, v in stood.items():
        stc = stance(k[1])
        by.setdefault(stc, [0, 0, 0, 0, 0])
        by[stc][0] += 1
        if bal(v, hold):
            by[stc][1] += 1
            if v['fellAt'] > rel and side_of(k, data['A0'][0]):
                by[stc][2] += 1
        if fell(v) and v.get('cause') != 'balance':
            by[stc][3] += 1
        if not fell(v) and not v.get('cut'):
            by[stc][4] += 1
    print(f'  {a}: ' + '; '.join(f'{s} {c[1]} of {c[0]} (after REL on turns {c[2]}; other causes {c[3]}; lasted {c[4]})' for s, c in sorted(by.items())))

# --- Rule 9 line 1 and 3 ---
if GROUP == 'big':
    print('\nRule 9 line 1 (balance falls on the Compress turns):')
    for a in ARMS:
        labels = data[a][1]
        ks = [k for k in labels if k[1] in ('compress:left', 'compress:right') and labels[k].get('stood')]
        print(f'  {a}: {sum(1 for k in ks if bal(labels[k], data[a][3]))} of {len(ks)}')
print('\nRule 9 line 3 (lasts in A0, falls in the arm; every script):')
for a in ARMS[1:]:
    labels = data[a][1]
    lasted = [k for k, v in labels0.items() if v.get('stood') and not fell(v) and not v.get('cut')]
    lost_b = sorted(k for k in lasted if k in labels and bal(labels[k]))
    lost_any = sorted(k for k in lasted if k in labels and fell(labels[k]))
    print(f'  {a}: balance {len(lost_b)}, any cause {len(lost_any)} of {len(lasted)}: '
          + ', '.join(f's{k[0]}:w{k[2]}:{k[1]}@{labels[k]["fellAt"]:.2f}({labels[k]["cause"]})' for k in lost_any))
    gained = sorted(k for k, v in labels0.items() if v.get('stood') and bal(v) and k in labels and not fell(labels[k]) and not labels[k].get('cut'))
    print(f'      and the other way (falls in A0, lasts in {a}): {len(gained)}: ' + ', '.join(f's{k[0]}:w{k[2]}:{k[1]}' for k in gained))


# --- Pairs ---
def H(r, side, t0, t1):
    p, q = at(r['o'], t0), at(r['o'], t1)
    return side * wrap(q['hdg'] - p['hdg']) if p and q else None


def pairs(fn):
    out = {}
    for a in ARMS[1:]:
        rides = data[a][0]
        for k in sorted(set(rides) & set(rides0)):
            s = side_of(k)
            x, y = fn(rides[k], k, s), fn(rides0[k], k, s)
            if x is None or y is None:
                continue
            out.setdefault(a, {}).setdefault(stance(k[1]), []).append(x - y)
    return out


def show(title, out):
    print(f'\n{title} (arm - A0; median, pairs, up/down):')
    for a in ARMS[1:]:
        by = out.get(a, {})
        cells = []
        for stc in sorted(by):
            xs = by[stc]
            cells.append(f'{stc} {st.median(xs):+.2f} ({len(xs)}; {sum(1 for x in xs if x > 0)}/{sum(1 for x in xs if x < 0)})')
        allx = [x for xs in by.values() for x in xs]
        if allx:
            cells.append(f'all {st.median(allx):+.2f} ({len(allx)})')
        print(f'  {a}: ' + '; '.join(cells))


turned = lambda k, s: s != 0  # noqa: E731
show(f'H by tS {H_AT}', pairs(lambda r, k, s: H(r, s, 1.0, H_AT) if s else None))
show('the run-on, REL -> REL + 0.5', pairs(lambda r, k, s: H(r, s, REL, REL + 0.5) if s else None))
show('the run-on, REL -> REL + 1.0', pairs(lambda r, k, s: H(r, s, REL, REL + 1.0) if s else None))
show('H from tS 1.0 to REL + 1.0', pairs(lambda r, k, s: H(r, s, 1.0, REL + 1.0) if s else None))
show('vS at REL + 0.5', pairs(lambda r, k, s: (at(r['o'], REL + 0.5) or {}).get('vS') if s else None))
show('vS at REL + 1.5', pairs(lambda r, k, s: (at(r['o'], REL + 1.5) or {}).get('vS') if s else None))
if GROUP == 'big':
    show('vS at tS 3.0, straight rides', pairs(lambda r, k, s: (at(r['o'], 3.0) or {}).get('vS') if (s == 0 and k[1] != 'twin') else None))


# --- The lean ---
def lean_frames(r, k, s, lab, lo, hi):
    o = r['o']
    cut = lab['fellAt'] - 0.25 if fell(lab) else float('inf')
    idx = {round(d['tS'], 4): d for d in o}
    out = []
    for i, d in enumerate(o):
        t = d['tS']
        if not (lo < t <= hi + 1e-9) or t > cut:
            continue
        a, b = at(o, t - 0.05), at(o, t + 0.05)
        rate = s * math.radians(wrap(b['hdg'] - a['hdg'])) / (b['tS'] - a['tS']) if a and b and b['tS'] > a['tS'] else None
        held = math.degrees(math.atan(d['vS'] * rate / G)) if rate is not None and d.get('vS') is not None else None
        out.append((s * d['bank'], s * d['rail'], held))
    return out


print('\nThe lean (deg, toward the steer; pooled frames of rides stood in both arms; medians): body bank | rail | the lean the turn holds atan(vS psi\'/g)')
for phase, lo, hi in (('steer tS 1.0 -> REL', 1.0, REL), ('REL -> REL + 0.5', REL, REL + 0.5)):
    print(f'  {phase}:')
    for a in ARMS:
        rides, labels = data[a][0], data[a][1]
        by = {}
        for k in sorted(set(rides) & set(rides0)):
            s = side_of(k)
            if not s or not rides[k]['o'] or not rides0[k]['o']:
                continue
            for f in lean_frames(rides[k], k, s, labels.get(k), lo, hi):
                by.setdefault(stance(k[1]), []).append(f)
        print(f'    {a}: ' + '; '.join(f'{stc} {med([f[0] for f in fs]):5.1f} | {med([f[1] for f in fs]):5.1f} | {med([f[2] for f in fs]):5.1f} (n {len(fs)})' for stc, fs in sorted(by.items())))

if GROUP == 'med':
    print('\nHis way (m8): balance falls by 5 s and by 8 s, and vS at tS 3, 5 and 8 (paired with A0):')
    for a in ARMS:
        labels = data[a][1]
        ks = [k for k, v in labels.items() if v.get('stood') and k[1] == 'hisway']
        b5 = sum(1 for k in ks if bal(labels[k], 5)); b8 = sum(1 for k in ks if bal(labels[k], 8))
        last = sum(1 for k in ks if not fell(labels[k]) and not labels[k].get('cut'))
        print(f'  {a}: {len(ks)} stood; balance falls by 5 s {b5}, by 8 s {b8}; lasted 8 s {last}')
    for t in (3.0, 5.0, 8.0):
        show(f'vS at tS {t}, his way', pairs(lambda r, k, s, t=t: (at(r['o'], t) or {}).get('vS') if k[1] == 'hisway' else None))
