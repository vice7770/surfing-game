"""3.9o: the front pump's lines (REGISTRATION.md §4), read from the probe's raw rows. Read only.

usage: R39O=<scratch> python3 -I pump.py [lines|late|ident|c4|timing|all] [SEEDS=1,2,3]

The rows: `<scratch>/runs/<bench>/<variant>/big_s<seed>.jsonl` (`pump-probe.ts`). A ride is (seed, wave, script). A pair is
`pump:X` and `hold:X` on the same seed and wave of one variant: identical up to the first press (C3), so every difference
after it is the pump's. Times are tS, s after the ride's first standing frame; a quantity "at t" is the ride's f row whose
tS is nearest t (within half a frame), on a ride still attached then.
"""
import json
import os
import statistics
import sys
from collections import defaultdict

A = os.environ['R39O'].rstrip('/')
WHAT = sys.argv[1] if len(sys.argv) > 1 else 'all'
SEEDS = [int(s) for s in (sys.argv[2] if len(sys.argv) > 2 else '1,2,3').split(',')]
HOLD = 5.0
STEP = 1 / 60
STANCES = ['normal', 'crouch', 'crouch72', 'compress']
LATE_TIMES = [3.0, 4.0, 4.5, 5.0]
LATE_PRESSES = [3.0 + 0.5 * k for k in range(4)]
TIMES = [1.0, 2.0, 3.0, 4.0, 4.5, 5.0]
PRESSES = [1.0 + 0.5 * k for k in range(6)]


def rows(bench, variant, seed):
    path = f'{A}/runs/{bench}/{variant}/big_s{seed}.jsonl'
    if not os.path.exists(path):
        return None
    out = [json.loads(line) for line in open(path) if line.strip()]
    if not any(r.get('kind') == 'done' for r in out):
        raise SystemExit(f'{path}: not done')
    return out


def rides(bench, variant, seeds=None):
    """{(seed, wave, script): {'f': [rows], 'summary': row}} over the seeds whose file exists."""
    out = defaultdict(lambda: {'f': [], 'summary': None})
    for seed in seeds or SEEDS:
        rs = rows(bench, variant, seed)
        if rs is None:
            continue
        for r in rs:
            if r.get('kind') == 'f':
                out[(seed, r['wave'], r['script'])]['f'].append(r)
            elif r.get('kind') == 'summary' and r.get('stand') is not None:
                out[(seed, r['wave'], r['script'])]['summary'] = r
    return {k: v for k, v in out.items() if v['summary'] is not None}


def at(ride, t):
    best = None
    for r in ride['f']:
        if abs(r['tS'] - t) <= STEP / 2 + 1e-9 and r.get('at') == 1:
            best = r
    return best


def fell(ride):
    s = ride['summary']
    return s['fellAfterStand'] is not None and s['fellAfterStand'] <= HOLD + 1e-6


def low_reserve(ride, t0=1.0, t1=HOLD):
    vals = [r['res'] for r in ride['f'] if r.get('res') is not None and t0 - 1e-9 <= r['tS'] <= t1 + 1e-9]
    return min(vals) if vals else None


def med(xs):
    return statistics.median(xs) if xs else float('nan')


def q(xs, p):
    if not xs:
        return float('nan')
    s = sorted(xs)
    return s[min(len(s) - 1, int(p * (len(s) - 1) + 0.5))]


def fmt(x, n=3):
    return 'n/a' if x is None or x != x else f'{x:+.{n}f}'


def pairs(a, b, sa, sb):
    """The (seed, wave) keys where both `sa` in `a` and `sb` in `b` stood."""
    ka = {(s, w) for (s, w, sc) in a if sc == sa}
    kb = {(s, w) for (s, w, sc) in b if sc == sb}
    return sorted(ka & kb)


def strip(r, drop=('script', 'fp', 'ms')):
    return {k: v for k, v in r.items() if k not in drop}


