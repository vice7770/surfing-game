"""3.9a Q3: what slows him after a turn, term by term, against real surfboard drag (REGISTRATION.md §6).

usage: python3 -I q3.py

Windows: b1 N Compress turns and m8 N his-way turns from the release (tS 2.0) to tS 5.0 or 0.25 s before a fall, split
2.0-2.5 and 2.5-5.0; the straight contrast (b1 N compress:straight + hisway, m8 N hisway + compress:straight) over 2.0-5.0;
N2 (3.0-6.0) descriptive. The level budget (budget.py): means over rides of each term (m/s, they sum) and the mean force
along the track (N). Then, per frame and window, the references:
  - the hull's pressure + buoyancy along the surface against Savitsky's load x tan(local attack) (the law at its own trim);
  - the axis attack asin(-u.bu) against the advisor's band (frames with load 0.85-1.15 W), and the excess pressure drag
    load x (tan a_game - tan a_top) when above it;
  - friction against ITTC 1957 on the game's wetted area A, Re on its wetted length Lw;
  - fins (straight frames) against 0.5 rho V^2 (3 x 0.0095) 2 x 1.2 C_F(Re on 0.1 m) [I];
  - the water on the body against 45 N in a turn, 10 N straight;
  - the hull's total along the surface / load against D'Ambrosio's 0.18-0.21 (vW 5.5-6.5 m/s).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
from rows import KMH, fmt, load, med, q, standing  # noqa: E402

RHO = 1025.0
NU = 1.19e-6
G = 9.81
FIN_AREA = 3 * 0.0095


def cf(re):
    re = max(re, 1e5)
    return 0.075 / (math.log10(re) - 2) ** 2


def band(v):
    """The advisor's band for the axis attack (deg) at speed v (m/s): (low, high), or None (REGISTRATION.md §6)."""
    pts = [(4.5, 12.0, 13.0), (5.0, 11.0, 12.5), (6.0, 9.0, 12.0), (9.0, 5.0, 7.5)]
    if v < 4.5 or v > 9.0:
        return None
    for (v0, l0, h0), (v1, l1, h1) in zip(pts, pts[1:]):
        if v0 <= v <= v1:
            s = (v - v0) / (v1 - v0)
            return (l0 + s * (l1 - l0), h0 + s * (h1 - h0))
    return None


def frame_ref(x):
    """Per budget step: the game's terms along the track (N) and the references at the same speed and trim."""
    fr = x['fr']
    N = x['N']
    u = budget.sub(fr['vb'], fr['w'])
    U = budget.norm(u)
    V = math.hypot(u[0], u[2])
    if U < 0.5 or fr.get('A') is None or fr.get('atk') is None:
        return None
    uh = [c / U for c in u]
    bu = fr['bu']
    axis = math.degrees(math.asin(max(-1.0, min(1.0, -(uh[0] * bu[0] + uh[1] * bu[1] + uh[2] * bu[2])))))
    load = (fr['L'] or 0) + (fr['B'] or 0)
    W = x['M'] * G
    hull_p = -(N['Fp'] + N['Fb'])
    savp = load * math.tan(math.radians(fr['atk'])) if load > 0 else None
    fric = -N['Ffr']
    ittc = 0.5 * RHO * V * V * fr['A'] * cf(V * max(fr['Lw'] or 0.1, 0.1) / NU)
    fins = -N['Ffin']
    finref = 0.5 * RHO * V * V * FIN_AREA * 2 * 1.2 * cf(V * 0.1 / NU)
    body = -N['Fr']
    total = -(N['Fp'] + N['Fb'] + N['Ffr'] + N['Fam'] + N['Frad'] + N['Ffin'] + N['Frl'])
    b = band(V)
    ok_load = 0.85 * W <= load <= 1.15 * W
    excess = load * (math.tan(math.radians(axis)) - math.tan(math.radians(b[1]))) if (b and ok_load and axis > b[1]) else (0.0 if b and ok_load else None)
    return {'V': V, 'axis': axis, 'atk': fr['atk'], 'load': load, 'W': W, 'hullP': hull_p, 'savP': savp, 'fric': fric, 'ittc': ittc, 'fins': fins, 'finref': finref,
            'body': body, 'total': total, 'band': b if ok_load else None, 'excess': excess, 'rails': -N['Frl'], 'am': -N['Fam'], 'rad': -N['Frad'],
            'steer': fr.get('st', 0)}


