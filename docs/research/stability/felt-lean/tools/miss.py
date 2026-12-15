"""The felt lean, work order section 4.1: how far the balance misreads the body, and what carrying the surprise forward does.

Read only, no ride. Input: round B's climbs with the balance's row (seeds 1 to 5, <scratch>/dt1/runs/L/on).

The balance's tick of step k forecasts the state at its own time (`xh`, the state after step k - 1), from senses 6 ticks old.
The miss of the moment that arrives at tick k is the state at tick k - 6 less the forecast made at tick k - 6, for what the
body senses: the lean, its rate, and through the ankle the deck's roll and its rate. The change adds that miss, times a
weight, to the forecast of tick k. The forecast compared is always the one before its correction.

Every number is toward the turn (side = the body's lean's), degrees and degrees per second. "Miss" = the body's less what
the balance believes: + means the body leans faster (or further) than it believes.
"""
import math, os, sys, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rows

D = 180 / math.pi
N = 6
# the four sensed channels in the balance's state: the lean (2), its rate (3), the deck's roll (0), its rate (1)
CH = {'lean': 2, 'rate': 3, 'roll': 0, 'rollRate': 1}


def truth(r, q):
    """The state after step q in the balance's signs, rad: {2: lean, 3: its rate, 0: deck's roll, 1: its rate}; the rates
    are the angle's change over the two steps around q. None if a step is missing."""
    o = r['o']
    if q - 1 not in o or q not in o or q + 1 not in o:
        return None
    return {2: -o[q]['bank'] / D, 3: -(o[q + 1]['bank'] - o[q - 1]['bank']) * 30 / D,
            0: -o[q]['roll'] / D, 1: -(o[q + 1]['roll'] - o[q - 1]['roll']) * 30 / D}


def miss_of(r, k):
    """The surprise that arrives at tick k (rad, the balance's signs), or None before it can exist."""
    if k - N not in r['lq']:
        return None
    t = truth(r, k - N - 1)
    if t is None:
        return None
    xh = r['lq'][k - N]['xh']
    return {i: t[i] - xh[i] for i in t}


def ramp(x, lo, hi):
    return 0.0 if x <= lo else 1.0 if x >= hi else (x - lo) / (hi - lo)


def weight(xh, form):
    """form = (key, lo, hi, most): the estimated deck roll ('roll') or lean ('lean'), degrees, 0 at lo to `most` at hi."""
    key, lo, hi, most = form
    if key == 'one':
        return most
    return most * ramp(abs(xh[0 if key == 'roll' else 2]) * D, lo, hi)


def corrected(r, k, channels, form):
    """The forecast of tick k with the surprise carried forward."""
    xh = list(r['lq'][k]['xh'])
    m = miss_of(r, k)
    if m is None:
        return xh
    w = weight(xh, form)
    for c in channels:
        xh[CH[c]] += w * m[CH[c]]
    return xh


def press(r, k, x):
    """The change of the ankle's rest asked (rad) when the forecast is x in place of the logged one, at the logged gains;
    + stands the body up (against the turn) when multiplied by the side below."""
    lq = r['lq'][k]
    return -sum(g * (a - b) for g, a, b in zip(lq['k0'], x, lq['xh']))


def leans_of(R):
    out = []
    for key, r in R.items():
        for l in rows.deep_leans(r):
            if l['z'] is not None:
                out.append((key, r, l))
    return out


def med(v):
    return st.median(v) if v else float('nan')


def crossing_table(L, channels, form, offs=(-6, 0, 6, 12, 18, 24)):
    res = {}
    for group in ('fell', 'back'):
        for off in offs:
            tr, be, co, pr = [], [], [], []
            for key, r, l in L:
                if l['group'] != group:
                    continue
                k = l['z'] + off
                # tick k + 1 is the first that can know of step k; compare like with like: the state after step k is what
                # tick k + 1 forecasts.
                t = truth(r, k)
                if t is None or k + 1 not in r['lq'] or k > l['end'] - 6:
                    continue
                s = -l['side']
                x = corrected(r, k + 1, channels, form)
                tr.append(s * t[3] * D); be.append(s * r['lq'][k + 1]['xh'][3] * D); co.append(s * x[3] * D)
                pr.append(-s * press(r, k + 1, x))
            res[group, off] = (len(tr), med(tr), med(be), med(co), med([a - b for a, b in zip(tr, be)]), med([a - b for a, b in zip(tr, co)]), med(pr))
    return res


