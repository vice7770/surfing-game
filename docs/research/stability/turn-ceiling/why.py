"""Why a turn on a wave pulls more than on level water at the same roll: python3 why.py <regular expression on the ride's name> <rides.jsonl> …   (stored rides, or the rows of waves.ts)
The push of the water is square to the deck, so its sideways part is tan(roll) x its upward part, and the upward part is the weight plus what bends the path upward:
   path pull = tan(roll) x (1 + lift),  lift = the board's upward acceleration, g;   nose pull = path pull + speed x how fast the board slips further out.
Each piece is measured by itself in the low turn, over its best 0.5 s (by the nose's pull) and its best 0.96 s (by the way round); nothing is fitted.
Middle over a wave's rides, then over waves; "explained" is the share of the scatter of the pull between rides that the sum without any fit accounts for (1 - left over / all)."""
import json, re, sys
import numpy as np
G, out, pat = 9.81, [], re.compile(sys.argv[1])
def explained(y, told): return 1 - np.sum((y - told - np.mean(y - told))**2) / np.sum((y - np.mean(y))**2)
for f in sys.argv[2:]:
    c = None
    for l in open(f):
        r = json.loads(l)
        if r.get('kind') == 'sea' and 'columns' in r: c = {k: i for i, k in enumerate(r['columns'])}
        if r.get('kind') != 'ride' or not r.get('rows') or not pat.search(r['name']): continue
        a = np.array([[np.nan if x is None else x for x in q[:27]] for q in r['rows']], float)
        if c:
            a = a[a[:, 0] >= .85]; k = lambda n: a[:, c[n]]
            if len(a) < 72: continue
            t, head, v, roll, load, vy, path, slip = k('t'), k('round'), k('ground'), np.radians(k('roll')), k('load'), np.gradient(k('height'), k('t')), k('path'), np.radians(k('slip')); since = t
        else:
            a = a[a[:, 1] == 3]
            if len(a) < 72: continue
            t, (qx, qy, qz, qw) = a[:, 0], a[:, 5:9].T; since = t - t[0]
            head = np.degrees(np.unwrap(np.arctan2(2 * (qx * qz + qw * qy), 1 - 2 * (qx**2 + qy**2)))); v = np.hypot(a[:, 9], a[:, 11]); vy = a[:, 10]; load = a[:, 25]
            roll = np.arcsin(np.clip(-2 * (qx * qy + qw * qz), -1, 1)); way = np.unwrap(np.arctan2(a[:, 9], a[:, 11])); path = np.gradient(way, t) * v / G
            slip = way - np.radians(head); slip -= 2 * np.pi * np.round(np.median(slip) / (2 * np.pi))
        d = head[58:] - head[:-58]; n = min(len(d), 180); i = int(np.argmax(np.abs(d[:n]))); s = np.sign(d[i])
        if s * d[i] < 25: continue
        roll, path, slip = s * roll, s * path, s * slip
        smooth = lambda x, n: np.convolve(np.pad(x, n // 2, 'edge'), np.ones(n) / n, 'valid')
        lift = np.gradient(smooth(vy, 7), t) / G; nose = s * np.radians(np.gradient(head, t)) * v / G; out_ = np.gradient(-slip, t) * v / G
        # The best half second lies within the low turn: from half a second before the best 0.96 s to its end.
        lo = max(0, i - 30); hi = min(len(t) - 31, i + 58)
        j = lo + int(np.argmax([np.nanmean(nose[q:q + 31]) for q in range(lo, hi)])); m = lo + int(np.argmax(roll[lo:i + 59]))
        def over(w): return [np.nanmean(nose[w]), np.nanmean(path[w]), np.mean(out_[w]), np.mean(np.tan(roll[w])), np.mean((np.tan(roll) * (1 + lift))[w]), np.mean(lift[w]), np.degrees(np.mean(roll[w])), np.mean(v[w])]
        out.append((f.split('/')[-1], r['wave'], [s * d[i], np.degrees(roll[m]), lift[m], vy[i], vy[i + 58], since[i], r.get('fell') is not None] + over(slice(j, j + 31)) + over(slice(i, i + 59))))
waves = {}
for f, w, q in out: waves.setdefault((f, w), []).append(q)
if waves:
    P = np.array([np.median(np.array(x, float), 0) for x in waves.values()]); m = np.median(P, 0); lo, hi = np.percentile(P, 25, 0), np.percentile(P, 75, 0); q = np.array([x[2] for x in out], float)
    print(f"{len(waves)} waves, {len(out)} rides: {m[0]:.0f} deg round in 0.96 s; largest roll {m[1]:.0f} ({lo[1]:.0f}-{hi[1]:.0f}), lift at that moment {m[2]:+.2f} g; the board's up speed {m[3]:+.1f} -> {m[4]:+.1f} m/s over the 0.96 s")
    for word, b in (('best 0.5 s ', 7), ('best 0.96 s', 15)):
        print(f"  {word}: {m[b + 7]:.1f} m/s, nose pull {m[b]:.2f} g ({lo[b]:.2f}-{hi[b]:.2f}) = path {m[b + 1]:.2f} + slipping out {m[b + 2]:+.2f} | roll {m[b + 6]:.0f}, tan(roll) {m[b + 3]:.2f}, x(1+lift) {m[b + 4]:.2f}, lift {m[b + 5]:+.2f} g ({lo[b + 5]:+.2f} to {hi[b + 5]:+.2f}, most of a wave {np.max(P[:, b + 5]):+.2f})")
        e = lambda y, x: explained(q[:, y], x)
        print(f"     scatter explained ({len(q)} rides): path pull by tan(roll) {e(b + 1, q[:, b + 3]):.2f}, with the lift {e(b + 1, q[:, b + 4]):.2f}; nose pull by tan(roll) {e(b, q[:, b + 3]):.2f}, with the lift {e(b, q[:, b + 4]):.2f}, with lift and slipping {e(b, q[:, b + 4] + q[:, b + 2]):.2f}; left over (path - told) {np.mean(q[:, b + 1] - q[:, b + 4]):+.2f} +- {np.std(q[:, b + 1] - q[:, b + 4]):.2f} g")
