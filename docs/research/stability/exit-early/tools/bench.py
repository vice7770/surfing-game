"""3.9b: "the switch acted" = the ride's o rows differ from the base's (the stance acts from the stand). 3.8z: "the switch acted" also counts the carve's read-out (`o.ct`, a share above 0). 3.8v (3.8u's, with the steer's peak added before any 3.8v row): the arms on one single-turn bench against their base (REGISTRATION.md §4-5). 3.8q's `dip_bench.py`, re-cut for
this round: each arm paired with its own base (U1, U2, U3 with A0; U2d with A0d), per stance, both goals.

usage: REL=2.0 [SEEDS=1,2,3] [GROUP=big] python3 -I bench.py <bench dir> <base> <arm> [<arm> ...]
  (the bench dir holds each variant's folder, labelled: rides.jsonl by the report's own cause rule)

Frames: the `o` rows (one per standing frame, keyed by round(tS * 60)) and the standing `f` rows. The steer's side: +1 for
`:left`, -1 for `:right` (the lean asked is + on a left steer). Toward the steer: side x the quantity.
- Falls: balance falls inside the steer (fellAt < REL) / after (>= REL), wave, whitewater; lasting = stood, no fall, not cut.
- H(t): the heading change toward the steer from tS 1.0 (`o.hdg`); paired arm - base on the same ride, both present.
- The run-on: H(REL + 0.5) - H(REL).
- Bank and rail toward the steer (`o.bank`, `o.rail`) at tS 1.25, 1.5, 2.0 (+0.25, +0.5, +1.0 s after the onset), paired.
- 3.8v, the steer's peak: the greatest body bank toward the steer over 1.0 <= tS <= REL and the rail on that frame, and the
  greatest rail over the same frames, paired.
- The wrong way: the least yaw rate toward the steer (`f.yaw`, deg/s) and the least H over 1.0 <= tS <= 1.3, paired.
- The legs' depth (`o.yd`, m below the riding stance) at tS 1.25, 1.5, 2.0, paired; the ask (`o.ask`, toward the steer) at
  tS 1.1, 1.25, 1.5; the time the doubled pace binds: frames in 1.0 < tS <= REL whose ask moves more than 1.4 rad/s (+ 1 %).
- Rule 9 (line 1 the Compress balance falls of the 36 turns, at most 9; line 2 the paired Compress H by tS 2.5, median >= 0;
  line 3 the bench's rides lasting with the base that fall; line 4 here on the bench's stance groups only).
"""
import json
import math
import os
import statistics as st
import sys

REL = float(os.environ.get('REL', 2.0))
GROUP = os.environ.get('GROUP', 'big')
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
STANCES = ('none', 'compress', 'crouch') if GROUP == 'big' else ('hisway',)
PACE = 1.4 * 180 / math.pi / 60 * 1.01   # deg per frame at today's pace, +1 %


def side(key):
    return 1 if key.endswith(':left') else -1 if key.endswith(':right') else 0


def stance_of(key):
    return key.split(':')[3]


