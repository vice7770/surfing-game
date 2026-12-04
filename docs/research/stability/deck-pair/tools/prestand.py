"""3.9c C3 (REGISTRATION.md §8): does an arm differ from the base before the stand? From the `s` rows (from the cue) and the
`sx` take-off times.

usage: [GROUP=big] [SEEDS=1] python3 -I prestand.py <base dir> <arm dir>

Per ride (seed, wave, script; not the twin): the first `s` row (by t) where the board's or rider's velocity or the board's
forces differ, its phase and t, and whether it is before the stand (tS null); and the `sx` times (cue, pop, stand, fell)
compared. Prints the rides equal up to the stand, those that differ before it (with how much the stand moved).
"""
import json
import os
import sys

GROUP = os.environ.get('GROUP', 'big')
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1').split(',')]
FIELDS = ('vb', 'vr', 'Fb', 'Fp', 'Ffr', 'hdg')


def load(d):
    s, sx = {}, {}
    for seed in SEEDS:
        p = f'{d}/{GROUP}_s{seed}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"s"'):
                r = json.loads(line)
                s.setdefault((seed, r['wave'], r['script']), {})[round(r['t'] * 60)] = r
            elif line.startswith('{"kind":"sx"'):
                r = json.loads(line)
                sx[(seed, r['wave'], r['script'])] = r
    return s, sx


base_s, base_x = load(sys.argv[1])
arm_s, arm_x = load(sys.argv[2])
same_pre = []
diff_pre = []
for k in sorted(set(base_s) & set(arm_s)):
    a, b = arm_s[k], base_s[k]
    first = None
    for n in sorted(set(a) & set(b)):
        if any(a[n].get(f) != b[n].get(f) for f in FIELDS):
            first = a[n]
            break
    if first is None or first['tS'] is not None:
        same_pre.append((k, first))
    else:
        xa, xb = arm_x.get(k, {}), base_x.get(k, {})
        diff_pre.append((k, first['ph'], first['t'], xb.get('stand'), xa.get('stand')))
print(f'{sys.argv[2]} against {sys.argv[1]} ({GROUP}, seeds {SEEDS}): {len(same_pre)} rides equal up to the stand, {len(diff_pre)} differ before it')
for k, ph, t, sb, sa in diff_pre:
    moved = None if sb is None or sa is None else sa - sb
    print(f'  {k}: first differs at t {t:.3f} ({ph}); stand {sb} -> {sa}' + (f' ({moved:+.3f} s)' if moved is not None else ''))
xs = [k for k in set(base_x) & set(arm_x) if base_x[k].get('stand') != arm_x[k].get('stand')]
print(f'sx: stand times differ on {len(xs)} of {len(set(base_x) & set(arm_x))} rides')
