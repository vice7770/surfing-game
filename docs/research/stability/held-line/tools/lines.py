"""3.9q phase 2: 3.9l's copy (`docs/research/stability/hip-lead/tools/`), unchanged.
3.9j: the bench lines for one bench folder (REGISTRATION.md §4, §7): each arm against its base on the same water.

usage: [SEEDS=1,2,3] [GROUP=big] [TURN_FOR=1] python3 -I lines.py <bench dir> <base> <arm> [<arm> ...]
  (each variant folder labelled: rides.jsonl by the report's own cause rule, `label.sh` or `label_py.py`)

Rows: the f rows (standing frames: vW, vG, crs, yaw, st, res), the o rows (hdg; vS), the summary rows (standSea), keyed by
the report's id `big:s<seed>:w<wave>:<script>` and the frame tick round(tS * 60). REL = 1.0 + TURN_FOR.
- **Matching** (§7): a ride matches the base's when both stood at the same `standSea`; the lines read matched rides only.
  Rides the arm stands at another sea time are listed apart: on a bench every variant is placed at the same moment on the
  same water, so that means the arm moved the stand (a finding, not a regression).
- **Side:** +1 for `:left`, -1 for `:right`, 0 otherwise. **H(t)** the board's heading change from tS 1.0 toward the steer
  (`o.hdg`); **C(t)** the same for the course (`f.crs`).
- **S1 (bench check):** balance falls on the `compress:left|right` rides, all and matched, unfiltered / >= 3.5 / >= 4.0 m/s
  (the f row's vW on the frame nearest fellAt - 0.25 s).
- **S2:** matched rides lasting with the base that fall with the arm (any cause), every script; and lasting rides gained.
- **S4 listing:** the arm's Compress balance falls new or 0.25 s or more sooner than the base's, with vW 0.25 s before.
- **CLAUDE.md's rules** on matched rides: lasted now falls; balance fall 0.25 s or more sooner; lowest reserve (min f.res
  over the standing frames) down by more than 0.10.
- **G1:** per stance, H(2.5) arm - base on matched rides with an o row at tS 2.5 in both; Compress median >= 0; faster:
  Compress median >= +3 with >= 2/3 of its pairs > 0; no stance's median below 0.
- **G2:** H and C at tS 1.5 and 2.0, paired, per stance. Also H(REL + 0.5) and the run-on H(REL + 0.5) - H(REL).
- **V1:** per script group (stance and steer kind), vW and vG at tS 3, 4, 5 paired on matched rides standing in both
  (median, n); passes when every median >= 0. The base's own medians and n are shown too.
- **Peak yaw** toward the steer over tS 1.0 ... REL (reported).
"""
import json
import os
import statistics as stt
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
TURN_FOR = float(os.environ.get('TURN_FOR', 1.0))
REL = 1.0 + TURN_FOR
STANCES = ('none', 'compress', 'crouch', 'snap')


def side(k):
    return 1 if k.endswith(':left') else -1 if k.endswith(':right') else 0


def script(k):
    return k.split(':', 3)[3]


def stance(k):
    s = script(k)
    return 'compress' if s.startswith('hisway') else s.split(':')[0]


def kind(k):
    s = script(k)
    if s.startswith('hisway'):
        return s
    w = s.split(':')[1] if ':' in s else s
    return f"{s.split(':')[0]} {'steer' if w in ('left', 'right') else w}"