def load(d):
    labels = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            if r['seed'] in SEEDS:
                labels[r['id']] = r
    o, f = {}, {}
    for s in SEEDS:
        p = f'{d}/{GROUP}_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                o.setdefault(f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                r = json.loads(line)
                f.setdefault(f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
    return labels, o, f


def at(o, key, t, field):
    r = o.get(key, {}).get(round(t * 60))
    return None if r is None or r.get(field) is None else r[field]


def H(o, key, t):
    a, b = at(o, key, 1.0, 'hdg'), at(o, key, t, 'hdg')
    if a is None or b is None:
        return None
    return side(key) * ((b - a + 180) % 360 - 180)


def toward(o, key, t, field):
    x = at(o, key, t, field)
    return None if x is None else side(key) * x


def wrong(o, f, key):
    """The least yaw rate toward the steer (f.yaw) and the least H over 1.0 <= tS <= 1.3."""
    fr = f.get(key, {})
    ys = [side(key) * fr[n]['yaw'] for n in range(60, 79) if n in fr and fr[n].get('yaw') is not None]
    hs = [H(o, key, n / 60) for n in range(60, 79)]
    hs = [h for h in hs if h is not None]
    return (min(ys) if ys else None), (min(hs) if hs else None)


def peak(o, key):
    """3.8v: (the greatest bank toward the steer over 1.0 <= tS <= REL, the rail on that frame, the greatest rail)."""
    rows = o.get(key, {})
    fr = [rows[n] for n in range(60, round(REL * 60) + 1) if n in rows and rows[n].get('bank') is not None]
    if not fr:
        return None, None, None
    b = max(fr, key=lambda r: side(key) * r['bank'])
    rails = [side(key) * r['rail'] for r in fr if r.get('rail') is not None]
    return side(key) * b['bank'], (None if b.get('rail') is None else side(key) * b['rail']), (max(rails) if rails else None)


def bind(o, key):
    """Frames in 1.0 < tS <= REL whose ask moves more than today's pace allows (s)."""
    rows = o.get(key, {})
    n = 0
    for k in range(61, round(REL * 60) + 1):
        if k in rows and k - 1 in rows and abs(rows[k]['ask'] - rows[k - 1]['ask']) > PACE:
            n += 1
    return n / 60


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def fate(lab):
    if not lab or not lab.get('stood'):
        return 'no stand'
    if lab['fell']:
        return f'{lab["cause"]} {lab["fellAt"]:.2f}'
    return 'cut' if lab.get('cut') else 'lasts'


def lasts(lab):
    return bool(lab) and lab.get('stood') and not lab['fell'] and not lab.get('cut')


def paired(base, arm, keys, fn):
    d = []
    for k in keys:
        x, y = fn(base, k), fn(arm, k)
        if x is not None and y is not None:
            d.append(y - x)
    return d


def show(label, d, unit=''):
    if not d:
        return f'{label} - (n 0)'
    return f'{label} {med(d):+.2f}{unit} (n {len(d)}, up {sum(x > 1e-9 for x in d)}, down {sum(x < -1e-9 for x in d)}, mean {st.mean(d):+.2f})'


def counts(lab, s):
    ks = [k for k in lab if stance_of(k) == s and side(k) and lab[k]['stood']]
    bi = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] < REL)
    ba = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] >= REL)
    wv = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'wave')
    ww = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'whitewater')
    return bi, ba, wv, ww, sum(lasts(lab[k]) for k in ks), len(ks)