TERMS = ['du', 'slope', 'Fp', 'Fb', 'Ffr', 'Ffin', 'Frl', 'Fam', 'Frad', 'Ffro', 'Fbed', 'Fsuc', 'Fr', 'rel', 'wch', 'res']


def group_read(name, info, keys, a, b, split=None, straight=False):
    rides = []
    frames = []
    for k in keys:
        rows = info['rides'][k]
        s = info['sum'].get(k)
        fell = s['fellAfterStand'] if s else None
        end = min(b, fell - 0.25) if fell is not None else b
        if end <= a + 0.1:
            continue
        st = budget.steps(rows)
        w = budget.window(st, a, end)
        if not w:
            continue
        rides.append((k, budget.sums(w), w))
        frames.extend(w)
    print(f'\n### {name}: {len(rides)} rides, tS {a:.1f}-{b:.1f} (or 0.25 s before a fall)')
    if not rides:
        return
    print('| window | n | dur s | ' + ' | '.join(TERMS) + ' |')
    print('| --- | --- | --- | ' + ' | '.join('---' for _ in TERMS) + ' |')
    wins = [('all', a, b)] + ([(f'{a:.1f}-{split:.1f}', a, split), (f'{split:.1f}-{b:.1f}', split, b)] if split else [])
    for label, x0, x1 in wins:
        ss = [budget.sums(budget.window(w, x0, x1)) for _, _, w in rides]
        ss = [s for s in ss if s]
        if not ss:
            continue
        print(f'| {label} | {len(ss)} | {sum(s["dur"] for s in ss) / len(ss):.2f} | ' + ' | '.join(f'{sum(s[t] for s in ss) / len(ss):+.2f}' for t in TERMS) + ' |')
    print('\nMean force along the track (N, + pushes on; medians over rides of the window\'s mean):')
    print('| ' + ' | '.join(budget.PARTS) + ' |')
    print('| ' + ' | '.join('---' for _ in budget.PARTS) + ' |')
    print('| ' + ' | '.join(f'{med([s[f"N.{p}"] for _, s, _ in rides]):+.1f}' for p in budget.PARTS) + ' |')
    closure = sorted(x['R'] for x in frames)
    resid = [s['res'] for _, s, _ in rides]
    print(f'\nClosure: |R|/Mg median {closure[len(closure) // 2]:.4f}, q90 {closure[int(0.9 * len(closure))]:.4f} over {len(closure)} steps; the residual per ride median {med([abs(r) for r in resid]):.3f} m/s')
    # The references.
    refs = [frame_ref(x) for x in frames]
    refs = [r for r in refs if r]
    if straight:
        refs_f = refs
    else:
        refs_f = refs
    print(f'\nAgainst real drag ({len(refs)} frames; the window\'s per-ride means, then the median over rides):')
    per = {}
    for k, _, w in rides:
        rr = [frame_ref(x) for x in w]
        rr = [r for r in rr if r]
        if rr:
            per[k] = rr
    def ridemean(f):
        out = []
        for rr in per.values():
            xs = [f(r) for r in rr]
            xs = [x for x in xs if x is not None]
            if xs:
                out.append(sum(xs) / len(xs))
        return out
    v = ridemean(lambda r: r['V'])
    print(f'- speed through the water: median {med(v):.2f} m/s ({med(v) * KMH:.1f} km/h) [{q(v, .25):.2f}-{q(v, .75):.2f}]; load / W {med(ridemean(lambda r: r["load"] / r["W"])):.2f}')
    hp = ridemean(lambda r: r['hullP'])
    sp = ridemean(lambda r: r['savP'])
    ratio = ridemean(lambda r: r['hullP'] / r['savP'] if r['savP'] and r['savP'] > 5 else None)
    print(f'- hull pressure + buoyancy along the surface: {med(hp):.1f} N; Savitsky at its own local attack {med(sp):.1f} N; game / Savitsky median {med(ratio):.2f} [{q(ratio, .25):.2f}-{q(ratio, .75):.2f}] (too big above 1.15)')
    ax = ridemean(lambda r: r['axis'] if r['band'] else None)
    top = ridemean(lambda r: r['band'][1] if r['band'] else None)
    lo = ridemean(lambda r: r['band'][0] if r['band'] else None)
    over = ridemean(lambda r: r['axis'] - r['band'][1] if r['band'] else None)
    ex = ridemean(lambda r: r['excess'])
    print(f'- the axis attack (frames in the band\'s speeds, load 0.85-1.15 W; {len(ax)} rides): {med(ax):.1f} deg against the band {med(lo):.1f}-{med(top):.1f}; over the top by median {med(over):+.1f} deg [{q(over, .25):+.1f}..{q(over, .75):+.1f}] (too high above +1); '
          f'the excess pressure drag {med(ex):.1f} N (mean {sum(ex) / len(ex) if ex else float("nan"):.1f})')
    fr_ = ridemean(lambda r: r['fric'])
    it = ridemean(lambda r: r['ittc'])
    fr_r = ridemean(lambda r: r['fric'] / r['ittc'] if r['ittc'] > 1 else None)
    print(f'- friction {med(fr_):.1f} N; ITTC on the game\'s own wetted area {med(it):.1f} N; ratio {med(fr_r):.2f} [{q(fr_r, .25):.2f}-{q(fr_r, .75):.2f}] (too big above 1.3)')
    fi = ridemean(lambda r: r['fins'])
    fir = ridemean(lambda r: r['finref'])
    fi_r = ridemean(lambda r: r['fins'] / r['finref'] if r['finref'] > 0.5 else None)
    print(f'- fins {med(fi):.1f} N; skin-and-form reference {med(fir):.1f} N; ratio {med(fi_r):.2f} (too big above 2, straight only)')
    print(f'- rails {med(ridemean(lambda r: r["rails"])):.1f} N; added mass {med(ridemean(lambda r: r["am"])):.1f} N; radiation {med(ridemean(lambda r: r["rad"])):.1f} N')
    bo = ridemean(lambda r: r['body'])
    print(f'- the water on the body {med(bo):.1f} N [{q(bo, .25):.1f}-{q(bo, .75):.1f}], q90 over rides {q(bo, .9):.1f} N (too big above {"10" if straight else "45"} N)')
    tot = ridemean(lambda r: r['total'] / r['load'] if 5.5 <= r['V'] <= 6.5 and r['load'] > 100 else None)
    print(f'- the hull\'s total / load at vW 5.5-6.5 m/s ({len(tot)} rides): {med(tot):.3f} [{q(tot, .25):.3f}-{q(tot, .75):.3f}] against D\'Ambrosio 0.18-0.21 (too big above 0.24)')
    # By speed, for the trim: the axis attack and the band per 1 m/s bin, frames pooled.
    print('\n| vW bin m/s | frames | axis attack median | local attack | band | hull P+B / Savitsky | total / load | body N |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- |')
    for lo_ in range(2, 13):
        rr = [r for r in refs if lo_ <= r['V'] < lo_ + 1]
        if len(rr) < 20:
            continue
        bb = [r['band'] for r in rr if r['band']]
        print(f'| {lo_}-{lo_ + 1} | {len(rr)} | {med([r["axis"] for r in rr]):.1f} | {med([r["atk"] for r in rr]):.1f} | {(f"{med([b[0] for b in bb]):.1f}-{med([b[1] for b in bb]):.1f}") if bb else "-"} | '
              f'{med([r["hullP"] / r["savP"] for r in rr if r["savP"] and r["savP"] > 5]):.2f} | {med([r["total"] / r["load"] for r in rr if r["load"] > 100]):.3f} | {med([r["body"] for r in rr]):.1f} |')


if __name__ == '__main__':
    b1 = load('b1', 'N')
    b1b = load('b1', 'N2')
    m8 = load('m8', 'N')
    sel = lambda info, f: [k for k, v in info['rides'].items() if f(k[2]) and standing(v)]
    group_read('b1 N, Compress turns, after the release', b1, sel(b1, lambda s: s in ('compress:left', 'compress:right')), 2.0, 5.0, split=2.5)
    group_read('m8 N, his-way turns, after the release', m8, sel(m8, lambda s: s in ('hisway:left', 'hisway:right')), 2.0, 5.0, split=2.5)
    group_read('b1 N, straight (compress:straight + hisway)', b1, sel(b1, lambda s: s in ('compress:straight', 'hisway')), 2.0, 5.0, straight=True)
    group_read('m8 N, straight (hisway + compress:straight)', m8, sel(m8, lambda s: s in ('hisway', 'compress:straight')), 2.0, 5.0, straight=True)
    group_read('b1 N2, Compress turns, after the release (descriptive)', b1b, sel(b1b, lambda s: s in ('compress:left', 'compress:right')), 3.0, 6.0, split=3.5)