def window_scores(L, channels, form, a=-6, b=24):
    """Per lean: the mean signed miss and the mean |miss| of the lean's rate over z + a .. z + b; then medians by group."""
    out = {}
    for group in ('fell', 'back'):
        s0, s1, a0, a1 = [], [], [], []
        for key, r, l in L:
            if l['group'] != group:
                continue
            e0, e1 = [], []
            for k in range(l['z'] + a, l['z'] + b + 1):
                t = truth(r, k)
                if t is None or k + 1 not in r['lq'] or k > l['end'] - 6:
                    continue
                s = -l['side']
                x = corrected(r, k + 1, channels, form)
                e0.append(s * (t[3] - r['lq'][k + 1]['xh'][3]) * D); e1.append(s * (t[3] - x[3]) * D)
            if e0:
                s0.append(st.mean(e0)); s1.append(st.mean(e1)); a0.append(st.mean(map(abs, e0))); a1.append(st.mean(map(abs, e1)))
        out[group] = (len(s0), med(s0), med(s1), med(a0), med(a1))
    return out


FULL = ('lean', 'rate', 'roll', 'rollRate')
F1 = ('roll', 20, 30, 1.0)
F2 = ('lean', 8, 16, 0.75)
NONE = ('one', 0, 0, 0.0)
WHOLE = ('one', 0, 0, 1.0)


def deep_steps(L, group):
    """One unit a lean: the steps from 0.1 s before to 0.4 s after the deck passes 30 deg."""
    for key, r, l in L:
        if l['group'] == group:
            yield r, -l['side'], [k for k in range(l['z'] - 6, l['z'] + 25) if k <= l['end'] - 6]


def turn_steps(R):
    """One unit a ride: the first 1.5 s after the stick's first half push, on the rides that stand through it."""
    for key, r in R.items():
        f = r['f']
        k0 = next((k for k in sorted(f) if k >= 20 and abs(f[k]['st'] or 0) >= 0.5), None)
        if k0 is None or rows.end_step(r) < k0 + 96:
            continue
        yield r, -(1 if f[k0]['st'] > 0 else -1), list(range(k0, k0 + 91))


def unit_means(gen, channels, form):
    """Over the units: the median of each unit's mean signed miss and of its mean |miss| of the lean's rate, deg/s."""
    signed, size = [], []
    for r, s, ks in gen:
        e = []
        for k in ks:
            t = truth(r, k)
            if t is not None and k + 1 in r['lq']:
                e.append(s * (t[3] - corrected(r, k + 1, channels, form)[3]) * D)
        if e:
            signed.append(st.mean(e)); size.append(st.mean(map(abs, e)))
    return len(size), med(signed), med(size)


def command_error(gen, channels, form, gains):
    """Over the units: the median of each unit's mean |the command asked wrongly| because of the four states' misses."""
    size = []
    for r, s, ks in gen:
        e = []
        for k in ks:
            t = truth(r, k)
            if t is None or k + 1 not in r['lq']:
                continue
            x = corrected(r, k + 1, channels, form)
            g = r['lq'][k + 1][gains]
            e.append(sum(g[i] * (t[i] - x[i]) for i in (0, 1, 2, 3)))
        if e:
            size.append(st.mean(map(abs, e)))
    return med(size)


def print_crossing(L):
    print("1. The lean's rate after the deck passes 30 deg, medians over the leans, deg/s: the body; what the balance believes; the same with the surprise carried whole")
    T = crossing_table(L, FULL, WHOLE)
    for g in ('fell', 'back'):
        for off in (-6, 0, 6, 12, 18, 24):
            n, t, b, c, m0, m1, p = T[g, off]
            print(f'   {g} {off / 60:+.1f} s n {n:2d}: body {t:6.1f} believes {b:6.1f} corrected {c:6.1f} | median miss {m0:6.1f} -> {m1:6.1f} | the rest asked {p:+.3f} rad toward standing up')