def main(bench, base, arms):
    data = {a: load(f'{bench}/{a}') for a in [base] + arms}
    bl, bo, bf = data[base]
    print(f'== {bench} ({GROUP}, seeds {SEEDS}) REL {REL}; base {base}; arms {", ".join(arms)}; labelled rides ' + ', '.join(f'{a} {len(data[a][0])}' for a in data))
    print('\nFalls by stance on the steer rides (balance inside / after REL; wave; whitewater; lasting of stood), and the straight rides:')
    for a in data:
        lab = data[a][0]
        parts = []
        for s in STANCES:
            bi, ba, wv, ww, la, n = counts(lab, s)
            parts.append(f'{s} {bi}/{ba} (= {bi + ba}); {wv}; {ww}; {la} of {n}')
        ks = [k for k in lab if (k.endswith(':straight') or k.endswith(':hisway')) and lab[k]['stood']]
        sb = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance')
        print(f'  {a:6s}: ' + ' | '.join(parts) + f' | straight: balance {sb}, lasting {sum(lasts(lab[k]) for k in ks)} of {len(ks)}')
    for a in arms:
        lab, o, f = data[a]
        print(f'\n-- {a} against {base}')
        lost = [k for k in bl if lasts(bl[k]) and not lasts(lab.get(k))]
        won = [k for k in bl if bl[k].get('stood') and not lasts(bl[k]) and lasts(lab.get(k))]
        print(f'  lasting rides lost: {len(lost)}' + ''.join(f'\n    {k}: {fate(lab.get(k))}' for k in sorted(lost)))
        print(f'  lasting rides gained: {len(won)}: ' + ', '.join(f'{k} ({fate(bl[k])})' for k in sorted(won)))
        diff = sorted(k for k in bl if fate(bl[k]) != fate(lab.get(k)))
        print(f'  rides whose fate or fall time differs ({len(diff)}):' + ''.join(f'\n    {k}: {base} {fate(bl[k])} / {a} {fate(lab.get(k))}' for k in diff))
        for s in STANCES:
            ks = [k for k in bl if stance_of(k) == s and side(k)]
            same = sum(1 for k in ks if o.get(k) == bo.get(k))
            fired = len(ks) - same  # 3.9b: the stance acts from the stand on every ride, so "acted" = the o rows differ
            print(f'  {s}: {len(ks)} steer rides; the switch acted on {fired}; o rows equal to the base\'s on {same}')
            if fired == 0:
                continue
            for t in sorted({REL, 2.5, 3.0, REL + 0.5, REL + 1.0}):
                print('    ' + show(f'H by tS {t:.2f}', paired(bo, o, ks, lambda oo, k, t=t: H(oo, k, t))) + ' deg')
            ro = paired(bo, o, ks, lambda oo, k: None if H(oo, k, REL + 0.5) is None or H(oo, k, REL) is None else H(oo, k, REL + 0.5) - H(oo, k, REL))
            print('    ' + show('the run-on H(REL+0.5)-H(REL)', ro) + ' deg')
            for t in (1.25, 1.5, 2.0):
                b = paired(bo, o, ks, lambda oo, k, t=t: toward(oo, k, t, 'bank'))
                r = paired(bo, o, ks, lambda oo, k, t=t: toward(oo, k, t, 'rail'))
                y = paired(bo, o, ks, lambda oo, k, t=t: at(oo, k, t, 'yd'))
                own_b = med([toward(o, k, t, 'bank') for k in ks]); base_b = med([toward(bo, k, t, 'bank') for k in ks])
                own_r = med([toward(o, k, t, 'rail') for k in ks]); base_r = med([toward(bo, k, t, 'rail') for k in ks])
                print(f'    +{t - 1:.2f} s: ' + show('bank', b) + f' deg [{base_b:.1f} -> {own_b:.1f}]; ' + show('rail', r)
                      + f' deg [{base_r:.1f} -> {own_r:.1f}]; ' + show('depth', y) + ' m')
            pk = {k: (peak(o, k), peak(bo, k)) for k in ks}
            for i, name in enumerate(('peak bank', 'rail at the peak bank', 'peak rail')):
                d = [pk[k][0][i] - pk[k][1][i] for k in ks if pk[k][0][i] is not None and pk[k][1][i] is not None]
                print(f'    the steer\'s peak (tS 1.0-REL): ' + show(name, d) + f' deg [{med([pk[k][1][i] for k in ks]):.1f} -> {med([pk[k][0][i] for k in ks]):.1f}]')
            for t in (1.1, 1.25, 1.5):
                print('    ' + show(f'ask at tS {t:.2f}', paired(bo, o, ks, lambda oo, k, t=t: toward(oo, k, t, 'ask'))) + ' deg')
            wy = [(wrong(o, f, k), wrong(bo, bf, k)) for k in ks]
            dy = [x[0][0] - x[1][0] for x in wy if x[0][0] is not None and x[1][0] is not None]
            dh = [x[0][1] - x[1][1] for x in wy if x[0][1] is not None and x[1][1] is not None]
            print('    the wrong way in tS 1.0-1.3: ' + show('least yaw rate', dy) + f' deg/s [base {med([x[1][0] for x in wy]):.2f} -> {med([x[0][0] for x in wy]):.2f}]; '
                  + show('least H', dh) + f' deg [base {med([x[1][1] for x in wy]):.3f} -> {med([x[0][1] for x in wy]):.3f}]')
            print(f'    the doubled pace binds (ask faster than 1.4 rad/s): {med([bind(o, k) for k in ks]):.3f} s median (base {med([bind(bo, k) for k in ks]):.3f})')
    print(f'\nRule 9 on this bench against {base} (line 1: Compress balance falls of the steer rides, at most 9; line 2: paired Compress H by tS 2.5 median >= 0; line 3: lasting rides lost, any stance; line 4: no stance group or the straight rides with more balance falls, the bench only):')
    for a in arms:
        lab, o, f = data[a]
        ks = [k for k in bl if stance_of(k) == ('compress' if GROUP == 'big' else 'hisway') and side(k)]
        l1 = sum(1 for k in ks if lab.get(k, {}).get('fell') and lab[k]['cause'] == 'balance')
        b1 = sum(1 for k in ks if bl.get(k, {}).get('fell') and bl[k]['cause'] == 'balance')
        l2 = paired(bo, o, ks, lambda oo, k: H(oo, k, 2.5))
        lost = [k for k in bl if lasts(bl[k]) and not lasts(lab.get(k))]
        worse = []
        for s in STANCES:
            x, y = counts(bl, s), counts(lab, s)
            if y[0] + y[1] > x[0] + x[1]:
                worse.append(f'{s} {x[0] + x[1]} -> {y[0] + y[1]}')
        sk = [k for k in bl if k.endswith(':straight')]
        sb = lambda L: sum(1 for k in sk if L.get(k, {}).get('fell') and L[k]['cause'] == 'balance')
        if sb(lab) > sb(bl):
            worse.append(f'straight {sb(bl)} -> {sb(lab)}')
        ok = lambda c: 'met' if c else 'MISSED'
        print(f'  {a:6s}: line 1 {l1} of {sum(1 for k in ks if lab.get(k, {}).get("stood"))} (base {b1}) {ok(l1 <= 9)}; line 2 '
              + show('H by tS 2.5', l2) + f' {ok(bool(l2) and med(l2) >= 0)}; line 3 {len(lost)} lost {ok(not lost)}; line 4 (bench) '
              + (', '.join(worse) if worse else 'none worse') + f' {ok(not worse)}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
