"""Round B: the recount of the brief's section 1, by my own code (loader load.py), on 3.9z phase 2's control rows.
Prints: the falls by class and set; the balance falls split by the body's lean half a second before; the leans of
45 deg or more and what became of them (the coordinator's episode rule, restated here).
usage: DT1=<round scratch> python3 -I recount.py [old|new] [seeds, e.g. 1-5]
"""
import os, statistics as st, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load

src = sys.argv[1] if len(sys.argv) > 1 else 'old'
a, b = (sys.argv[2] if len(sys.argv) > 2 else '1-5').split('-'); seeds = tuple(range(int(a), int(b) + 1))
med = lambda v: round(st.median(v), 1) if v else None


def fall_class(e):
    """3.9z's classes at 8 s: lasting, takeoff (fell before tS 2.0), stall (median vW under 6 m/s in [t-0.6, t-0.3]),
    balance (the summary's cause), other."""
    s = e['s_']; t = s['fellAfterStand']
    if t is None or t >= 8: return 'lasting', None
    if t < 2: return 'takeoff', t
    v = [r['vW'] for k, r in e['f'].items() if t - 0.6 <= r['tS'] <= t - 0.3]
    if v and st.median(v) < 6: return 'stall', t
    return ('balance' if s['cause'] == 'balance' else 'other'), t


def val(rows, t, key, tol=0.03):
    k = round(t * 60)
    for d in (0, -1, 1):
        r = rows.get(k + d)
        if r is not None and abs(r['tS'] - t) < tol: return r[key]
    return None


def episodes(e, end):
    """The coordinator's rule: a lean episode starts on the first step with |bank| >= 45 deg that is 0.4 s or more
    before the ride's end and more than 0.5 s after the last such step; it 'comes back' if |bank| falls under 30 deg
    before end - 0.2 s, else it 'fell first'. A new episode needs |bank| under 30 in between."""
    out = []; on = False; last = -9
    o = e['o']
    for k in sorted(o):
        r = o[k]
        if abs(r['bank']) >= 45 and r['tS'] < end - 0.4:
            if not on and r['tS'] - last > 0.5:
                on = True; t0 = r['tS']
                up = next((o[q]['tS'] for q in sorted(o) if o[q]['tS'] > t0 and abs(o[q]['bank']) < 30 and o[q]['tS'] < end - 0.2), None)
                out.append((t0, up, 1 if r['bank'] > 0 else -1))
            last = r['tS']
        elif abs(r['bank']) < 30: on = False
    return out


tot = collections.Counter()
for name in ('T1', 'T2', 'C'):
    R = load(src, name, seeds, kinds=('f', 'o'))
    C = collections.Counter(); deep = []; shallow = []; ep = collections.Counter(); epr = []; r1 = []
    for key, e in sorted(R.items()):
        c, t = fall_class(e); C[c] += 1
        end = t if t is not None else 8
        if c == 'balance':
            bk = val(e['o'], t - 0.5, 'bank')
            (deep if bk is not None and abs(bk) >= 35 else shallow).append((key, t, bk))
            # R1, the registered wording: the lean toward the side it has on the last standing step, 30 steps before that step
            ko = sorted(e['o']); last = ko[-1]; sd = 1 if e['o'][last]['bank'] > 0 else -1
            if last - 30 in e['o'] and sd * e['o'][last - 30]['bank'] >= 35: r1.append(key)
        if name != 'T1':
            for t0, up, sg in episodes(e, end):
                ep['back under 30' if up is not None else 'fell first'] += 1; epr.append((key, round(t0, 2), up, c, t))
    print(f'== {name}: {len(R)} rides', dict(C))
    print(f'   balance falls: lean of 35 deg or more half a second before {len(deep)}, under {len(shallow)}')
    print(f'   run-aways by the registered wording (R1: toward the side of the last standing step, 30 steps before it): {len(r1)}; in the coordinator\'s count and not in R1: {sorted(k[1:] for k, t, b in deep if k not in r1)}; in R1 only: {sorted(k[1:] for k in r1 if k not in [d[0] for d in deep])}')
    if name != 'T1':
        print('   leans of 45+:', dict(ep))
        tot['r1'] += len(r1); tot['bal'] += C['balance']; tot['deep'] += len(deep); tot['shallow'] += len(shallow); tot['back'] += ep['back under 30']; tot['fell'] += ep['fell first']
        fe = [x for x in epr if x[2] is None]
        print('   the leans that fell first, by the ride\'s class:', dict(collections.Counter(x[3] for x in fe)))
        dk = {k for k, t, b in deep}
        print('   of them on a deep balance fall:', sum(1 for x in fe if x[0] in dk), '| deep balance falls with no 45+ episode:', len(dk - {x[0] for x in fe}))
        for k, t, b in deep: print('     deep', k[1:], 'fell', t, 'lean at -0.5 s', b)
        for k, t, b in shallow: print('     shallow', k[1:], 'fell', t, 'lean at -0.5 s', b)
print('T2 + C:', dict(tot))
