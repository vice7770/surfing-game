"""3.9q phase 8 (b): the energy balance checked frame by frame on the placed-trim rows (read only).

Usage: python3 -I p8energy.py <runs> 1,2,3,4,5,6,7,8 [seed:wave]
(phase 9: RUN=p9 reads <runs>/p9 and every script there; the trace is of PLACED, default `hisway:place`)

On each standing `b` row from tS 0.5 s (valid wave frame; none within 0.5 s of a fall; through-water speed 2 m/s or
more), with rel = vb - w (the board's velocity through the water, 3D) and D the water's forces along rel over the total
mass (placeread.py's D):
- measured: d|rel|/dt from the rows 2 steps either side;
- predicted: (g (w_y - vb_y) - D |rel|) / |rel|, the energy balance in the water's frame with the water's own
  acceleration (and the rider's motion on the board) left out [I]; split into the rise g w_y / |rel|, the board's own
  vertical speed g vb_y / |rel| and D;
- the residual, measured - predicted, is what that balance leaves out.
Frames in breaking water (the `b` row's `vfr` over 0.5 or `brk` 0.3 or more) are counted apart. The tables are by the
distance ahead of the crest (`aoc`) and the track from the wave's travel, per script; p50 and, below, means (which add).
The optional seed:wave prints one placed ride's trace every 0.1 s.
"""
import json, math, os, sys
G = 9.81
WATER = ('Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw')
root, seeds = sys.argv[1], sys.argv[2].split(',')
RUN = os.environ.get('RUN', 'p8')
PLACED = os.environ.get('PLACED', 'hisway:place')
rows = []
for s in seeds:
    rides = {}
    for line in open(os.path.join(root, RUN, 'A0', f'big_s{s}.jsonl')):
        if not (line.startswith('{"kind":"b"') or line.startswith('{"kind":"summary"') or line.startswith('{"kind":"f"') or line.startswith('{"kind":"pt"')):
            continue
        r = json.loads(line)
        key = (s, r.get('script'), r.get('wave'))
        rd = rides.setdefault(key, {'b': {}, 'f': {}, 'pt': {}})
        if r['kind'] == 'summary':
            rd['sum'] = r
        elif 'tS' in r:
            rd[r['kind']][round(r['tS'] * 60)] = r
    for key, rd in rides.items():
        B, F = rd['b'], rd['f']
        fa = (rd.get('sum') or {}).get('fellAfterStand')
        def rel(b):
            v, w = b['vb'], b['w']
            r_ = [v[i] - w[i] for i in range(3)]
            return r_, math.sqrt(sum(x * x for x in r_))
        for kk, b in B.items():
            if kk < 30 or not b.get('fv') or 'vb' not in b or kk - 2 not in B or kk + 2 not in B:
                continue
            if fa is not None and fa - kk / 60 < 0.5:
                continue
            brk = (b.get('vfr') or 0) > 0.5 or (b.get('brk') or 0) >= 0.3
            r_, sp = rel(b)
            if sp < 2:
                continue
            u = [x / sp for x in r_]
            m = b['mb'] + b['mr']
            Fs = [0.0, 0.0, 0.0]
            for k_ in WATER:
                Fv = b.get(k_)
                if Fv and None not in Fv:
                    Fs = [Fs[i] + Fv[i] for i in range(3)]
            Dg = -(Fs[0] * u[0] + Fs[1] * u[1] + Fs[2] * u[2]) / m
            meas = (rel(B[kk + 2])[1] - rel(B[kk - 2])[1]) * 15.0
            drive = G * (b['w'][1] - b['vb'][1]) / sp
            rise = G * b['w'][1] / sp
            climb = -G * b['vb'][1] / sp
            dX, dZ = b['dX'], b['dZ']
            vb = b['vb']
            hs = math.hypot(vb[0], vb[2])
            track = math.degrees(math.acos(max(-1, min(1, (vb[0] * dX + vb[2] * dZ) / hs)))) if hs > 0.5 else None
            # nose from the board's forward vector
            bf = b.get('bf')
            nose = None
            if bf:
                h = math.hypot(bf[0], bf[2])
                nose = math.degrees(math.acos(max(-1, min(1, (bf[0] * dX + bf[2] * dZ) / h)))) if h > 0.1 else None
            # slip: angle between the nose and the through-water velocity, horizontal
            slip = None
            if bf:
                h1 = math.hypot(bf[0], bf[2]); h2 = math.hypot(r_[0], r_[2])
                if h1 > 0.1 and h2 > 0.5:
                    slip = math.degrees(math.acos(max(-1, min(1, (bf[0] * r_[0] + bf[2] * r_[2]) / (h1 * h2)))))
            rows.append(dict(script=key[1], ride=key, t=kk / 60, aoc=b['aoc'], ff=b['ff'], sp=sp, D=Dg, meas=meas, drive=drive, rise=rise, climb=climb,
                             pred=drive - Dg, track=track, nose=nose, slip=slip, vby=vb[1], w=b['w'][1], brk=brk,
                             fd=b['w'][0] * dX + b['w'][2] * dZ))


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def f(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


SCR = ['hisway'] + sorted(set(r['script'] for r in rows) - {'hisway'})
print(f"# 3.9q {'phase 9: the energy balance per arm' if RUN == 'p9' else 'phase 8 (b): the energy balance frame by frame'} (`tools/p8energy.py`{', RUN=p9' if RUN == 'p9' else ''})\n")
print(f"Seeds {sys.argv[2]}, Big, A0, 8 s. Frames in breaking water, counted apart: hisway {sum(1 for r in rows if r['brk'] and r['script'] == 'hisway')} of "
      f"{sum(1 for r in rows if r['script'] == 'hisway')}" + ''.join(f", {sc} {sum(1 for r in rows if r['brk'] and r['script'] == sc)} of {sum(1 for r in rows if r['script'] == sc)}" for sc in SCR[1:]) + ".\n")
allb = rows
rows = [r for r in rows if not r['brk']]
print('Unbroken water only (p50 per cell, m/s^2 unless said):\n')
print('| script | ahead of the crest, m | track, deg | frames, rides | speed through the water (3D) | measured, the change of the speed through the water | predicted: rise - climb - D | rise g w/v | climb g vb_y/v | D | measured - predicted | slip, deg | vb_y m/s |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for scr in SCR:
    for a0, a1 in ((2, 4), (4, 6), (6, 9), (9, 99)):
        for t0, t1 in ((0, 15), (15, 30), (30, 45), (45, 90)):
            rs = [r for r in rows if r['script'] == scr and a0 <= r['aoc'] < a1 and r['track'] is not None and t0 <= r['track'] < t1]
            if len(rs) < 15:
                continue
            nr = len(set(r['ride'] for r in rs))
            print(f"| {scr} | {a0}-{a1 if a1 < 99 else ''} | {t0}-{t1} | {len(rs)}, {nr} | {f(q([r['sp'] for r in rs]), 1)} | {f(q([r['meas'] for r in rs]))} | {f(q([r['pred'] for r in rs]))} | "
                  f"{f(q([r['rise'] for r in rs]))} | {f(q([-r['climb'] for r in rs]))} | {f(q([r['D'] for r in rs]))} | {f(q([r['meas'] - r['pred'] for r in rs]))} | {f(q([r['slip'] for r in rs]), 1)} | {f(q([r['vby'] for r in rs]))} |")
allr = [r for r in rows if r['ff'] >= 0.2]
print()
print(f"- unbroken face frames (share 0.2 or more): {len(allr)}; measured - predicted p50 {f(q([r['meas'] - r['pred'] for r in allr]))} (p25 {f(q([r['meas'] - r['pred'] for r in allr], .25))}, p75 {f(q([r['meas'] - r['pred'] for r in allr], .75))}); "
      f"correlation of measured and predicted {f(sum((r['meas'] - sum(x['meas'] for x in allr) / len(allr)) * (r['pred'] - sum(x['pred'] for x in allr) / len(allr)) for r in allr) / math.sqrt(sum((r['meas'] - sum(x['meas'] for x in allr) / len(allr)) ** 2 for r in allr) * sum((r['pred'] - sum(x['pred'] for x in allr) / len(allr)) ** 2 for r in allr)), 3)}")
foot = [r for r in rows if r['aoc'] >= 9]
print(f"- unbroken frames 9 m or more ahead of the crest: {len(foot)}; measured - predicted p50 {f(q([r['meas'] - r['pred'] for r in foot]))}")
for sc in SCR[1:]:
  bk = [r for r in allb if r['brk'] and r['script'] == sc]
  print(f"- {sc} in breaking water: {len(bk)} frames, {len(set(r['ride'] for r in bk))} rides; D p50 {f(q([r['D'] for r in bk]))}; the water's flow along the wave's travel p50 {f(q([r['fd'] for r in bk]))} m/s; measured d|rel|/dt p50 {f(q([r['meas'] for r in bk]))}")

print()
print('Means (they add), unbroken water: script, ahead of the crest, track: frames, speed, measured, predicted, rise, g vb_y / v, D, residual\n')
print('```')
for scr in SCR:
    for a0, a1 in ((2, 4), (4, 6), (6, 9)):
        for t0, t1 in ((0, 15), (15, 30), (30, 45), (45, 90)):
            rs = [r for r in rows if r['script'] == scr and a0 <= r['aoc'] < a1 and r['track'] is not None and t0 <= r['track'] < t1]
            if len(rs) < 15:
                continue
            mn = lambda k: sum(r[k] for r in rs) / len(rs)
            print(scr, a0, a1, t0, t1, len(rs), *(f(mn(k)) for k in ('sp', 'meas', 'pred', 'rise')), f(-mn('climb')), f(mn('D')), f(mn('meas') - mn('pred')))
print('```')
if len(sys.argv) > 3:
    s_, w_ = sys.argv[3].split(':')
    print()
    print('trace', s_, w_)
    print('```')
    for r in sorted((r for r in allb if r['ride'] == (s_, PLACED, int(w_))), key=lambda r: r['t']):
        if round(r['t'] * 60) % 6 == 0:
            print(f"breaking {int(r['brk'])} flow along {r['fd']:.2f} t {r['t']:.2f} aoc {r['aoc']:.1f} ff {r['ff']:.2f} sp {r['sp']:.2f} meas {r['meas']:.2f} pred {r['pred']:.2f} rise {r['rise']:.2f} gvby/v {-r['climb']:.2f} D {r['D']:.2f} track {f(r['track'],0)} nose {f(r['nose'],0)} slip {f(r['slip'],1)} vby {r['vby']:.2f} w {r['w']:.2f}")
    print('```')
