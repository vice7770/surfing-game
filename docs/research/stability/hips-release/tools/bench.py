"""3.8k: the arms on one bench against braced (REGISTRATION.md §3 and §4: the falls by stance, the turn, the run-on, the
speed, the switch's window, and rule 9's lines 1-3 on the bench).

usage: REL=2.0 python3 -I bench.py <bench dir> [arm ...]     (the bench dir holds braced/ and each arm's folder, labelled)
       GROUP=med for m8 (his way: falls by 5 s and 8 s, lasting 8 s, vS at tS 4, 5, 6)

Frames: the `o` rows (one per standing frame). H(t): the heading change toward the steer from tS 1.0 (the `o` row's `hdg`,
world deg; + a left steer's +, as 3.8j's H_at). vS: the `o` row's speed through the water along the heading. Paired: the arm
less braced on the same ride, both up (an `o` row) at the times read. Falls: the labels (rides.jsonl, the report's own cause
rule); "inside" a fall before REL, "after" at or after it.
"""
import json
import math
import os
import statistics as st
import sys

REL = float(os.environ.get('REL', 2.0))
GROUP = os.environ.get('GROUP', 'big')
STANCES = ('none', 'compress', 'crouch')


def load(d):
    labels = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            labels[r['id']] = r
    o = {}
    for s in (1, 2, 3):
        p = f'{d}/{GROUP}_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if not line.startswith('{"kind":"o"'):
                continue
            r = json.loads(line)
            key = f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}'
            o.setdefault(key, {})[round(r['tS'] * 60)] = (r['hdg'], r['vS'], r.get('hR', 0))
    return labels, o


def side(key):
    return 1 if key.endswith(':left') else -1 if key.endswith(':right') else 0


def H(o, key, t):
    rows = o.get(key, {})
    a, b = rows.get(60), rows.get(round(t * 60))
    if a is None or b is None:
        return None
    return side(key) * ((b[0] - a[0] + 180) % 360 - 180)


def v(o, key, t):
    r = o.get(key, {}).get(round(t * 60))
    return None if r is None else r[1]


def med(xs):
    return st.median(xs) if xs else float('nan')


def fate(lab):
    if not lab or not lab.get('stood'):
        return 'no stand'
    if lab['fell']:
        return f'{lab["cause"]} {lab["fellAt"]:.2f}'
    return 'cut' if lab.get('cut') else 'lasts'


def lasts(lab):
    return bool(lab) and lab.get('stood') and not lab['fell'] and not lab.get('cut')


def paired(base, arm, keys, f):
    d = []
    for k in keys:
        x, y = f(base, k), f(arm, k)
        if x is not None and y is not None:
            d.append(y - x)
    return d


def show(label, d):
    return f'{label} {med(d):+.2f} (n {len(d)}, up {sum(x > 1e-9 for x in d)}, down {sum(x < -1e-9 for x in d)}, mean {st.mean(d) if d else float("nan"):+.2f})'


