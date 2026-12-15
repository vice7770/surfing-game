"""Round B, M1 and M2 (REGISTRATION.md §3): the board's roll balance and the hull's righting lever against the rail.

Every standing step from tS 1.0 of T2 and C to 3 steps before the ride's end. The rail's side is the step's own
(sg = the sign of `o.rail`); steps with the rail under 2 deg are left out of the lever (no side).
- the water's righting moment = sg x (qB + qP + qAm + qRad + qFr + qFin + qRail + qSuc + qFro), N m (the roll ledger: + lifts
  the +x rail, so with the +x rail down a righting moment is positive);
- the rider's push = -sg x qRid; the lever of each = the moment over its normal load: the water's `p.L` + `p.B`, the
  rider's `p.N`. A guard added after the registration: a step counts only with both loads at 200 N or more (a light board
  gives a lever of no meaning); `--noguard` drops it.
usage: DT1=<round scratch> python3 -I lever.py [old|new] [seeds a-b] [--noguard] [--json out.json]
"""
import json, os, statistics as st, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
import episodes as ep

args = [a for a in sys.argv[1:] if not a.startswith('--')]
src = args[0] if args else 'old'
a, b = (args[1] if len(args) > 1 else '1-5').split('-'); seeds = tuple(range(int(a), int(b) + 1))
guard = '--noguard' not in sys.argv
out_json = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
med = lambda v: st.median(v) if v else float('nan')
BANDS = (('under 9', 0, 9), ('9 to 10.5', 9, 10.5), ('10.5 and more', 10.5, 99))
WATER = ('qB', 'qP', 'qAm', 'qRad', 'qFr', 'qFin', 'qRail', 'qSuc', 'qFro')


def band(v):
    return next(n for n, lo, hi in BANDS if lo <= v < hi)


B = collections.defaultdict(lambda: collections.defaultdict(list)); gap = []; dropped = 0; steps = 0
edge = []
for name in ('T2', 'C'):
    R = load(src, name, seeds, kinds=('f', 'o', 'w', 'p'))
    for key, e in R.items():
        end = ep.end_step(e)
        for k, o in e['o'].items():
            w = e['w'].get(k); p = e['p'].get(k); f = e['f'].get(k)
            if not w or not p or not f or k < 60 or k > end - 3: continue
            steps += 1
            gap.append(abs(-w['qRid'] - sum(w[m] for m in WATER) - w['qGy']) if False else abs(w['qTot']))
            if abs(o['rail']) >= 30: edge.append((abs(w['copX']), w['cHalf'], f.get('m1', 0)))
            if abs(o['rail']) < 2: continue
            sg = 1 if o['rail'] > 0 else -1
            wat = sg * sum(w[m] for m in WATER); rid = -sg * w['qRid']; LB = p['L'] + p['B']; N = p['N']
            if guard and (LB < 200 or N < 200): dropped += 1; continue
            if LB <= 0 or N <= 0: dropped += 1; continue
            B[band(f['vW'])][min(70, int(abs(o['rail']) // 5) * 5)].append((wat / LB, rid / N, sg * w['copX'], wat, N / (73 * 9.81)))
gap.sort()
print(f'steps {steps}; M1: |the board\'s own roll impulse rate (qTot)| median {med(gap):.2f} N m, 90th percentile {gap[int(0.9 * (len(gap) - 1))]:.2f}, share under 5 N m {sum(1 for g in gap if g < 5) / len(gap):.3f}')
print(f'guard {"on" if guard else "off"}: {dropped} steps left out of the lever')
# A control added after the registration: is the ceiling the feet's own edge? The contact's centre of pressure is kept
# inside the feet's support (half-width `cHalf`); `m1` marks a step on which it was wanted at or past that edge.
c = sorted(x[0] for x in edge)
if c:
    print(f"the feet's edge, steps with the rail at 30 deg or more: n {len(c)}; the feet's half-width {med([x[1] for x in edge]):.3f} m; the centre of pressure across: median {med(c):.3f} m, 90th percentile {c[int(0.9 * (len(c) - 1))]:.3f}; wanted at or past the edge on {sum(x[2] for x in edge)} steps ({sum(x[2] for x in edge) / len(c):.3f})")
res = {}
for name, lo, hi in BANDS:
    print(f'== speed through the water {name} m/s')
    print('  rail    steps  hull lever m  rider lever m  feet CoP m  righting N m  load bw')
    for b in sorted(B[name]):
        v = B[name][b]
        print(f'  {b:3d}-{b + 5:<3d} {len(v):6d}   {med([x[0] for x in v]):8.4f}     {med([x[1] for x in v]):8.4f}    {med([x[2] for x in v]):8.4f}    {med([x[3] for x in v]):7.1f}    {med([x[4] for x in v]):5.2f}')
    g = lambda lo_, hi_: [x[0] for b in B[name] if lo_ <= b < hi_ for x in B[name][b]]
    low = (med(B[name][15]) if False else None)
    m_5_10 = med([x[0] for x in B[name].get(5, [])]); m_15_20 = med([x[0] for x in B[name].get(15, [])])
    m_30_35 = med([x[0] for x in B[name].get(30, [])]); m_40_45 = med([x[0] for x in B[name].get(40, [])])
    slope_lo = (m_15_20 - m_5_10) / 10; slope_hi = (m_40_45 - m_30_35) / 10
    mid = med(g(30, 45)); top = med(g(45, 75))
    print(f'  M2: median lever at 30 to 45 deg {mid:.4f} m (n {len(g(30, 45))}), at 45 and more {top:.4f} m (n {len(g(45, 75))}), difference {top - mid:+.4f}; slope 5-10 to 15-20 deg {slope_lo * 1000:.2f} mm/deg, 30-35 to 40-45 deg {slope_hi * 1000:.2f} mm/deg, ratio {slope_hi / slope_lo if slope_lo else float("nan"):.2f}')
    res[name] = {'ceiling': mid, 'top': top, 'slope_lo': slope_lo, 'slope_hi': slope_hi, 'n': len(g(30, 45))}
if out_json:
    with open(out_json, 'w') as fh: json.dump({'bands': [list(x) for x in BANDS], 'lever': res, 'seeds': list(seeds), 'guard': guard}, fh, indent=1)
