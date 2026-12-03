"""3.8q (3.8n's, extended: the start, and the rail and the moment at the low): the arms on one bench against braced (REGISTRATION.md §3): the falls by stance, the turn, the run-on, the speed, the
lean, the dip's own timeline, and rule 9's lines 1-3 on the bench. 3.8k's `bench.py`, extended.

usage: REL=2.0 python3 -I dip_bench.py <bench dir> [arm ...]      (the bench dir holds braced/ and each arm's folder, labelled)
       GROUP=med REL=2.0 for m8 (his way steered: falls by 5 s and 8 s, lasting 8 s, the same turn, lean and speed reads)

Frames: the `o` rows (one per standing frame) and the `f` rows' yaw rate. H(t): the heading change toward the steer from tS
1.0 (`o.hdg`, world deg; + toward the steer). vS: `o.vS`. Bank and rail toward the steer: side x `o.bank`, side x `o.rail`
(deg; side +1 for a left steer, whose lean asked `o.ask` is +), medians over the ride's frames inside the steer
(1.0 <= tS < REL) and over REL -> REL + 0.5, frames within 0.25 s of a fall dropped. Paired: the arm less braced on the
same ride, both up. Falls: the labels (rides.jsonl, the report's own cause rule); "inside" a fall before REL, "after" at
or after it.

The dip (an arm's rides whose clock `o.dC` runs): the onset the first frame with dC >= 0; the legs' depth `o.yd` (m, below
the riding stance) and the target `o.dep`; d0 the depth at the onset, the low the target's largest; t90 the time from the
onset to 90 % of the way; 'at low' the time with the legs within 1 cm of the low; 'home' the time from the onset to the
clock's end (-1); the hips' share of the straight leg at the deepest, (0.78 - depth) / 0.88 (an inference: the leg's rest
for the hip); the time of the largest yaw rate toward the steer inside the steer (`f.yaw`), from the onset.
3.8q: 'start' the clock's first frame from the stick's onset (tS 1.0; E1 waits for the rail); at the low, the rail toward the
steer (side x o.rail, deg) and the rider's moment (side x o.pM, N m) at the deepest frame within 2 s of the start, and their
means over the 'at low' frames; braced's at the same frames of the same ride beside them.
"""
import json
import os
import statistics as st
import sys

REL = float(os.environ.get('REL', 2.0))
GROUP = os.environ.get('GROUP', 'big')
STANCES = ('none', 'compress', 'crouch') if GROUP == 'big' else ('hisway',)


def side(key):
    return 1 if key.endswith(':left') else -1 if key.endswith(':right') else 0


def stance_of(key):
    return key.split(':')[3]