def load(d):
    lab = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            if r.get('seed') in SEEDS:
                lab[r['id']] = r
    f, o, sea = {}, {}, {}
    for s in SEEDS:
        p = f'{d}/{GROUP}_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                r = json.loads(line)
                f.setdefault(f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"o"'):
                r = json.loads(line)
                o.setdefault(f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"summary"'):
                r = json.loads(line)
                sea[f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}'] = r.get('standSea')
    return lab, f, o, sea


def val(rows, k, t, field):
    r = rows.get(k, {}).get(round(t * 60))
    return None if r is None else r.get(field)


def wrap(d):
    return (d + 180) % 360 - 180


def H(o, k, t):
    a, b = val(o, k, 1.0, 'hdg'), val(o, k, t, 'hdg')
    return None if a is None or b is None else side(k) * wrap(b - a)


def C(f, k, t):
    a, b = val(f, k, 1.0, 'crs'), val(f, k, t, 'crs')
    return None if a is None or b is None else side(k) * wrap(b - a)


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def fmt(x, n=2):
    return '-' if x is None else f'{x:+.{n}f}'


def lasts(r):
    return bool(r) and r['stood'] and not r['fell'] and not r.get('cut')


def balance(r):
    return bool(r) and r['stood'] and r['fell'] and r['cause'] == 'balance'


def end(r):
    if not r or not r.get('stood'):
        return 'no stand'
    if r['fell']:
        return f"{r['cause']} {r['fellAt']:.2f}"
    return 'cut' if r.get('cut') else 'lasts'


def fall_speed(f, k, r):
    if not balance(r):
        return None
    t = r['fellAt'] - 0.25
    rows = f.get(k, {})
    n = min(rows, key=lambda n: abs(n / 60 - t), default=None)
    return None if n is None or abs(n / 60 - t) > 1 / 60 + 1e-9 else rows[n]['vW']


def lowest(f, k):
    xs = [r['res'] for r in f.get(k, {}).values() if r.get('res') is not None]
    return min(xs) if xs else None


def pairs(keys, fn):
    out = []
    for k in keys:
        x, y = fn(0, k), fn(1, k)
        if x is not None and y is not None:
            out.append(y - x)
    return out


def show(d, unit=''):
    if not d:
        return '- (n 0)'
    return f'{stt.median(d):+.2f}{unit} (n {len(d)}, up {sum(x > 1e-9 for x in d)}, down {sum(x < -1e-9 for x in d)})'


def main(bench, base, arms):
    data = {a: load(f'{bench}/{a}') for a in [base] + arms}
    bl, bf, bo, bs = data[base]
    print(f'== {bench} ({GROUP}, seeds {SEEDS}, REL {REL}); base {base}; arms {", ".join(arms)}')
    for a in arms:
        al, af, ao, as_ = data[a]
        both = sorted(k for k in bl if bl[k]['stood'] and al.get(k, {}).get('stood'))
        m = [k for k in both if bs.get(k) == as_.get(k)]
        moved = [k for k in both if bs.get(k) != as_.get(k)]
        only = sorted(k for k in set(bl) | set(al) if bool(bl.get(k, {}).get('stood')) != bool(al.get(k, {}).get('stood')))
        print(f'\n-- {a} against {base}: matched {len(m)} of {len(both)} rides standing in both; stand moved {len(moved)}; stood in one only {len(only)}')
        for k in moved:
            print(f'   stand moved: {k} standSea {bs.get(k)} -> {as_.get(k)}; {base} {end(bl[k])} / {a} {end(al[k])}')
        for k in only:
            print(f'   stood in one only: {k}: {base} {end(bl.get(k))} / {a} {end(al.get(k))}')
        # S1 (bench check)
        for name, keys in (('all', None), ('matched', m)):
            for nm, L, F in ((base, bl, bf), (a, al, af)):
                ks = [k for k in (keys if keys is not None else L) if k in L and L[k]['stood'] and script(k) in ('compress:left', 'compress:right')]
                fl = [k for k in ks if balance(L[k])]
                sp = [fall_speed(F, k, L[k]) for k in fl]
                print(f'   S1 bench check ({name}) {nm}: {len(ks)} Compress turns, balance falls {len(fl)} / >=3.5 {sum(1 for v in sp if v is not None and v >= 3.5)} / >=4.0 {sum(1 for v in sp if v is not None and v >= 4.0)}')
        # S2, regressions
        lost = [k for k in m if lasts(bl[k]) and not lasts(al[k])]
        won = [k for k in m if not lasts(bl[k]) and lasts(al[k])]
        print(f'   S2: lasting rides lost {len(lost)}' + ''.join(f'\n     {k}: {end(al[k])}' for k in lost) + f'\n   lasting rides gained {len(won)}' + (': ' + ', '.join(f'{k} ({end(bl[k])})' for k in won) if won else ''))
        sooner = [k for k in m if balance(bl[k]) and balance(al[k]) and al[k]['fellAt'] <= bl[k]['fellAt'] - 0.25 + 1e-9]
        res = [k for k in m if lowest(bf, k) is not None and lowest(af, k) is not None and lowest(af, k) < lowest(bf, k) - 0.10 - 1e-9]
        print(f'   CLAUDE.md: balance falls 0.25 s or more sooner {len(sooner)}' + ''.join(f'\n     {k}: {bl[k]["fellAt"]:.2f} -> {al[k]["fellAt"]:.2f}' for k in sooner)
              + f'\n   lowest reserve down by more than 0.10: {len(res)}' + ''.join(f'\n     {k}: {lowest(bf, k):.3f} -> {lowest(af, k):.3f}' for k in res))
        s4 = [k for k in m if stance(k) == 'compress' and balance(al[k]) and (not balance(bl[k]) or al[k]['fellAt'] <= bl[k]['fellAt'] - 0.25 + 1e-9)]
        print('   S4 listing (new or sooner Compress balance falls, vW 0.25 s before): ' + (', '.join(f'{k} {fmt(fall_speed(af, k, al[k]))}' for k in s4) or 'none'))
        # G1, G2
        def H2(i, k, t):
            return H((bo, ao)[i], k, t)

        def C2(i, k, t):
            return C((bf, af)[i], k, t)
        print('   G1 / G2 (paired, toward the steer, deg):')
        g1 = {}
        for s in STANCES:
            ks = [k for k in m if stance(k) == s and side(k) and not script(k).startswith('hisway')]
            if not ks:
                continue
            g1[s] = pairs(ks, lambda i, k: H2(i, k, 2.5))
            print(f'     {s}: H(2.5) {show(g1[s])}; H(1.5) {show(pairs(ks, lambda i, k: H2(i, k, 1.5)))}; H(2.0) {show(pairs(ks, lambda i, k: H2(i, k, 2.0)))}; '
                  f'C(1.5) {show(pairs(ks, lambda i, k: C2(i, k, 1.5)))}; C(2.0) {show(pairs(ks, lambda i, k: C2(i, k, 2.0)))}; H(REL+0.5) {show(pairs(ks, lambda i, k: H2(i, k, REL + 0.5)))}; '
                  f'run-on {show(pairs(ks, lambda i, k: None if H2(i, k, REL + 0.5) is None or H2(i, k, REL) is None else H2(i, k, REL + 0.5) - H2(i, k, REL)))}')
            yb = [max((side(k) * r['yaw'] for n, r in bf.get(k, {}).items() if 60 <= n <= round(REL * 60)), default=None) for k in ks]
            ya = [max((side(k) * r['yaw'] for n, r in af.get(k, {}).items() if 60 <= n <= round(REL * 60)), default=None) for k in ks]
            print(f'       peak yaw toward (reported): {base} {fmt(med(yb), 0)} / {a} {fmt(med(ya), 0)} deg/s; '
                  f'base H(2.5) median {fmt(med([H(bo, k, 2.5) for k in ks]), 1)}, {a} {fmt(med([H(ao, k, 2.5) for k in ks]), 1)}')
        c = g1.get('compress', [])
        if c:
            g1ok = stt.median(c) >= 0
            fast = stt.median(c) >= 3 and sum(x > 1e-9 for x in c) >= 2 * len(c) / 3
            below = [s for s, d in g1.items() if d and stt.median(d) < 0]
            print(f'   G1: Compress median {stt.median(c):+.2f} ({"met" if g1ok else "MISSED"}); faster (>= +3, 2/3 up): {"yes" if fast else "no"}; stances below 0: {", ".join(below) or "none"}')
        # V1
        print('   V1 (paired arm - base on matched rides standing in both; vW / vG, m/s; base medians in brackets):')
        bad = []
        for g in sorted({kind(k) for k in m}):
            ks = [k for k in m if kind(k) == g and not script(k) == 'twin']
            parts = []
            for t in (3, 4, 5):
                dw = pairs(ks, lambda i, k, t=t: val((bf, af)[i], k, t, 'vW'))
                dg = pairs(ks, lambda i, k, t=t: val((bf, af)[i], k, t, 'vG'))
                bw = med([val(bf, k, t, 'vW') for k in ks])
                parts.append(f'tS {t}: {fmt(med(dw))} / {fmt(med(dg))} (n {len(dw)}) [{fmt(bw)}]')
                for d, nm in ((dw, 'vW'), (dg, 'vG')):
                    if d and stt.median(d) < 0:
                        bad.append(f'{g} {nm} tS {t} {stt.median(d):+.2f}')
            print(f'     {g}: ' + '; '.join(parts))
        print(f'   V1: ' + ('MISSED: ' + ', '.join(bad) if bad else 'met (every median >= 0)'))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
