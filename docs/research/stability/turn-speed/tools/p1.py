"""3.9u phase 1: the speed through and after a turn, by moment, by term and by place.

usage: R39U=<scratch>/39u python3 -I p1.py turns|budget|place|polar|falls|cost|back|line|angle|clock [runs folder, default p1]

turns   per group of turns, at the turn's start, apex (the deepest rail toward the stick from the start to 0.5 s after the
        release), exit (the release) and 1, 2 and 4 s after the exit: the rides standing, the speed through the water and
        over the ground, the metres ahead of the crest, the height on the face, the nose from the wave's travel; and the
        turn speed: the nose's turn by the exit and 0.5 and 1 s after it, the time from the stick to 15, 30 and 45 deg,
        the peak yaw rate, the rail and the body's bank at the apex, and (turns toward the open side) the time from the
        stick to a course that keeps pace with the crest.
budget  per group and window (start to exit, exit to +1, +1 to +2, +2 to +4 s; a turn counts in a window only if it still
        stands 0.25 s after the window's end): `rows.budget`'s terms, the mean over the turns of each turn's window mean,
        m/s^2 of the pair's speed.
cost    each turn against the straight ride on the same wave at the same clock: the speed through the water and over the
        ground less the straight ride's, at the exit and 1 and 2 s after it, with the nose's turn (paired medians).
back    every ride: the first time it is 9 m or more ahead of the crest, then the first time it is back within 6 m: when,
        how fast, the nose; and what follows in the next 2 s (the most speed gained, a fall).
angle   the angled start (`TA`, `hisway:angle<D>`) against today's S-line on the same waves: falls, the nose, the place and
        the speed by the time since the stand.
clock   the same budget by the time since the stand (0-1, 1-2, 2-3, 3-4, 4-6, 6-7.75 s), script by script.
line    the straight ride (`hisway`) by the time since the stand: the speed, the height, the metres ahead, the track, the
        water's flow along the track.
place   every standing step of every ride, by metres ahead of the crest: the water's rise and slope, the wave's push
        (rise + flow) and gravity, the drag, the net; and the speed at which the rise pays the flat board's measured drag
        (g w = D(v) v, the largest such v).
polar   the drag through the water by speed, straight steps (rail under 8 deg, the stick 0) and turning steps apart, with
        the hull's load over the weight, the attack and the slide.
falls   per script: the rides, the falls within 2, 4 and 8 s of the stand, the cause, the speed at the fall.

Groups: T1 `hisway` is the straight ride read at the 1 s turn's clock; T1 and T2 `hisway:left|right` are the 1 s and 2 s
turns from 1 s after the stand, split by the side (`open`: the stick toward the S-line's open side on that wave, from its
`sd` row; `shut`: the other); `rev2` is the reversal's second turn (`hisway:rev|revR`, from 2 s to 3 s); the S-line's turns
are its first (the stick from 0.5 s to the first turn down), its turns down (`s-down`) and its later turns up (`s-up`).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rows as R  # noqa: E402

A = os.environ['R39U'].rstrip('/')
RUN = sys.argv[2] if len(sys.argv) > 2 else 'p1'
ROOT = f'{A}/runs/{RUN}'
SEEDS = (1, 2, 3, 4, 5)
KMH = 3.6


def all_rides():
    t1 = R.load(ROOT, 'T1', SEEDS)
    t2 = R.load(ROOT, 'T2', SEEDS)
    return t1, t2


def open_dir(t1, seed, wave):
    r = t1.get((seed, wave, 'hisway:sline'))
    return r['sd']['dir'] if r and r.get('sd') else None


def turn_list(t1, t2):
    """[(group, ride key, variant rides, frames, n_start, n_exit, sign)] for every turn of every ride that stood."""
    out = []
    cache = {}

    def frs_of(rides, key):
        k = (id(rides), key)
        if k not in cache:
            cache[k] = R.frames(rides[key])
        return cache[k]

    for rides, var, length in ((t1, 'T1', 60), (t2, 'T2', 120)):
        for key in sorted(rides):
            seed, wave, sc = key
            r = rides[key]
            if not R.stood(r):
                continue
            frs = frs_of(rides, key)
            if not frs:
                continue
            last = frs[-1]['n']
            if sc == 'hisway' and var == 'T1':
                out.append(('straight (1 s clock)', key, rides, frs, 60, 120, 0))
            elif sc in ('hisway:left', 'hisway:right'):
                sign = 1 if sc.endswith('left') else -1
                d = open_dir(t1, seed, wave)
                side = 'open' if d == sign else 'shut' if d == -sign else 'side unknown'
                if last >= 60:
                    out.append((f'{var} {length // 60} s turn, {side}', key, rides, frs, 60, 60 + length, sign))
            elif sc in ('hisway:rev', 'hisway:revR') and var == 'T1':
                sign = -1 if sc.endswith('rev') else 1  # the second turn's stick
                d = open_dir(t1, seed, wave)
                side = 'open' if d == sign else 'shut' if d == -sign else 'side unknown'
                if last >= 120:
                    out.append((f'rev2 (2nd turn), {side}', key, rides, frs, 120, 180, sign))
            elif sc == 'hisway:sline' and var == 'T1':
                d = r['sd']['dir'] if r.get('sd') else None
                if d is None:
                    continue
                # phases by step
                ph = [(f['n'], f['s']['ph'], f['s']['st']) for f in frs if f.get('s')]
                downs = [n for (n, p, st), (n0, p0, st0) in zip(ph[1:], ph) if p == 2 and p0 != 2]
                ups = [n for (n, p, st), (n0, p0, st0) in zip(ph[1:], ph) if p == 1 and p0 in (0, 2)]
                ends = [n for (n, p, st), (n0, p0, st0) in zip(ph[1:], ph) if p0 == 2 and p != 2]
                if last >= 30 and downs:
                    out.append(('S-line 1st turn (open)', key, rides, frs, 30, downs[0], d))
                elif last >= 30:
                    out.append(('S-line 1st turn (open)', key, rides, frs, 30, None, d))
                for i, n0 in enumerate(downs):
                    e = [n for n in ends if n > n0]
                    out.append(('S-line turns down', key, rides, frs, n0, e[0] if e else None, -d))
                for n0 in ups:
                    e = [n for n in downs if n > n0]
                    out.append(('S-line later turns up', key, rides, frs, n0, e[0] if e else None, d))
    return out


def at(frs, n):
    for f in frs:
        if f['n'] == n:
            return f
    return None


def apex_of(frs, n0, n1, sign):
    """The step of the deepest rail toward the stick from the start to 0.5 s after the exit (None on a straight ride)."""
    if sign == 0 or n1 is None:
        return None
    best, bn = None, None
    for f in frs:
        if n0 <= f['n'] <= n1 + 30 and f['o'].get('rail') is not None:
            v = f['o']['rail'] * sign
            if best is None or v > best:
                best, bn = v, f['n']
    return bn


def fmt(x, d=1):
    return '–' if x is None or (isinstance(x, float) and math.isnan(x)) else f'{x:.{d}f}'


def cmd_turns():
    t1, t2 = all_rides()
    turns = turn_list(t1, t2)
    groups = {}
    for t in turns:
        groups.setdefault(t[0], []).append(t)
    print(f'# The speed and the place at each moment of the turn (`tools/p1.py turns`, run `{RUN}`)\n')
    print('Each cell: the turns standing then; the speed through the water and over the ground, m/s; metres ahead of the crest; the height on the face (0 the trough, 1 the crest); the nose from the wave\'s travel toward the stick, deg. Medians.\n')
    moments = [('start', 0), ('apex', None), ('exit', 0), ('+1 s', 60), ('+2 s', 120), ('+4 s', 240)]
    print('| group | turns | ' + ' | '.join(m for m, _ in moments) + ' |')
    print('|---|---|' + '---|' * len(moments))
    speed_rows = []
    for g in sorted(groups):
        cells = []
        ts = groups[g]
        for m, off in moments:
            vals = []
            for (_, key, rides, frs, n0, n1, sign) in ts:
                if n1 is None and m != 'start':
                    continue
                n = n0 if m == 'start' else apex_of(frs, n0, n1, sign) if m == 'apex' else n1 + off
                f = at(frs, n) if n is not None else None
                if f:
                    vals.append((f['f']['vW'], f['f']['vG'], f['b']['aoc'] if f['b']['fv'] else None, f['b']['ff'] if f['b']['fv'] else None, f['theta'] * (sign or 1), f['tS']))
            if vals:
                cells.append(f"{len(vals)}; {fmt(R.med([v[0] for v in vals]), 2)}, {fmt(R.med([v[1] for v in vals]), 2)}; {fmt(R.med([v[2] for v in vals]))}; {fmt(R.med([v[3] for v in vals]), 2)}; {fmt(R.med([v[4] for v in vals]), 0)}")
            else:
                cells.append('0')
        print(f'| {g} | {len(ts)} | ' + ' | '.join(cells) + ' |')
    # the turn speed
    print('\n## The turn speed\n')
    print('Medians over the turns standing at that moment. The nose\'s turn is toward the stick, from the heading at the stick. `t15`, `t30`, `t45`: seconds from the stick to that much turn (the turns that reach it; the count). `t_k`: seconds from the stick to the first step whose shoreward ground speed is the crest\'s or less (a course that keeps pace).\n')
    print('| group | turns | apex after the stick, s | rail at the apex, deg | body\'s bank at the apex, deg | peak yaw rate, deg/s | turn by the exit, deg | by exit + 0.5 s | by exit + 1 s | t15 (n) | t30 (n) | t45 (n) | t_k (n) | speed through the water at the stick, m/s |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for g in sorted(groups):
        ts = groups[g]
        ap, rail, bank, peak, hx, h5, h1, t15, t30, t45, tk, v0 = [], [], [], [], [], [], [], [], [], [], [], []
        for (_, key, rides, frs, n0, n1, sign) in ts:
            f0 = at(frs, n0)
            if not f0 or sign == 0:
                continue
            v0.append(f0['f']['vW'])
            th0 = f0['theta']
            def turn(f):
                return R.wrap((f['theta'] - th0) / R.DEG) * R.DEG * sign
            if n1 is not None:
                na = apex_of(frs, n0, n1, sign)
                fa = at(frs, na) if na is not None else None
                if fa:
                    ap.append((na - n0) / 60)
                    rail.append(fa['o']['rail'] * sign)
                    bank.append(fa['o']['bank'] * sign)
                for lst, off in ((hx, 0), (h5, 30), (h1, 60)):
                    f = at(frs, n1 + off)
                    if f:
                        lst.append(turn(f))
            pk = [f['f']['yaw'] * sign for f in frs if n0 <= f['n'] <= (n1 if n1 is not None else n0 + 120) + 30]
            if pk:
                peak.append(max(pk))
            # unwrap the turn from the stick
            acc, prev = 0.0, th0
            got = {15: None, 30: None, 45: None}
            gk = None
            for f in frs:
                if f['n'] <= n0:
                    continue
                acc += R.wrap((f['theta'] - prev) / R.DEG) * R.DEG * sign
                prev = f['theta']
                for a in got:
                    if got[a] is None and acc >= a:
                        got[a] = (f['n'] - n0) / 60
                if gk is None and f['b']['fv'] and f['b']['vSh'] <= f['b']['cs']:
                    gk = (f['n'] - n0) / 60
                if f['n'] > n0 + 300:
                    break
            for a, lst in ((15, t15), (30, t30), (45, t45)):
                if got[a] is not None:
                    lst.append(got[a])
            if gk is not None:
                tk.append(gk)
        if not v0:
            continue
        print(f"| {g} | {len(ts)} | {fmt(R.med(ap), 2)} | {fmt(R.med(rail))} | {fmt(R.med(bank))} | {fmt(R.med(peak))} | {fmt(R.med(hx))} | {fmt(R.med(h5))} | {fmt(R.med(h1))} | {fmt(R.med(t15), 2)} ({len(t15)}) | {fmt(R.med(t30), 2)} ({len(t30)}) | {fmt(R.med(t45), 2)} ({len(t45)}) | {fmt(R.med(tk), 2)} ({len(tk)}) | {fmt(R.med(v0), 2)} |")


WIN = [('start to exit', 'start', 'exit'), ('exit to +1 s', 'exit', '+1'), ('+1 to +2 s', '+1', '+2'), ('+2 to +4 s', '+2', '+4')]


def cmd_budget():
    t1, t2 = all_rides()
    turns = turn_list(t1, t2)
    groups = {}
    for t in turns:
        groups.setdefault(t[0], []).append(t)
    cols = [('net', 'dK'), ('gravity', 'grav'), ("water's rise", 'rise'), ("water's flow", 'flow'), ('hull pressure', 'Fp'), ('friction', 'Ffr'), ('fins', 'Ffin'), ('rails', 'Frl'), ("water's inertia", None), ('buoyancy', 'Fb'), ('body in the water', 'body'), ('other', None), ("rider's work", 'res'), ('of the drags: the slide', 'slide')]
    print(f'# The speed budget through and after a turn, by term (`tools/p1.py budget`, run `{RUN}`)\n')
    print('m/s^2 of the pair\'s speed over the ground (multiply by 3.6 for km/h per second); the mean over the turns of each turn\'s window mean. `n` the hull\'s load over the weight; `V` the pair\'s speed, m/s. The terms are defined in `tools/rows.py`.\n')
    print('| group | window | turns | ' + ' | '.join(c for c, _ in cols) + ' | n | V |')
    print('|---|---|---|' + '---|' * (len(cols) + 2))
    bcache = {}
    for g in sorted(groups):
        for wname, a, b in WIN:
            acc = []
            for (_, key, rides, frs, n0, n1, sign) in groups[g]:
                if n1 is None:
                    continue
                kk = (id(rides), key)
                if kk not in bcache:
                    bcache[kk] = R.budget(frs)
                bud = bcache[kk]
                pts = {'start': n0, 'exit': n1, '+1': n1 + 60, '+2': n1 + 120, '+4': n1 + 240}
                # a window counts only on a turn still standing 0.25 s after its end
                fa, _ = R.fell_at(rides[key])
                last = frs[-1]['n'] if fa is None else min(frs[-1]['n'], int(round((fa - 0.25) * 60)))
                if pts[b] > last or pts[b] <= pts[a]:
                    continue
                wm = R.window_mean(bud, pts[a], pts[b])
                if wm:
                    acc.append(wm)
            if not acc:
                continue
            def m(k):
                return R.mean([x[k] for x in acc])
            vals = []
            for c, k in cols:
                if c == "water's inertia":
                    vals.append(m('Fam') + m('Frad'))
                elif c == 'other':
                    vals.append(m('Fbed') + m('Ffro') + m('Fsuc'))
                else:
                    vals.append(m(k))
            print(f'| {g} | {wname} | {len(acc)} | ' + ' | '.join(f'{v:+.2f}' for v in vals) + f" | {m('n'):.2f} | {m('V'):.1f} |")


def cmd_place():
    t1, t2 = all_rides()
    bands = [(-99, 0), (0, 2), (2, 4), (4, 6), (6, 9), (9, 12), (12, 16), (16, 99)]
    acc = {b: [] for b in bands}
    drag = {}
    for rides in (t1, t2):
        for key, r in rides.items():
            if not R.stood(r):
                continue
            frs = R.frames(r)
            bud = R.budget(frs)
            fa, _ = R.fell_at(r)
            for f in frs:
                t = bud.get(f['n'])
                if not t or not f['b']['fv'] or f['tS'] < 0.5:
                    continue
                if fa is not None and f['tS'] > fa - 0.5:
                    continue
                if f['b']['brk'] > 0.3 or f['b']['vfr'] > 0.05:
                    continue
                aoc = f['b']['aoc']
                for b in bands:
                    if b[0] <= aoc < b[1]:
                        acc[b].append((f['b']['w'][1], f['slope'], f['b']['ff'], t['rise'] + t['flow'], t['grav'], t['D'], t['dK'], t['V'], f['f']['vW'], f['b']['w'][0] * f['b']['dX'] + f['b']['w'][2] * f['b']['dZ']))
                # the drag curve for the hold speed: the board flat (rail under 8 deg) and the stick centred
                if f['o'].get('rail') is not None and abs(f['o']['rail']) < 8 and f['f']['st'] == 0:
                    drag.setdefault(round(f['f']['vW']), []).append(t['D'])
    print(f'# The wave\'s push and the drag by place (`tools/p1.py place`, run `{RUN}`)\n')
    print('Every standing step from 0.5 s after the stand, unbroken water (breaking 0.3 or less, void 0.05 or less), none within 0.5 s of a fall; every script of T1 and T2. Medians; the push, gravity, drag and net are means, m/s^2 of the pair\'s speed.\n')
    print('| ahead of the crest, m | steps | the water\'s rise, m/s | its shoreward flow, m/s | slope, deg | height on the face | speed through the water, m/s | the wave\'s push | gravity | drag | net | the speed the rise would hold on a flat board, m/s |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    # drag curve for the hold speed: D(v) by 1 m/s bins (means)
    dcurve = {v: R.mean(d) for v, d in drag.items() if len(d) >= 50}
    def hold(w):
        # v with g w = D(v) v, on the binned curve (linear between bins); the largest such v
        best = None
        vs = sorted(dcurve)
        for v0, v1 in zip(vs, vs[1:]):
            for i in range(11):
                v = v0 + (v1 - v0) * i / 10
                D = dcurve[v0] + (dcurve[v1] - dcurve[v0]) * i / 10
                if G * w >= D * v:
                    best = v
        return best
    G = 9.81
    for b in bands:
        x = acc[b]
        if len(x) < 30:
            continue
        w = R.med([v[0] for v in x])
        h = hold(w) if w > 0 else None
        print(f"| {b[0] if b[0] > -99 else 'behind'}–{b[1] if b[1] < 99 else ''} | {len(x)} | {w:.2f} | {R.med([v[9] for v in x]):+.2f} | {R.med([v[1] for v in x]):.1f} | {R.med([v[2] for v in x]):.2f} | {R.med([v[8] for v in x]):.1f} | {R.mean([v[3] for v in x]):+.2f} | {R.mean([v[4] for v in x]):+.2f} | {-R.mean([v[5] for v in x]):+.2f} | {R.mean([v[6] for v in x]):+.2f} | {fmt(h, 1) if h else 'under ' + str(min(dcurve))} |")
    print('\nThe drag by speed through the water, the board flat (rail under 8 deg, the stick centred; all places; mean, m/s^2; steps): ' + '; '.join(f'{v} m/s {dcurve[v]:.2f} ({len(drag[v])})' for v in sorted(dcurve)))


def cmd_polar():
    t1, t2 = all_rides()
    acc = {}
    for rides in (t1, t2):
        for key, r in rides.items():
            if not R.stood(r):
                continue
            frs = R.frames(r)
            bud = R.budget(frs)
            fa, _ = R.fell_at(r)
            for f in frs:
                t = bud.get(f['n'])
                if not t or f['tS'] < 0.5 or (fa is not None and f['tS'] > fa - 0.5):
                    continue
                if f['b']['brk'] > 0.3 or f['b']['vfr'] > 0.05 or f['o'].get('rail') is None:
                    continue
                rail = abs(f['o']['rail'])
                cls = 'straight (rail under 8, stick 0)' if rail < 8 and f['f']['st'] == 0 else 'rail 8–20' if rail < 20 else 'rail 20–35' if rail < 35 else 'rail 35 and more'
                if cls.startswith('straight') is False and rail < 8:
                    continue
                v = f['f']['vW']
                vb = 4 if v < 5 else 5.5 if v < 6 else 6.5 if v < 7 else 7.5 if v < 8 else 8.5 if v < 9 else 9.5 if v < 10 else 10.5 if v < 11 else 11.5
                acc.setdefault((cls, vb), []).append((t['D'], t['Fp'], t['Ffr'], t['Ffin'], t['body'], t['n'], f['p'].get('at'), abs(f['slip']), t['slide'], t['Frl']))
    print(f'# The drag through the water by speed and rail (`tools/p1.py polar`, run `{RUN}`)\n')
    print('Standing steps from 0.5 s, unbroken water, none within 0.5 s of a fall. Means, m/s^2 of the pair\'s speed; `n` the hull\'s load over the weight; the attack is the `p` row\'s pressure-weighted local attack; the slide is the board\'s slip through the water.\n')
    print('| steps of | speed, m/s | steps | drag | hull pressure | friction | fins | rails | body in the water | of the drags: the slide | n | attack, deg | slide, deg | drag over n |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for cls in ('straight (rail under 8, stick 0)', 'rail 8–20', 'rail 20–35', 'rail 35 and more'):
        for vb in (4, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5):
            x = acc.get((cls, vb))
            if not x or len(x) < 40:
                continue
            m = lambda i: R.mean([v[i] for v in x])
            lab = 'under 5' if vb == 4 else f'{vb - 0.5:g}–{vb + 0.5:g}' if vb < 11.5 else '11 and more'
            print(f"| {cls} | {lab} | {len(x)} | {m(0):.2f} | {-m(1):.2f} | {-m(2):.2f} | {-m(3):.2f} | {-m(9):.2f} | {-m(4):.2f} | {-m(8):.2f} | {m(5):.2f} | {R.mean([v[6] for v in x if v[6] is not None]):.1f} | {m(7):.1f} | {m(0) / m(5):.2f} |")


def cmd_falls():
    t1, t2 = all_rides()
    print(f'# Falls by script (`tools/p1.py falls`, run `{RUN}`)\n')
    print('| variant, script | rides that stood | falls within 2 s of the stand | within 4 s | by 8 s | balance falls by 8 s | under 6 m/s at the fall (stalls) | speed through the water 0.25 s before the fall, m/s (p50) | fall, s after the stand (p50) | lowest reserve from 0.75 s (p50) |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for rides, var in ((t1, 'T1'), (t2, 'T2')):
        scripts = sorted({k[2] for k in rides if k[2]})
        for sc in scripts:
            n = f2 = f4 = f8 = bal = stall = 0
            vf, tf, low = [], [], []
            for key, r in rides.items():
                if key[2] != sc or not R.stood(r):
                    continue
                n += 1
                fa, cause = R.fell_at(r)
                frs = R.frames(r)
                rs = [f['f']['res'] for f in frs if f['tS'] >= 0.75 and f['f'].get('res') is not None]
                if rs:
                    low.append(min(rs))
                if fa is None:
                    continue
                f2 += fa <= 2
                f4 += fa <= 4
                f8 += fa <= 8
                bal += cause == 'balance'
                tf.append(fa)
                pre = [f for f in frs if f['tS'] <= fa - 0.25]
                if pre:
                    vf.append(pre[-1]['f']['vW'])
                    stall += pre[-1]['f']['vW'] < 6
            print(f'| {var} `{sc}` | {n} | {f2} | {f4} | {f8} | {bal} | {stall} | {fmt(R.med(vf), 2)} | {fmt(R.med(tf), 2)} | {fmt(R.med(low), 2)} |')


def cmd_cost():
    t1, t2 = all_rides()
    turns = turn_list(t1, t2)
    groups = {}
    for t in turns:
        groups.setdefault(t[0], []).append(t)
    scache = {}
    print(f'# Each turn against the straight ride on the same wave (`tools/p1.py cost`, run `{RUN}`)\n')
    print('Paired with `hisway` (T1) on the same seed and wave at the same time since the stand, both standing. Medians of the turn less the straight ride; the count of pairs in brackets.\n')
    print('| group | at the exit: speed through the water, m/s; over the ground; the nose\'s turn, deg | 1 s after | 2 s after | 4 s after |')
    print('|---|---|---|---|---|')
    for g in sorted(groups):
        if g.startswith('straight'):
            continue
        cells = []
        for off in (0, 60, 120, 240):
            dv, dg, dh = [], [], []
            for (_, key, rides, frs, n0, n1, sign) in groups[g]:
                if n1 is None:
                    continue
                sk = (key[0], key[1], 'hisway')
                if sk not in t1 or not R.stood(t1[sk]):
                    continue
                if sk not in scache:
                    scache[sk] = R.frames(t1[sk])
                f, f0, s = at(frs, n1 + off), at(frs, n0), at(scache[sk], n1 + off)
                if not f or not s or not f0:
                    continue
                dv.append(f['f']['vW'] - s['f']['vW'])
                dg.append(f['f']['vG'] - s['f']['vG'])
                dh.append(R.wrap((f['theta'] - f0['theta']) / R.DEG) * R.DEG * sign)
            cells.append(f"{fmt(R.med(dv), 2)}; {fmt(R.med(dg), 2)}; {fmt(R.med(dh), 0)} ({len(dv)})" if dv else '–')
        print(f'| {g} | ' + ' | '.join(cells) + ' |')


def cmd_back():
    t1, t2 = all_rides()
    print(f'# Back to the wave (`tools/p1.py back`, run `{RUN}`)\n')
    print('Every ride that stood. "Out": the first step 9 m or more ahead of the crest. "Back": the first later step within 6 m of it. Then the 2 s after the return.\n')
    print('| variant, script | rides | went out | s after the stand (p50) | came back | s after going out (p50) | speed through the water at the return, m/s (p50; p25–p75) | nose from the wave\'s travel, deg (p50 of the size) | of those back: gained 1 m/s or more within 2 s | fell within 2 s of the return | still standing 2 s later, and their speed then, m/s | never back: fell first / the ride ended |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    for rides, var in ((t1, 'T1'), (t2, 'T2')):
        for sc in sorted({k[2] for k in rides if k[2]}):
            n = out = back = 0
            tout, tback, vback, thback, gained, fell2, stand2, never_f, never_e = [], [], [], [], 0, 0, [], 0, 0
            for key, r in rides.items():
                if key[2] != sc or not R.stood(r):
                    continue
                n += 1
                frs = R.frames(r)
                fa, _ = R.fell_at(r)
                no = next((f for f in frs if f['b']['fv'] and f['b']['aoc'] >= 9), None)
                if not no:
                    continue
                out += 1
                tout.append(no['tS'])
                nb = next((f for f in frs if f['n'] > no['n'] and f['b']['fv'] and f['b']['aoc'] <= 6), None)
                if not nb:
                    if fa is not None:
                        never_f += 1
                    else:
                        never_e += 1
                    continue
                back += 1
                tback.append(nb['tS'] - no['tS'])
                vback.append(nb['f']['vW'])
                thback.append(abs(nb['theta']))
                after = [f for f in frs if nb['n'] < f['n'] <= nb['n'] + 120]
                if after and max(f['f']['vW'] for f in after) - nb['f']['vW'] >= 1:
                    gained += 1
                if fa is not None and fa <= nb['tS'] + 2:
                    fell2 += 1
                else:
                    f2 = at(frs, nb['n'] + 120)
                    if f2:
                        stand2.append(f2['f']['vW'])
            print(f"| {var} `{sc}` | {n} | {out} | {fmt(R.med(tout), 2)} | {back} | {fmt(R.med(tback), 2)} | {fmt(R.med(vback), 2)}; {fmt(R.q(vback, 0.25), 2)}–{fmt(R.q(vback, 0.75), 2)} | {fmt(R.med(thback), 0)} | {gained} | {fell2} | {len(stand2)}; {fmt(R.med(stand2), 2)} | {never_f} / {never_e} |")


def cmd_line():
    t1, _ = all_rides()
    print(f'# The straight ride by the time since the stand (`tools/p1.py line`, run `{RUN}`)\n')
    print('`hisway` (T1), the rides standing then. Medians.\n')
    print('| s after the stand | standing | speed through the water, m/s | over the ground | height on the face | metres ahead of the crest | track from the wave\'s travel, deg | shoreward ground speed less the crest\'s, m/s | the water\'s shoreward flow at the board, m/s | its rise, m/s | attack, deg | lowest reserve so far (p50) |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    rs = {k: R.frames(r) for k, r in t1.items() if k[2] == 'hisway' and R.stood(r)}
    for t in (0, 0.5, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 7.9):
        n = round(t * 60)
        xs = [at(frs, n) for frs in rs.values()]
        xs = [f for f in xs if f]
        if not xs:
            continue
        v = [f for f in xs if f['b']['fv']]
        lows = []
        for frs in rs.values():
            if at(frs, n):
                rr = [f['f']['res'] for f in frs if 45 <= f['n'] <= n and f['f'].get('res') is not None]
                if rr:
                    lows.append(min(rr))
        print(f"| {t:g} | {len(xs)} | {fmt(R.med([f['f']['vW'] for f in xs]), 2)} | {fmt(R.med([f['f']['vG'] for f in xs]), 2)} | {fmt(R.med([f['b']['ff'] for f in v]), 2)} | {fmt(R.med([f['b']['aoc'] for f in v]))} | {fmt(R.med([abs(f['course']) for f in xs]), 0)} | {fmt(R.med([f['b']['vSh'] - f['b']['cs'] for f in v]), 2)} | {fmt(R.med([f['b']['w'][0] * f['b']['dX'] + f['b']['w'][2] * f['b']['dZ'] for f in xs]), 2)} | {fmt(R.med([f['b']['w'][1] for f in xs]), 2)} | {fmt(R.med([f['p'].get('at') for f in xs]), 1)} | {fmt(R.med(lows), 2)} |")


def cmd_angle():
    """The angled start (TA) against T1's S-line on the same waves."""
    ta = R.load(ROOT, 'TA', SEEDS)
    t1 = R.load(ROOT, 'T1', SEEDS, scripts={'hisway:sline', 'hisway'})
    print(f'# The heading at the stand: the board placed at an angle (`tools/p1.py angle`, run `{RUN}`)\n')
    print('`hisway:angle<D>`: his way, the board put D deg from the wave\'s travel toward the open side on the first standing step, then the S-line\'s stick from 0.5 s (`:c`: the stick centred). `hisway:sline` is today\'s ride on the same waves. Medians over the rides standing then; counts in brackets.\n')
    print('| script | rides | falls within 2 s / 4 s / by 8 s | the nose from the wave\'s travel toward the open side at 0.1, 0.5, 1, 1.5, 2, 3 s, deg | metres ahead of the crest at 1, 2, 3, 4 s | speed through the water at 1, 2, 3, 4, 6 s, m/s | seconds within 2–6 m of the crest in the first 4 s | within 6 m and at 8 m/s or more at 3 s / 4 s / 6 s | lowest reserve 0.75–2 s (p50) |')
    print('|---|---|---|---|---|---|---|---|---|')
    order = ['hisway:sline', 'hisway:angle0', 'hisway:angle15', 'hisway:angle30', 'hisway:angle45', 'hisway:angle30:c']
    def row(rides, sc, label):
        ks = [k for k in rides if k[2] == sc and R.stood(rides[k])]
        if not ks:
            return
        f2 = f4 = f8 = 0
        nose = {t: [] for t in (0.1, 0.5, 1, 1.5, 2, 3)}
        aoc = {t: [] for t in (1, 2, 3, 4)}
        vw = {t: [] for t in (1, 2, 3, 4, 6)}
        band, low = [], []
        good = {3: 0, 4: 0, 6: 0}
        for k in ks:
            r = rides[k]
            frs = R.frames(r)
            fa, _ = R.fell_at(r)
            if fa is not None:
                f2 += fa <= 2
                f4 += fa <= 4
                f8 += fa <= 8
            d = None
            sk = (k[0], k[1], 'hisway:sline')
            if sk in t1 and t1[sk].get('sd'):
                d = t1[sk]['sd']['dir']
            if d is None:
                continue
            for t in nose:
                f = at(frs, round(t * 60))
                if f:
                    nose[t].append(f['theta'] * d)
            for t in aoc:
                f = at(frs, round(t * 60))
                if f and f['b']['fv']:
                    aoc[t].append(f['b']['aoc'])
            for t in vw:
                f = at(frs, round(t * 60))
                if f:
                    vw[t].append(f['f']['vW'])
            band.append(sum(1 for f in frs if f['tS'] <= 4 and f['b']['fv'] and 2 <= f['b']['aoc'] <= 6) / 60)
            rr = [f['f']['res'] for f in frs if 0.75 <= f['tS'] <= 2 and f['f'].get('res') is not None]
            if rr:
                low.append(min(rr))
            for t in good:
                f = at(frs, t * 60)
                if f and f['b']['fv'] and f['b']['aoc'] <= 6 and f['f']['vW'] >= 8:
                    good[t] += 1
        j = lambda dct, dp=1: ', '.join(f'{fmt(R.med(dct[t]), dp)} ({len(dct[t])})' for t in dct)
        print(f"| {label} | {len(ks)} | {f2} / {f4} / {f8} | {j(nose, 0)} | {j(aoc)} | {j(vw)} | {fmt(R.med(band), 2)} | {good[3]} / {good[4]} / {good[6]} | {fmt(R.med(low), 2)} |")
    row(t1, 'hisway:sline', 'T1 `hisway:sline` (today)')
    for sc in order:
        row(ta, sc, f'TA `{sc}`')


