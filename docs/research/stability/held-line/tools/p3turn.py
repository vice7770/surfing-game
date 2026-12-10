"""3.9q phase 3 (REGISTRATION.md amendment K.3): three readings of the rail-cap grid, each C paired with the base.

- **P5** 1a's S-lines (`hisway:sline`, `hisway:sline1`), the first up turn (`upturn.turn_of`, as `p2up.py`): the heading
  change by 1.2 s from the turn's own start, toward the turn (`o.hdg`), paired with the base on the same ride; on the turns
  standing at 1.2 s in both, and on every pair (the last standing step if sooner). Each ride from its own start.
- **The dose**: the schedule's rail (`b.kRail`, absolute) at +0.3 s from the first up turn's start; the share at C.
- **P7b** every ride of a bench: its peak yaw rate (`f.yaw`, absolute, standing, up to 0.25 s before its fall or to its last
  standing step); the rides past 200 deg/s listed, and the paired change of the peak (median).

usage: python3 -I p3turn.py <runs dir> [--seeds 1,2,3,4,5] [--hw-seeds 1,2,3] [--b1-seeds 1,2,3] [--base C12] [--arms C12,C16,C20]
       files <runs dir>/<sl|hw|b1>/<arm>/big_s<seed>.jsonl
"""
import json
import os
import statistics as stt
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import upturn as U  # noqa: E402

a = sys.argv[1:]
root = a[0]
opt = lambda k, d: a[a.index(k) + 1] if k in a else d
seeds = [int(x) for x in opt('--seeds', '1,2,3,4,5').split(',')]
hw_seeds = [int(x) for x in opt('--hw-seeds', '1,2,3').split(',')]
b1_seeds = [int(x) for x in opt('--b1-seeds', '1,2,3').split(',')]
BASE = opt('--base', 'C12')
arms = opt('--arms', 'C12,C16,C20').split(',')
CAP = {'C12': 12, 'C16': 16, 'C20': 20}


def show(d):
    if not d:
        return '- (n 0)'
    return f'{stt.median(d):+.2f} (n {len(d)}, up {sum(x > 1e-9 for x in d)}, down {sum(x < -1e-9 for x in d)})'


# P5 and the dose
turns = {}
for arm in arms:
    for script in ('hisway:sline', 'hisway:sline1'):
        for seed in seeds:
            p = os.path.join(root, 'sl', arm, f'big_s{seed}.jsonl')
            if not os.path.exists(p):
                continue
            B = {}
            for line in open(p):
                if line.startswith('{"kind":"b"') and f'"script":"{script}"' in line and '"kRail"' in line:
                    d = json.loads(line)
                    B[(d['wave'], round(d['tS'] * 60))] = d['kRail']
            for wave, rd in sorted(U.rides_of(p, script).items()):
                t = U.turn_of(rd, -1, 0.2)
                if t is None:
                    continue
                O, F = rd.get('o', {}), rd.get('f', {})
                standing = sorted(k for k in F if F[k]['ph'] == 'standing')
                k0, sg = t['k0'], t['sg']
                k12 = k0 + 72
                last = max(k for k in standing if k <= k12) if any(k <= k12 for k in standing) else None
                h = lambda k: O[k]['hdg'] if k in O else None
                full = None if k12 not in F or F[k12]['ph'] != 'standing' or h(k12) is None or h(k0) is None else sg * U.wrap(h(k12) - h(k0))
                kk = max((k for k in O if k0 <= k <= (last if last is not None else k0)), default=None)
                any_ = None if kk is None or h(k0) is None else sg * U.wrap(h(kk) - h(k0))
                kr = B.get((wave, k0 + 18))
                turns[(arm, script, seed, wave)] = {'full': full, 'any': any_, 'kRail': None if kr is None else abs(kr)}

print(f'P5: the first up turn\'s heading change by 1.2 s from its start, toward the turn, paired with {BASE} (deg); seeds {seeds}')
for arm in arms:
    if arm == BASE:
        continue
    both = [k for k in turns if k[0] == arm and (BASE,) + k[1:] in turns]
    full = [turns[k]['full'] - turns[(BASE,) + k[1:]]['full'] for k in both if turns[k]['full'] is not None and turns[(BASE,) + k[1:]]['full'] is not None]
    anyp = [turns[k]['any'] - turns[(BASE,) + k[1:]]['any'] for k in both if turns[k]['any'] is not None and turns[(BASE,) + k[1:]]['any'] is not None]
    print(f'- {arm}: standing at 1.2 s in both {show(full)}; every pair (the last standing step if sooner) {show(anyp)}')
for arm in arms:
    ks = [k for k in turns if k[0] == arm]
    fulls = [turns[k]['full'] for k in ks if turns[k]['full'] is not None]
    krs = [turns[k]['kRail'] for k in ks if turns[k]['kRail'] is not None]
    c = CAP.get(arm)
    at = sum(1 for x in krs if c is not None and x >= c - 0.01)
    print(f'- {arm}: {len(ks)} first up turns; heading by 1.2 s p50 {U.fmt(U.q(fulls, .5) if fulls else None)} (n {len(fulls)}); the dose, kRail at +0.3 s: p50 {U.fmt(U.q(krs, .5) if krs else None, 2)}, at C {at} of {len(krs)}')

# P7b
print('\nP7b: each ride\'s peak yaw rate (absolute, standing, to 0.25 s before its fall), deg/s')
for bench, ss in (('sl', seeds), ('hw', hw_seeds), ('b1', b1_seeds)):
    peaks = {}
    for arm in arms:
        for s in ss:
            p = os.path.join(root, bench, arm, f'big_s{s}.jsonl')
            if not os.path.exists(p):
                continue
            F, fell = {}, {}
            for line in open(p):
                if line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                    r = json.loads(line)
                    F.setdefault((r['wave'], r['script']), {})[round(r['tS'] * 60)] = r['yaw']
                elif line.startswith('{"kind":"summary"'):
                    r = json.loads(line)
                    fell[(r['wave'], r['script'])] = r.get('fellAfterStand')
            for k, d in F.items():
                fa = fell.get(k)
                lim = fa * 60 - 15 if fa is not None else 1e9
                ys = [abs(y) for n, y in d.items() if n <= lim and y is not None]
                if ys:
                    peaks[(arm, s) + k] = max(ys)
    for arm in arms:
        ks = [k for k in peaks if k[0] == arm]
        if not ks:
            continue
        vals = [peaks[k] for k in ks]
        over = sorted((k for k in ks if peaks[k] > 200), key=lambda k: -peaks[k])
        line = f'- {bench} {arm}: {len(ks)} rides; p50 {stt.median(vals):.0f}, p90 {sorted(vals)[int(0.9 * (len(vals) - 1))]:.0f}, max {max(vals):.0f}; past 200: {len(over)}'
        if over:
            line += ' (' + ', '.join(f's{k[1]} w{k[2]} {k[3]} {peaks[k]:.0f}' for k in over) + ')'
        if arm != BASE:
            d = [peaks[k] - peaks[(BASE,) + k[1:]] for k in ks if (BASE,) + k[1:] in peaks]
            line += f'; paired change {show(d)}'
        print(line)