def same(a, b, sa, sb):
    """C1/C2/A1: every f row of `sa` in `a` equals `sb`'s in `b`, less the script's name and the pump's read-out."""
    bad = 0
    n = 0
    for key in pairs(a, b, sa, sb):
        fa = [strip(r) for r in a[(key[0], key[1], sa)]['f']]
        fb = [strip(r) for r in b[(key[0], key[1], sb)]['f']]
        n += len(fa)
        if fa != fb or strip(a[(key[0], key[1], sa)]['summary']) != strip(b[(key[0], key[1], sb)]['summary']):
            bad += 1
    return n, bad, len(pairs(a, b, sa, sb))


def ident():
    print('## Identity controls (C1, C2, A1)\n')
    off, on = rides('P', 'off'), rides('P', 'on')
    for st in STANCES:
        n, bad, k = same(off, on, f'hold:{st}', f'hold:{st}')
        print(f'- C1 hold:{st} switch off vs on: {k} rides, {n} f rows, {bad} rides differ')
        n, bad, k = same(off, off, f'pump:{st}', f'hold:{st}')
        print(f'- C2 switch off, pump:{st} vs hold:{st}: {k} rides, {n} f rows, {bad} rides differ')
        # C3: up to the first press, pump and hold are the same ride.
        diff = 0
        for key in pairs(on, on, f'pump:{st}', f'hold:{st}'):
            fa = [strip(r) for r in on[(key[0], key[1], f'pump:{st}')]['f'] if r['tS'] < PRESSES[0] - 1e-9]
            fb = [strip(r) for r in on[(key[0], key[1], f'hold:{st}')]['f'] if r['tS'] < PRESSES[0] - 1e-9]
            diff += fa != fb
        print(f'- C3 switch on, pump:{st} vs hold:{st} before tS {PRESSES[0]}: {diff} rides differ')
    b_off, b_on = rides('b1', 'off'), rides('b1', 'on')
    scripts = sorted({sc for (_, _, sc) in b_off})
    tot = [0, 0, 0]
    for sc in scripts:
        n, bad, k = same(b_off, b_on, sc, sc)
        tot = [tot[0] + k, tot[1] + n, tot[2] + bad]
    print(f'- A1 b1 (the turn bench) switch off vs on, no presses: {tot[0]} rides, {tot[1]} f rows, {tot[2]} rides differ')
    print()