def cmd_clock():
    """The budget by the time since the stand, script by script."""
    t1, t2 = all_rides()
    sets = [('T1 `hisway` (straight)', t1, ('hisway',)), ('T1 1 s turn (`hisway:left` and `hisway:right`)', t1, ('hisway:left', 'hisway:right')), ('T2 2 s turn (`hisway:left` and `hisway:right`)', t2, ('hisway:left', 'hisway:right')), ('T1 `hisway:sline`', t1, ('hisway:sline',)), ('T1 `hisway:climb`', t1, ('hisway:climb',))]
    cols = [('net', 'dK'), ('gravity', 'grav'), ("water's rise", 'rise'), ("water's flow", 'flow'), ('hull pressure', 'Fp'), ('friction', 'Ffr'), ('fins', 'Ffin'), ('rails', 'Frl'), ("water's inertia", None), ('buoyancy', 'Fb'), ('body in the water', 'body'), ("rider's work", 'res'), ('of the drags: the slide', 'slide')]
    print(f'# The speed budget by the time since the stand (`tools/p1.py clock`, run `{RUN}`)\n')
    print('m/s^2 of the pair\'s speed over the ground; the mean over the rides of each ride\'s window mean; a ride counts in a window only if it still stands 0.25 s after the window\'s end. `n` the hull\'s load over the weight; `V` the pair\'s speed; `vW` the speed through the water at the window\'s end (median); `ahead` the metres ahead of the crest then (median).\n')
    print('| script | window, s | rides | ' + ' | '.join(c for c, _ in cols) + ' | n | V | vW at the end | ahead at the end |')
    print('|---|---|---|' + '---|' * (len(cols) + 4))
    for label, rides, scs in sets:
        frc, buc = {}, {}
        for key, r in rides.items():
            if key[2] in scs and R.stood(r):
                frc[key] = R.frames(r)
                buc[key] = R.budget(frc[key])
        for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 6), (6, 7.75)):
            acc, vend, aend = [], [], []
            for key in frc:
                fa, _ = R.fell_at(rides[key])
                frs = frc[key]
                if not frs:
                    continue
                last = frs[-1]['n'] if fa is None else min(frs[-1]['n'], int(round((fa - 0.25) * 60)))
                nb = int(round(b * 60))
                if nb > last:
                    continue
                wm = R.window_mean(buc[key], int(round(a * 60)), nb)
                if wm:
                    acc.append(wm)
                    f = at(frs, nb)
                    if f:
                        vend.append(f['f']['vW'])
                        if f['b']['fv']:
                            aend.append(f['b']['aoc'])
            if not acc:
                continue
            m = lambda k: R.mean([x[k] for x in acc])
            vals = [m('Fam') + m('Frad') if c == "water's inertia" else m(k) for c, k in cols]
            print(f'| {label} | {a:g}–{b:g} | {len(acc)} | ' + ' | '.join(f'{v:+.2f}' for v in vals) + f" | {m('n'):.2f} | {m('V'):.1f} | {fmt(R.med(vend), 2)} | {fmt(R.med(aend))} |")


if __name__ == '__main__':
    {'turns': cmd_turns, 'budget': cmd_budget, 'place': cmd_place, 'polar': cmd_polar, 'falls': cmd_falls, 'cost': cmd_cost, 'back': cmd_back, 'line': cmd_line, 'angle': cmd_angle, 'clock': cmd_clock}[sys.argv[1]]()
