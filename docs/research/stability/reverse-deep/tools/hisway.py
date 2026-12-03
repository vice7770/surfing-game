"""3.8s: his way reversed (`hisway:rev`, `hisway:revR`), V2d against A0d (REGISTRATION.md §4, §5; rule 5).

usage: [SEEDS=1,2,3] python3 -I hisway.py <base variant dir> <arm variant dir> <TURN_FOR> <big|med>

Per ride (the report's own labels, `ride.py`; 3.8o's `reverse.per_ride` for t_rev and the headings): stood, lasts, the fall's
cause and time, the board's speed through the water (`o.vS`) at the last standing frame. Paired on the same seed, wave and
script: falls (any cause, balance), lasting rides lost and gained, falls at low speed (vS < 5 m/s at the last standing
frame) the arm has and the base has not, balance falls 0.25 s or more sooner than the base's, the heading at +0.5 and +1.0 s
the new way (rides up in both), the old-way gain.
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

LOW = 5.0
base_dir, arm_dir, tf, group = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
seeds = tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(','))
keep = lambda s: s.startswith('hisway:rev')  # noqa: E731


def read(d):
    rides = {k: r for k, r in R.load(d, group, seeds, keep).items() if r.label and r.label.get('stood')}
    out = {}
    for k, r in rides.items():
        p = R.per_ride(r, tf)
        standing = [f for f in R.ordered(r) if 'res' in f]
        last = standing[-1] if standing else None
        p['vS_end'] = None if last is None else last.get('vS')
        p['t_end'] = None if last is None else last['tS']
        out[k] = p
    return out


b, a = read(base_dir), read(arm_dir)
ks = sorted(set(b) & set(a))


def fell(p):
    return bool(p['label'].get('fell'))


def bal(p):
    return fell(p) and p['label'].get('cause') == 'balance'


def low(p):
    return fell(p) and p['vS_end'] is not None and p['vS_end'] < LOW


def lasts(p):
    return bool(p['label'].get('lasts'))


def desc(p):
    lab = p['label']
    tr = p['t_rev']
    if not fell(p):
        return 'lasts' if lasts(p) else 'cut'
    rel = f"+{lab['fellAt'] - tr:.2f} s from t_rev" if tr is not None else 'no reversal'
    return f"{lab.get('cause')} {lab['fellAt']:.2f} ({rel}), vS {p['vS_end']}"


print(f'== {arm_dir.split("/runs/")[-1]} against {base_dir.split("/runs/")[-1]}, {group}, seeds {seeds}, TURN_FOR {tf}: {len(ks)} rides stood in both '
      f'(base {len(b)}, arm {len(a)})')
for name, f in (('falls (any cause)', fell), ('balance falls', bal), (f'falls at vS < {LOW:g} m/s', low), ('lasting', lasts)):
    print(f'  {name:24s} base {sum(f(b[k]) for k in ks):3d}  arm {sum(f(a[k]) for k in ks):3d}')
lost = [k for k in ks if lasts(b[k]) and fell(a[k])]
gained = [k for k in ks if fell(b[k]) and lasts(a[k])]
new_low = [k for k in ks if low(a[k]) and not (low(b[k]) and b[k]['label']['fellAt'] <= a[k]['label']['fellAt'] + 0.25 - 1e-9)]
sooner = [k for k in ks if bal(a[k]) and ((bal(b[k]) and a[k]['label']['fellAt'] <= b[k]['label']['fellAt'] - 0.25 + 1e-9) or not fell(b[k]))]
print(f'  lasting lost {len(lost)}, gained {len(gained)}')
print(f'  rule 5: low-speed falls the arm has that the base has not (or 0.25 s+ sooner): {len(new_low)}')
print(f'  balance falls 0.25 s or more sooner than the base (or where the base does not fall): {len(sooner)}')
for k in sorted(set(lost) | set(gained) | set(new_low) | set(sooner)):
    tags = ','.join(t for t, s in (('lost', lost), ('gained', gained), ('new-low', new_low), ('sooner', sooner)) if k in s)
    print(f'    {k} [{tags}]: base {desc(b[k])} | arm {desc(a[k])}')
for nm in ('H0.5', 'H1.0', 'H old extra'):
    d = [a[k][nm] - b[k][nm] for k in ks if a[k].get(nm) is not None and b[k].get(nm) is not None]
    if d:
        print(f'  {nm:12s} paired arm - base median {st.median(d):+.2f} (n {len(d)}; up {sum(x > 0 for x in d)}, down {sum(x < 0 for x in d)}); '
              f'base median {st.median([b[k][nm] for k in ks if b[k].get(nm) is not None and a[k].get(nm) is not None]):+.2f}')
    else:
        print(f'  {nm:12s} no pairs')
vs = [b[k]['vS_end'] for k in ks if fell(b[k]) and b[k]['vS_end'] is not None]
va = [a[k]['vS_end'] for k in ks if fell(a[k]) and a[k]['vS_end'] is not None]
if vs or va:
    print(f'  vS at the fall, median: base {st.median(vs) if vs else float("nan"):.2f} (n {len(vs)}), arm {st.median(va) if va else float("nan"):.2f} (n {len(va)})')
print('  every ride (base | arm):')
for k in ks:
    print(f'    {k}: {desc(b[k])} | {desc(a[k])}')
