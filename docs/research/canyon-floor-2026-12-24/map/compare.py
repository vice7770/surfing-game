"""compare.py <run today> <run climb> ...: both floors side by side, by the straight map's own readers: the bend of the line by distance, and wave by wave the white's start, its run, whether it meets the reef, white in a second place, and heights.
A screen's x is the design's: the game's with its sign changed. Env OUTDIR: the folder of the recordings."""
import json, statistics as st, sys
from edge import PLACES, T, ends
from read import D, M, P, follow
from rides import run, segs, waves
def bends(p):
    got = {}; xs = None
    for line in open(D + p + '.jsonl'):
        d = json.loads(line)
        if d['kind'] == 'config': xs = d['xs']
        if d['kind'] != 'line': continue
        cols = d['cols']; seen = set()
        for i0 in (len(xs) // 2 + 20, 20, len(xs) // 2, len(xs) - 8):
            for c in cols[i0]:
                if c[0] > -25 or c[0] < -230 or c[1] < 0.5: continue
                L = follow(cols, i0, c); key = (min(L), round(L[min(L)][0]))
                if key in seen or len(L) < 0.7 * len(xs): continue
                seen.add(key); z = [v[0] for v in L.values()]; got.setdefault(20 * round(-st.median(z) / 20), []).append(max(z) - min(z))
    return got
def look(p):
    cfg, W, _ = waves(p); xs = cfg['xs']; big = cfg['swell'] == 'big'; out = []
    for w in W:
        wait = [c[1] for _, L in w for c in L.values() if -225 <= c[0] <= -195 and c[5] < 0.05]
        if len(wait) < 20: continue   # it was already past the start when the recording began
        d, q = run(w, xs, 1); q = q if d >= 10 else None
        # white in two places at once: runs of white columns with 10 m and more between them, seaward of 55 m out (nearer it is the shore break), s; and how far ahead of the run's own end (toward the way it runs) the furthest piece starts, m
        two = ahead = 0; mine = {t: x for t, x, *_ in q} if q else {}
        for t, L in w:
            s = segs(L, xs, near=-55); two += .5 * (len(s) >= 2)
            if t in mine: ahead = max([ahead] + [a - mine[t] for a, _ in s if a > mine[t] + 5])
        e = [v for v in ends(w, xs) if -58 <= v[1] <= 48]; past = {}
        for X in PLACES:
            near = [(v[2] + 150 - (v[1] + 55) * T) for v in e if abs(v[1] + X) <= 6]
            if near: past[X] = M(near)
        on = M([v[3] for v in e]) if e else float('nan'); whole = len(past) == 4
        # when its crest is 200 m out at the surfer's x 105 (the design's -105): the wave's own clock, to pair the floors
        near = [(abs(L[i][0] + 200), t - (L[i][0] + 200) / 5.0) for t, L in w for i in L if xs[i] == -105]; at = min(near)[1] if near else w[0][0]
        out.append(dict(at=at, wait=M(wait), start=-q[0][1] if q else None, ran=d if q else 0, pace=d / max(.5, q[-1][0] - q[0][0]) if q else 0,
                        two=two, ahead=ahead, on=on, past=past, whole=whole, passes=whole and all(-.5 <= v <= 10.5 for v in past.values()), counts=whole and on >= (1.4 if big else .9), last=-M([c[0] for c in w[-1][1].values()])))
    return cfg, out
def say(v):
    if v is None: return 'not there'
    s = f"starts at x {v['start']:.0f}, ran {v['ran']:3.0f} m at {v['pace']:.1f} m/s" if v['start'] is not None else 'no white'
    reef = '/'.join(f"{v['past'][X]:+.0f}" if X in v['past'] else '-' for X in PLACES)
    return f"{v['wait']:.2f} m, {s}, two places {v['two']:.1f} s (ahead {v['ahead']:.0f} m), on the reef {v['on']:.2f} m, past its edge {reef}: {'meets' if v['passes'] else 'misses' if v['whole'] else 'not seen whole'}; last seen {v['last']:.0f} m out"
if __name__ == '__main__':
    for a, b in zip(sys.argv[1::2], sys.argv[2::2]):
        (ca, A), (cb, B) = look(a), look(b); assert ca.get('floor') == 'today' and cb.get('floor') == 'climb' and (ca['swell'], ca['seed']) == (cb['swell'], cb['seed'])
        X, Y = bends(a), bends(b); print(f"\n== {ca['swell']} sea {ca['seed']}: today | climb\n   bend of the whole line, middle/nine in ten, m: " + '; '.join(f"{m} m out {M(X[m]):.0f}/{P(X[m], .9):.0f} | {M(Y[m]):.0f}/{P(Y[m], .9):.0f}" for m in (200, 160, 120, 100, 80, 60) if m in X and m in Y))
        for v in A:
            near = [u for u in B if abs(u['at'] - v['at']) <= 2.5]; u = min(near, key=lambda q: abs(q['at'] - v['at'])) if near else None
            print(f"   {v['at']:5.1f} s today: {say(v)}\n           climb: {say(u)}")
        n = lambda V: f"{sum(v['passes'] and v['counts'] for v in V)} of {sum(v['counts'] for v in V)}"; print(f"   waves that count and meet the reef: {n(A)} | {n(B)}")