def big(bench, arms):
    data = {a: load(f'{bench}/{a}') for a in ['braced'] + arms}
    bl, bo = data['braced']
    print(f'== {bench} REL {REL}; arms braced, {", ".join(arms)}; rides ' + ', '.join(f'{a} {len(data[a][0])}' for a in data))
    print('\nFalls by stance on the steer rides (balance inside / after REL; wave; whitewater; lasting), and the straight rides:')
    for a in data:
        lab = data[a][0]
        parts = []
        for s in STANCES:
            ks = [k for k in lab if k.split(':')[3] == s and side(k) and lab[k]['stood']]
            bi = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] < REL)
            ba = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] >= REL)
            wv = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'wave')
            ww = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'whitewater')
            parts.append(f'{s} {bi}/{ba}; {wv}; {ww}; {sum(lasts(lab[k]) for k in ks)} of {len(ks)}')
        ks = [k for k in lab if k.endswith(':straight') and lab[k]['stood']]
        sb = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance')
        print(f'  {a:7s}: ' + ' | '.join(parts) + f' | straight: balance {sb}, lasting {sum(lasts(lab[k]) for k in ks)} of {len(ks)}')
    for a in arms:
        lab, o = data[a]
        print(f'\n-- {a} against braced')
        lost = [k for k in bl if lasts(bl[k]) and not lasts(lab.get(k))]
        won = [k for k in bl if bl[k].get('stood') and not lasts(bl[k]) and lasts(lab.get(k))]
        print(f'  line 3 on the bench (rides lasting with braced that fall): {len(lost)}' + ''.join(f'\n    {k}: {fate(lab.get(k))}' for k in sorted(lost)))
        print(f'  rides braced loses that last: {len(won)}: ' + ', '.join(f'{k} ({fate(bl[k])})' for k in sorted(won)))
        diff = sorted(k for k in bl if fate(bl[k]) != fate(lab.get(k)))
        print(f'  rides whose fate or fall time differs ({len(diff)}):' + ''.join(f'\n    {k}: braced {fate(bl[k])} / {a} {fate(lab.get(k))}' for k in diff))
        for s in STANCES:
            ks = [k for k in bl if k.split(':')[3] == s and side(k)]
            print(f'  {s}:')
            for t in (REL, REL + 0.5, REL + 1.0):
                print('    ' + show(f'H by tS {t:.1f}', paired(bo, o, ks, lambda oo, k, t=t: H(oo, k, t))) + ' deg')
            ro = paired(bo, o, ks, lambda oo, k: None if H(oo, k, REL + 0.5) is None or H(oo, k, REL) is None else H(oo, k, REL + 0.5) - H(oo, k, REL))
            print('    ' + show('the run-on H(REL+0.5)-H(REL)', ro) + ' deg')
            for t in (REL + 0.5, REL + 1.5):
                print('    ' + show(f'vS at tS {t:.1f}', paired(bo, o, ks, lambda oo, k, t=t: v(oo, k, t))) + ' m/s')
            win, out = [], []
            for k in ks:
                rows = o.get(k, {})
                for n, r in rows.items():
                    # The release's first frame is REL + 1/60 (the last frame with the stick held is tS REL).
                    (win if round(REL * 60) + 1 <= n < round(REL * 60) + 19 else out).append(r[2])
            print(f'    the switch on (hR): in the 18 frames from the release {sum(win)} of {len(win)} frames; elsewhere {sum(out)} of {len(out)}')
    if 'hr' in data:
        print('\nRule 9 on this bench (A0 = braced):')
        ks = [k for k in bl if k.split(':')[3] == 'compress' and side(k)]
        for a in arms:
            lab, o = data[a]
            l1 = sum(1 for k in ks if lab.get(k, {}).get('fell') and lab[k]['cause'] == 'balance')
            l2 = paired(bo, o, ks, lambda oo, k: H(oo, k, 2.5))
            lost = [k for k in bl if lasts(bl[k]) and not lasts(lab.get(k))]
            print(f'  {a:7s}: line 1 Compress balance falls {l1} of {len(ks)} (braced {sum(1 for k in ks if bl[k]["fell"] and bl[k]["cause"] == "balance")}); '
                  f'line 2 ' + show('H by tS 2.5', l2) + f'; line 3 on the bench {len(lost)} lost')


def med_bench(bench, arms):
    data = {a: load(f'{bench}/{a}') for a in ['braced'] + arms}
    print(f'== {bench} (Medium, his way held to 8 s); arms braced, {", ".join(arms)}')
    for a in data:
        lab = data[a][0]
        ks = [k for k in lab if k.endswith(':hisway') and lab[k]['stood']]
        b5 = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] <= 5)
        b8 = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance')
        other = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] != 'balance')
        print(f'  {a:7s}: {len(ks)} rides, balance by 5 s {b5}, by 8 s {b8}, other causes {other}, lasting 8 s {sum(lasts(lab[k]) for k in ks)}')
    bl, bo = data['braced']
    for a in arms:
        lab, o = data[a]
        diff = sorted(k for k in bl if fate(bl[k]) != fate(lab.get(k)))
        print(f'  {a} against braced: rides whose fate differs {len(diff)}' + ''.join(f'\n    {k}: braced {fate(bl[k])} / {a} {fate(lab.get(k))}' for k in diff))
        ks = [k for k in bl if k.endswith(':hisway')]
        for t in (4.0, 5.0, 6.0):
            print('    ' + show(f'vS at tS {t}', paired(bo, o, ks, lambda oo, k, t=t: v(oo, k, t))) + ' m/s')
        print(f'    the switch on (hR) on any frame: {sum(r[2] for k in o for r in o[k].values())}')


if __name__ == '__main__':
    bench, arms = sys.argv[1], sys.argv[2:] or ['hr', 'hrdry', 'dry']
    (med_bench if GROUP == 'med' else big)(bench, arms)
