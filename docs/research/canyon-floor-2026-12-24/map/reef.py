"""reef.py <run today> <run climb> ...: what each wave does on the reef, both floors: over the reef's length (x 55 to -45), just ahead of the end of its running white: its height, its steepest front (a 2 m chord, as the reef's design measured it), and the breaking's power at that end. Waves paired by their clock. Env OUTDIR."""
import statistics as st, sys
from rides import run, waves
def reef(p):
    cfg, W, energy = waves(p); xs = cfg['xs']; out = []
    for w in W:
        near = [(abs(L[i][0] + 200), t - (L[i][0] + 200) / 5.0) for t, L in w for i in L if xs[i] == -105]
        d, q = run(w, xs, 1)
        if not near or not q: continue
        on = [e for e in q if -55 <= e[1] <= 45 and e[2] == e[2] and e[5] == e[5]]
        if len(on) < 8: continue
        out.append((min(near)[1], st.median(e[2] for e in on), st.median(e[5] for e in on), max(e[5] for e in on), st.median([e[4] for e in on if e[4] == e[4]] or [float('nan')])))
    return cfg, out, energy
rows = {}
for a, b in zip(sys.argv[1::2], sys.argv[2::2]):
    (c, A, ea), (_, B, eb) = reef(a), reef(b); print(f"\n{c['swell']} sea {c['seed']}: clock s | height m | front, middle on the reef, deg | steepest, deg | power kW/m; today -> climb")
    for v in A:
        u = min(B, key=lambda q: abs(q[0] - v[0]), default=None)
        if u is None or abs(u[0] - v[0]) > 2.5: print(f"  {v[0]:5.1f}  only today"); continue
        print(f"  {v[0]:5.1f} | {v[1]:.2f} -> {u[1]:.2f} | {v[2]:.0f} -> {u[2]:.0f} | {v[3]:.0f} -> {u[3]:.0f} | {v[4]:.1f} -> {u[4]:.1f}")
        if v[1] >= .9: rows.setdefault(c['swell'], []).append((v, u))
    print('  energy past the line, kW a metre: ' + '; '.join(f"{-m:.0f} m {x[0]} -> {y[0]}" for m, x, y in zip(ea['marks'], ea['flux'], eb['flux']) if -m in (240, 200, 170, 150, 130, 110, 70)))
for size, R in rows.items():
    d = [100 * (u[1] / v[1] - 1) for v, u in R]; f = [u[2] - v[2] for v, u in R]; s = [u[3] - v[3] for v, u in R]
    print(f"\n{size}, {len(R)} waves of 0.9 m and more on the reef: height {st.mean(d):+.1f} % (from {min(d):+.0f} to {max(d):+.0f}), front {st.median(v[2] for v, _ in R):.0f} -> {st.median(u[2] for _, u in R):.0f} deg (by wave {st.mean(f):+.1f}), steepest {st.median(v[3] for v, _ in R):.0f} -> {st.median(u[3] for _, u in R):.0f} deg (by wave {st.mean(s):+.1f})")
