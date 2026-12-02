"""3.8h explore (this round's rows): the water's force on the rider's body against the body's lean, on the standing frames
of the turns (tall, Compress, Crouch; left and right) from tS 1.0 to the fall less 0.25 s (the fall's own splash left out).
|Frw| (N), its share of frames over 20 N, and its component along the level track (N, - braking), binned by |bank| (deg)
and by the stance's depth (o.dep, m)."""
import math, os, statistics as st, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, side_of, stance_of, standing
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
for run in ('bl', 'b1'):
    rides, labels, _ = load_run(f'{S}/38h/runs/{run}')
    bins = {}
    for key, frames in rides.items():
        if side_of(key) == 0 or stance_of(key) not in ('none', 'compress', 'crouch'):
            continue
        lab = labels.get(key)
        if not lab or not lab['stood']:
            continue
        end = (lab['fellAt'] - 0.25) if lab['fell'] else 99
        for fr in standing(frames):
            if 'Frw' not in fr or fr['tS'] < 1.0 or fr['tS'] > end:
                continue
            u = [fr['vb'][i] - fr['w'][i] for i in range(3)]
            n = math.hypot(u[0], u[2])
            e = (u[0] / n, u[2] / n) if n > 1e-6 else (0, 0)
            f = math.sqrt(sum(x * x for x in fr['Frw']))
            along = fr["Frw"][0] * e[0] + fr["Frw"][2] * e[1]
            b = abs(fr['bank'])
            k = (('tall' if stance_of(key) == 'none' else 'deep'), min(int(b // 10) * 10, 60))
            bins.setdefault(k, []).append((f, along, fr['vW']))
    print(f'== {run}: standing turn frames tS 1.0 to the fall - 0.25 s')
    for k in sorted(bins):
        xs = bins[k]
        print(f'  {k[0]} |bank| [{k[1]:2d},{k[1] + 10:2d}) n {len(xs):5d}: |Frw| > 20 N on {sum(1 for x in xs if x[0] > 20) / len(xs):5.3f} of frames; mean |Frw| {st.mean(x[0] for x in xs):6.1f} N;'
              f' mean along the track {st.mean(x[1] for x in xs):+6.1f} N; q90 |Frw| {sorted(x[0] for x in xs)[int(0.9 * len(xs))]:6.1f}; vW median {st.median(x[2] for x in xs):4.1f}')