def load(d):
    labels = {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            labels[r['id']] = r
    o, f = {}, {}
    for s in (1, 2, 3):
        p = f'{d}/{GROUP}_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"o"'):
                r = json.loads(line)
                key = f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}'
                o.setdefault(key, {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                r = json.loads(line)
                key = f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}'
                f.setdefault(key, {})[round(r['tS'] * 60)] = r
    return labels, o, f


def H(o, key, t):
    rows = o.get(key, {})
    a, b = rows.get(60), rows.get(round(t * 60))
    if a is None or b is None:
        return None
    return side(key) * ((b['hdg'] - a['hdg'] + 180) % 360 - 180)


def v(o, key, t):
    r = o.get(key, {}).get(round(t * 60))
    return None if r is None else r['vS']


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
    return f'{label} {med(d):+.2f}{unit} (n {len(d)}, up {sum(x > 1e-9 for x in d)}, down {sum(x < -1e-9 for x in d)}, mean {st.mean(d) if d else float("nan"):+.2f})'


def lean(o, lab, key, field, lo, hi):
    """The median of side x o[field] over lo <= tS < hi, frames within 0.25 s of a fall dropped."""
    fell = lab.get(key, {}).get('fellAt') if lab.get(key, {}).get('fell') else None
    xs = [side(key) * r[field] for n, r in o.get(key, {}).items() if lo - 1e-9 <= n / 60 < hi - 1e-9 and r.get(field) is not None
          and (fell is None or n / 60 < fell - 0.25)]
    return med(xs) if xs else None


def dip(o, f, key, bo=None):
    rows = o.get(key, {})
    ns = sorted(rows)
    on = next((n for n in ns if (rows[n].get('dC') or -1) >= 0), None)
    if on is None:
        return None
    d0 = rows[on]['yd']
    low = max(rows[n]['dep'] for n in ns if n >= on and (rows[n].get('dC') or -1) >= 0)
    deepest = max(rows[n]['yd'] for n in ns if n >= on and n <= on + 120)
    t90 = next(((n - on) / 60 for n in ns if n >= on and rows[n]['yd'] >= d0 + 0.9 * (low - d0)), None)
    at_low = sum(1 for n in ns if n >= on and (rows[n].get('dC') or -1) >= 0 and rows[n]['yd'] >= low - 0.01) / 60
    home = next(((n - on) / 60 for n in ns if n > on and (rows[n].get('dC') if rows[n].get('dC') is not None else -1) < 0), None)
    fr = f.get(key, {})
    steer = [(n, side(key) * fr[n]['yaw']) for n in sorted(fr) if 60 <= n < round(REL * 60) and fr[n].get('yaw') is not None]
    peak = (max(steer, key=lambda x: x[1])[0] - on) / 60 if steer else None
    # 3.8q: the start, and the rail and the moment at the low (the deepest frame, and the mean over the 'at low' frames).
    win = [n for n in ns if on <= n <= on + 120]
    nd = max(win, key=lambda n: rows[n]['yd'])
    lowf = [n for n in ns if n >= on and (rows[n].get('dC') or -1) >= 0 and rows[n]['yd'] >= low - 0.01]
    sd = side(key)
    def at(rr, n, fld):
        r = rr.get(n)
        return None if r is None or r.get(fld) is None else sd * r[fld]
    def mean(rr, fld):
        xs = [at(rr, n, fld) for n in lowf]
        xs = [x for x in xs if x is not None]
        return st.mean(xs) if xs else None
    br = (bo or {}).get(key, {})
    return dict(d0=d0, low=low, deepest=deepest, t90=t90, at_low=at_low, home=home, hips=(0.78 - deepest) / 0.88, peak=peak,
                start=(on - 60) / 60, rail0=at(rows, on, "rail"), tdeep=nd / 60,
                railD=at(rows, nd, 'rail'), pMD=at(rows, nd, 'pM'), railDb=at(br, nd, 'rail'), pMDb=at(br, nd, 'pM'),
                railL=mean(rows, 'rail'), pML=mean(rows, 'pM'), railLb=mean(br, 'rail'), pMLb=mean(br, 'pM'))


def big(bench, arms):
    data = {a: load(f'{bench}/{a}') for a in ['braced'] + arms}
    bl, bo, bf = data['braced']
    print(f'== {bench} ({GROUP}) REL {REL}; arms braced, {", ".join(arms)}; rides ' + ', '.join(f'{a} {len(data[a][0])}' for a in data))
    print('\nFalls by stance on the steer rides (balance inside / after REL; wave; whitewater; lasting), and the straight rides:')
    for a in data:
        lab = data[a][0]
        parts = []
        for s in STANCES:
            ks = [k for k in lab if stance_of(k) == s and side(k) and lab[k]['stood']]
            bi = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] < REL)
            ba = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] >= REL)
            wv = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'wave')
            ww = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'whitewater')
            parts.append(f'{s} {bi}/{ba}; {wv}; {ww}; {sum(lasts(lab[k]) for k in ks)} of {len(ks)}')
        ks = [k for k in lab if (k.endswith(':straight') or k.endswith(':hisway')) and lab[k]['stood']]
        sb = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance')
        print(f'  {a:7s}: ' + ' | '.join(parts) + f' | straight: balance {sb}, lasting {sum(lasts(lab[k]) for k in ks)} of {len(ks)}')
    for a in arms:
        lab, o, f = data[a]
        print(f'\n-- {a} against braced')
        lost = [k for k in bl if lasts(bl[k]) and not lasts(lab.get(k))]
        won = [k for k in bl if bl[k].get('stood') and not lasts(bl[k]) and lasts(lab.get(k))]
        print(f'  line 3 on the bench (rides lasting with braced that fall): {len(lost)}' + ''.join(f'\n    {k}: {fate(lab.get(k))}' for k in sorted(lost)))
        print(f'  rides braced loses that last: {len(won)}: ' + ', '.join(f'{k} ({fate(bl[k])})' for k in sorted(won)))
        diff = sorted(k for k in bl if fate(bl[k]) != fate(lab.get(k)))
        print(f'  rides whose fate or fall time differs ({len(diff)}):' + ''.join(f'\n    {k}: braced {fate(bl[k])} / {a} {fate(lab.get(k))}' for k in diff))
        straight = [k for k in bl if (k.endswith(':straight') or k.endswith(':hisway'))]
        same = sum(1 for k in straight if o.get(k) == bo.get(k))
        print(f'  straight rides whose o rows equal braced\'s: {same} of {len(straight)}; a dip clock on a straight ride: '
              f'{sum(1 for k in straight for r in o.get(k, {}).values() if (r.get("dC") if r.get("dC") is not None else -1) >= 0)} frames')
        for s in STANCES:
            ks = [k for k in bl if stance_of(k) == s and side(k)]
            print(f'  {s}:')
            for t in (REL, 2.5, 3.0, REL + 0.5, REL + 1.0):
                print('    ' + show(f'H by tS {t:.1f}', paired(bo, o, ks, lambda oo, k, t=t: H(oo, k, t))) + ' deg')
            ro = paired(bo, o, ks, lambda oo, k: None if H(oo, k, REL + 0.5) is None or H(oo, k, REL) is None else H(oo, k, REL + 0.5) - H(oo, k, REL))
            print('    ' + show('the run-on H(REL+0.5)-H(REL)', ro) + ' deg')
            for t in (REL + 0.5, REL + 1.5):
                print('    ' + show(f'vS at tS {t:.1f}', paired(bo, o, ks, lambda oo, k, t=t: v(oo, k, t))) + ' m/s')
            for field in ('bank', 'rail'):
                for lo, hi, name in ((1.0, REL, 'the steer'), (REL, REL + 0.5, 'REL -> +0.5')):
                    pa = [lean(o, lab, k, field, lo, hi) - lean(bo, bl, k, field, lo, hi) for k in ks
                          if lean(o, lab, k, field, lo, hi) is not None and lean(bo, bl, k, field, lo, hi) is not None]
                    lv = [lean(o, lab, k, field, lo, hi) for k in ks if lean(o, lab, k, field, lo, hi) is not None]
                    print('    ' + show(f'{field} toward the steer, {name}', pa) + f' deg; the arm\'s own median {med(lv):.2f}')
            dips = [x for x in (dip(o, f, k, bo) for k in ks) if x]
            if dips:
                g = lambda name: med([x[name] for x in dips])
                dd = lambda a, b: med([x[a] - x[b] for x in dips if x[a] is not None and x[b] is not None])
                print(f'    the start ({len(dips)} rides): +{g("start"):.2f} s from the stick\'s onset (10-90 % '
                      f'{sorted(x["start"] for x in dips)[len(dips) // 10]:.2f}-{sorted(x["start"] for x in dips)[(9 * len(dips)) // 10]:.2f}), '
                      f'the rail then {g("rail0"):.1f} deg; the deepest at tS {g("tdeep"):.2f}')
                print(f'    at the deepest: rail {g("railD"):.1f} deg (braced {g("railDb"):.1f}, paired {dd("railD", "railDb"):+.1f}), '
                      f'moment {g("pMD"):.1f} N m (braced {g("pMDb"):.1f}, paired {dd("pMD", "pMDb"):+.1f}); over the low: rail {g("railL"):.1f} '
                      f'(braced {g("railLb"):.1f}, paired {dd("railL", "railLb"):+.1f}), moment {g("pML"):.1f} (braced {g("pMLb"):.1f}, paired {dd("pML", "pMLb"):+.1f})')
                print(f'    the dip ({len(dips)} rides): depth at the onset {g("d0"):.3f} m, the low {g("low"):.3f}, the deepest {g("deepest"):.3f}; '
                      f'90 % at +{g("t90"):.2f} s; at the low {g("at_low"):.2f} s; home at +{g("home"):.2f} s; hips at the deepest {100 * g("hips"):.1f} % '
                      f'(the clip 45-55 %); the largest yaw rate at +{g("peak"):.2f} s (braced: +{med([dip_peak(bf, k) for k in ks]):.2f} s)')
                bd = [dip_depth(bo, k) for k in ks]
                print(f'    braced\'s own depth over the same window: the deepest {med([x for x in bd if x is not None]):.3f} m')
    print('\nRule 9 on this bench (A0 = braced; line 1 on the 36 Compress turns, line 2 the paired H by tS 2.5, line 3 the bench):')
    ks = [k for k in bl if stance_of(k) == ('compress' if GROUP == 'big' else 'hisway') and side(k)]
    for a in arms:
        lab, o, f = data[a]
        l1 = sum(1 for k in ks if lab.get(k, {}).get('fell') and lab[k]['cause'] == 'balance')
        l2 = paired(bo, o, ks, lambda oo, k: H(oo, k, 2.5))
        lost = [k for k in bl if lasts(bl[k]) and not lasts(lab.get(k))]
        print(f'  {a:7s}: line 1 balance falls {l1} of {sum(1 for k in ks if lab.get(k, {}).get("stood"))} (braced {sum(1 for k in ks if bl[k]["fell"] and bl[k]["cause"] == "balance")}); '
              f'line 2 ' + show('H by tS 2.5', l2) + f'; line 3 on the bench {len(lost)} lost')