def lines(bench='P', presses=PRESSES, times=TIMES, title='the speed (V1, V2), the push, the fade and the Canyon speeds', falls=True):
    on = rides(bench, 'on')
    legs = rides('L', 'legs') if bench == 'P' else {}
    push = rides('D', 'push') if bench == 'P' else {}
    end = presses[-1] + 0.5
    print(f'## {bench}, seeds {SEEDS}: {title}\n')
    print('Net = pump − hold, paired on the same wave; legs = the pump with the push at 0 (`frontPumpPush=0`) − hold; push alone = '
          'the pump with no drop (`frontPumpDrop=0`) − hold. vW, m/s, through the water. Each cell: median [p25, p75] (n, share > 0).\n')
    print('| stance | t | net | legs only | push alone | hold vW |')
    print('|---|---|---|---|---|---|')
    for st in STANCES:
        for t in times:
            cells = []
            for arm in (on, legs, push):
                d = []
                for key in pairs(arm, on, f'pump:{st}', f'hold:{st}'):
                    a, b = at(arm[(key[0], key[1], f'pump:{st}')], t), at(on[(key[0], key[1], f'hold:{st}')], t)
                    if a and b:
                        d.append(a['vW'] - b['vW'])
                cells.append(f'{fmt(med(d))} [{fmt(q(d, .25), 2)}, {fmt(q(d, .75), 2)}] ({len(d)}, {sum(x > 0 for x in d)})' if d else 'n/a')
            hv = [at(r, t)['vW'] for (s, w, sc), r in on.items() if sc == f'hold:{st}' and at(r, t)]
            print(f'| {st} | {t} | {cells[0]} | {cells[1]} | {cells[2]} | {med(hv):.2f} ({len(hv)}) |')
    print(f'\n**The push applied** (the probe\'s `Jt / M` at tS {end} on rides attached then: all pumps\' impulse over the pair\'s mass, m/s), '
          'per pump (`dv` at each pump\'s end), the fade over the force frames, and vW at each press (the Canyon\'s speeds):\n')
    print('| stance | pumps n | total Jt/M | per pump dv | fade on force frames | vW at the presses | presses with fade 1 / 0 |')
    print('|---|---|---|---|---|---|---|')
    for st in STANCES:
        tot, per, fades, vws, full, none, npumps = [], [], [], [], 0, 0, []
        for (s, w, sc), r in on.items():
            if sc != f'pump:{st}':
                continue
            e = at(r, end)
            if e and 'fp' in e:
                tot.append(e['fp']['Jt'] / e['fp']['M'])
                npumps.append(e['fp']['n'])
            prev = None
            for f in r['f']:
                fp = f.get('fp')
                if not fp:
                    continue
                if fp['f'] > 0:
                    fades.append(fp['fd'])
                if prev is not None and prev['on'] == 1 and (fp['on'] == 0 or fp['n'] > prev['n']):
                    per.append(prev['dv'])
                prev = fp
            for p in presses:
                f = at(r, p)
                if f:
                    vws.append(f['vW'])
                    fd = max(0.0, min(1.0, (10 - f['vW']) / 4))
                    full += fd >= 1
                    none += fd <= 0
        print(f'| {st} | {med(npumps)} | {fmt(med(tot))} [{fmt(q(tot, .1), 2)}, {fmt(q(tot, .9), 2)}] ({len(tot)}) | {fmt(med(per))} ({len(per)}) '
              f'| {med(fades):.2f} [{q(fades, .1):.2f}, {q(fades, .9):.2f}] | {med(vws):.2f} [{q(vws, .1):.2f}, {q(vws, .9):.2f}] ({len(vws)}) | {full} / {none} |')
    if not falls:
        return
    print('\n## Falls and the lowest reserve (S1), each ride counted once\n')
    print('A fall: the ride separates within 5 s of its stand. Balance: the separation\'s cause `balance`. Lowest reserve: the least '
          '`res` from tS 1.0 to 5.0. CLAUDE.md\'s regressions, pump against hold on the same wave: a ride that lasted its hold now '
          'falls; a balance fall 0.25 s or more sooner; the lowest reserve down by more than 0.10.\n')
    print('| stance | pairs | falls hold → pump | balance falls hold → pump | lowest reserve, pump − hold, median [min] | lost | sooner | reserve > 0.10 | regressions (rides) | gained |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    regress = []
    for st in STANCES:
        ks = pairs(on, on, f'pump:{st}', f'hold:{st}')
        fh = fp_ = bh = bp = lost = sooner = res = gained = 0
        dres = []
        rides_hit = set()
        for key in ks:
            p, h = on[(key[0], key[1], f'pump:{st}')], on[(key[0], key[1], f'hold:{st}')]
            fh += fell(h)
            fp_ += fell(p)
            bh += fell(h) and h['summary']['cause'] == 'balance'
            bp += fell(p) and p['summary']['cause'] == 'balance'
            if not fell(h) and fell(p):
                lost += 1
                rides_hit.add(key)
                regress.append((st, key, 'lost', p['summary']['fellAfterStand'], p['summary']['cause']))
            if fell(h) and not fell(p):
                gained += 1
            if fell(h) and fell(p) and p['summary']['cause'] == 'balance' and p['summary']['fellAfterStand'] <= h['summary']['fellAfterStand'] - 0.25 + 1e-9:
                sooner += 1
                rides_hit.add(key)
                regress.append((st, key, 'sooner', p['summary']['fellAfterStand'], h['summary']['fellAfterStand']))
            lp, lh = low_reserve(p), low_reserve(h)
            if lp is not None and lh is not None:
                dres.append(lp - lh)
                if lh - lp > 0.10:
                    res += 1
                    rides_hit.add(key)
                    regress.append((st, key, 'reserve', lh, lp))
        print(f'| {st} | {len(ks)} | {fh} → {fp_} | {bh} → {bp} | {fmt(med(dres))} [{fmt(min(dres) if dres else None)}] | {lost} | {sooner} | {res} | {len(rides_hit)} | {gained} |')
    print('\nEvery regression (stance, (seed, wave), kind, values):\n')
    for r in regress:
        print(f'- {r[0]} s{r[1][0]} w{r[1][1]}: {r[2]} ' + ', '.join(str(x) for x in r[3:]))
    print()


def c4(bench, variant, n):
    """C4: every pump ride still standing at its last press made n presses and started n pumps, none ignored."""
    rs = rides(bench, variant)
    last = (PRESSES if n == 6 else LATE_PRESSES)[-1]
    ok = short = 0
    bad = []
    for (s, w, sc), r in sorted(rs.items()):
        if not sc.startswith('pump:'):
            continue
        if at(r, last) is None:
            short += 1
            continue
        fp = [f['fp'] for f in r['f'] if f.get('fp')]
        end = fp[-1]
        ign = [f['tS'] for f, g in zip(r['f'][1:], r['f'][:-1]) if f.get('fp') and g.get('fp') and f['fp']['ig'] > g['fp']['ig']]
        if end['pr'] == n and end['n'] == n and end['ig'] == 0:
            ok += 1
        else:
            bad.append((s, w, sc, end['pr'], end['n'], end['ig'], ign))
    print(f'- C4 {bench}/{variant}: {ok} rides with {n} presses and {n} pumps, 0 ignored; {short} fell before the last press; {len(bad)} otherwise')
    for b in bad:
        print(f'  - s{b[0]} w{b[1]} {b[2]}: presses {b[3]}, pumps {b[4]}, ignored {b[5]} at tS {b[6]}')


def timing():
    print('## The step\'s cost (T1): `RideSession.step` wall time per standing frame, ms (one process, alone from this round)\n')
    groups = defaultdict(list)
    for variant in ('off', 'on'):
        for (s, w, sc), r in rides('tm', f't/{variant}', [1]).items():
            for f in r['f']:
                if f.get('ms') is None or f.get('ph') != 'standing' or f.get('at') != 1:
                    continue
                if variant == 'off':
                    groups['off (all drives; presses ignored)'].append(f['ms'])
                elif sc.startswith('hold:'):
                    groups['on, no presses (hold:)'].append(f['ms'])
                elif f['fp']['on'] == 1:
                    groups['on, during a pump'].append(f['ms'])
                else:
                    groups['on, pump: drives between pumps'].append(f['ms'])
    print('| arm | frames | median | p95 | mean |')
    print('|---|---|---|---|---|')
    for k, v in groups.items():
        print(f'| {k} | {len(v)} | {med(v):.4f} | {q(v, .95):.4f} | {statistics.fmean(v):.4f} |')
    print()


if WHAT in ('ident', 'all'):
    ident()
if WHAT in ('c4', 'all'):
    print('## C4: the presses and pumps per ride\n')
    for bench, variant, n in (('P', 'on', 6), ('L', 'legs', 6), ('D', 'push', 6), ('Pl', 'on', 4)):
        c4(bench, variant, n)
    print()
if WHAT in ('lines', 'all'):
    lines()
if WHAT in ('late', 'all'):
    lines('Pl', LATE_PRESSES, LATE_TIMES, 'the late window (pumps from tS 3.0 to 5.0; reported, not gated)', falls=True)
if WHAT in ('timing', 'all'):
    timing()