def print_settings(R, L):
    print("\n2. The settings. The miss of the lean's rate, deg/s: (a) each lean's mean from 0.1 s before to 0.4 s after the crossing, the median over the leans (the mean |miss| in bars);")
    print("   (b) each ride's mean over the first 1.5 s of the turn. Then the share of the steps at 8 m/s or more (from 0.5 s, to 0.2 s before the end) on which it acts, and at its whole weight")
    forms = [('today', NONE), ('whole, always', WHOLE), ("deep 15-28 (the coordinator's)", ('roll', 15, 28, 1.0)), ('deep 18-28', ('roll', 18, 28, 1.0)), ('deep 20-30: F1 AS BUILT', F1),
             ('deep 22-32', ('roll', 22, 32, 1.0)), ('deep 25-30', ('roll', 25, 30, 1.0)), ('deep 20-30, at most 0.75', ('roll', 20, 30, 0.75)), ('deep 20-30, at most 0.5', ('roll', 20, 30, 0.5)),
             ('turn 8-16, at most 1', ('lean', 8, 16, 1.0)), ('turn 8-16, at most 0.75: F2 AS BUILT', F2), ('turn 8-16, at most 0.6', ('lean', 8, 16, 0.6)), ('turn 5-12, at most 1', ('lean', 5, 12, 1.0))]
    for name, form in forms:
        a, b, c = unit_means(deep_steps(L, 'fell'), FULL, form), unit_means(deep_steps(L, 'back'), FULL, form), unit_means(turn_steps(R), FULL, form)
        on = full = total = 0
        for r in R.values():
            for k, lq in r['lq'].items():
                if 30 <= k <= rows.end_step(r) - 12 and k in r['f'] and r['f'][k]['vW'] >= 8:
                    w = weight(lq['xh'], form)
                    total += 1; on += w > 0; full += w >= form[3] > 0
        print(f'   {name:38s} falls ({a[0]}) {a[1]:+5.1f} |{a[2]:4.1f}|  come-backs ({b[0]}) {b[1]:+5.1f} |{b[2]:4.1f}|  first 1.5 s ({c[0]}) {c[1]:+5.1f} |{c[2]:4.1f}|  acts {100 * on / total:3.0f} %, whole {100 * full / total:3.0f} %')


def print_channels(R, L):
    print('\n3. The channels: the ankle asked wrongly because of the four states\' misses, rad (each unit\'s mean size, the median over the units), the weight whole')
    sets = {'nothing carried': (), 'the rate': ('rate',), 'the lean and its rate': ('lean', 'rate'), 'the four': FULL, "the four less the deck's roll rate": ('lean', 'rate', 'roll'), "the four less the deck's roll": ('lean', 'rate', 'rollRate')}
    for name, ch in sets.items():
        print(f"   {name:36s} falls {command_error(deep_steps(L, 'fell'), ch, WHOLE, 'k0'):.3f}  come-backs {command_error(deep_steps(L, 'back'), ch, WHOLE, 'k0'):.3f}  first 1.5 s {command_error(turn_steps(R), ch, WHOLE, 'k0'):.3f}")


def print_where(R, L):
    print("\n4. Where F1 would act on the saved rows (its weight at the logged forecast of the deck's roll), by the speed through the water")
    print('   the paper check fails under about 8.75 m/s and over about 11.25 m/s (30 to 35 deg of rail)')
    bins = [(0, 8.75), (8.75, 9.25), (9.25, 10.25), (10.25, 11.25), (11.25, 99)]
    both = {('C',) + k: r for k, r in rows.saved('C').items()}
    both.update({('T2',) + k: r for k, r in rows.saved('T2').items()})
    count = {b: [0, 0] for b in bins}
    for r in both.values():
        for k, o in r['o'].items():
            if k > rows.end_step(r) - 12 or k not in r['f'] or k < 30 or 'pRoll' not in o:
                continue
            w = F1[3] * ramp(abs(o['pRoll']), F1[1], F1[2])
            if w > 0:
                for b in bins:
                    if b[0] <= r['f'][k]['vW'] < b[1]:
                        count[b][0] += 1; count[b][1] += w >= 0.5
    total = sum(c[0] for c in count.values())
    print('   steps on which it acts, T2 and the climbs, 120 rides: ' + '; '.join(f'{a:g} to {b:g} m/s {100 * c[0] / total:.0f} % ({c[0]}, {c[1]} at half or more)' for (a, b), c in count.items()))
    leans = [(key, r, l) for key, r in both.items() for l in rows.deep_leans(r) if l['z'] is not None]
    for label, off in (('at the crossing of 30 deg', 0), ('0.3 s after it', 18)):
        line = []
        for a, b in bins:
            here = [l for key, r, l in leans if l['z'] + off in r['f'] and a <= r['f'][l['z'] + off]['vW'] < b]
            line.append(f"{a:g} to {b:g} m/s: {sum(l['group'] == 'fell' for l in here)} fell, {sum(l['group'] == 'back' for l in here)} came back")
        print(f'   the {len(leans)} deep leans by speed {label}: ' + '; '.join(line))


if __name__ == '__main__':
    R = rows.climbs_with_lq()
    L = leans_of(R)
    print(f"Input: round B's climbs with the balance's row, seeds 1 to 5 ({len(R)} rides, {len(L)} deep leans); section 4 also 3.9z phase 2's control rows. Computed, no ride.")
    print('Miss: the body less what the balance believes, toward the lean (+ the body leans faster than it believes).\n')
    print_crossing(L)
    print_settings(R, L)
    print_channels(R, L)
    print_where(R, L)