def dip_peak(f, key):
    fr = f.get(key, {})
    steer = [(n, side(key) * fr[n]['yaw']) for n in sorted(fr) if 60 <= n < round(REL * 60) and fr[n].get('yaw') is not None]
    return (max(steer, key=lambda x: x[1])[0] - 60) / 60 if steer else None


def dip_depth(o, key):
    rows = o.get(key, {})
    xs = [rows[n]['yd'] for n in rows if 60 <= n <= 180]
    return max(xs) if xs else None


def med_bench(bench, arms):
    big(bench, arms)
    data = {a: load(f'{bench}/{a}') for a in ['braced'] + arms}
    print(f'\n== {bench}: his way, falls by 5 s and 8 s (all three hisway scripts)')
    for a in data:
        lab = data[a][0]
        for kind in ('steered', 'straight'):
            ks = [k for k in lab if ':hisway' in k and (bool(side(k)) == (kind == 'steered')) and lab[k]['stood']]
            b5 = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance' and lab[k]['fellAt'] <= 5)
            b8 = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] == 'balance')
            other = sum(1 for k in ks if lab[k]['fell'] and lab[k]['cause'] != 'balance')
            print(f'  {a:7s} {kind:8s}: {len(ks)} rides, balance by 5 s {b5}, by 8 s {b8}, other causes {other}, lasting 8 s {sum(lasts(lab[k]) for k in ks)}')
    bl, bo, _ = data['braced']
    for a in arms:
        lab, o, _ = data[a]
        ks = [k for k in bl if k.endswith(':hisway:left') or k.endswith(':hisway:right')]
        slow = []
        for k in ks:
            if lasts(bl.get(k)) and lab.get(k, {}).get('fell'):
                vv = v(o, k, lab[k]['fellAt'] - 0.25)
                slow.append(f'{k} (falls {fate(lab[k])}, vS 0.25 s before {vv})')
        print(f'  {a}: steered rides lasting with braced that fall: {len(slow)}' + ''.join(f'\n    {x}' for x in slow))
        for t in (4.0, 5.0, 6.0):
            print('    ' + show(f'vS at tS {t}', paired(bo, o, ks, lambda oo, k, t=t: v(oo, k, t))) + ' m/s')


if __name__ == '__main__':
    bench, arms = sys.argv[1], sys.argv[2:] or ['D1', 'D2', 'D3']
    (med_bench if GROUP == 'med' else big)(bench, arms)
