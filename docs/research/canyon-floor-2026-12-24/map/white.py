"""white.py <run today> <run climb> ...: where the white is, both floors. First, every moment of every tall wave: white that shows ahead of the wave's own running white and is not joined to it yet (from 55 m out seaward), and the furthest white past the start. Second, along the beach: how far out the white first shows, and the front 200 to 190 m out. x is the game's. Env OUTDIR."""
import json, statistics as st, sys
from read import D
from rides import waves, segs
def ahead(p):
    cfg, W, _ = waves(p); xs = cfg['xs']; far = []; total = 0; lowest = 1.1 if cfg['swell'] != 'small' else .8
    print(p)
    for w in W:
        wait = [c[1] for _, L in w for c in L.values() if -225 <= c[0] <= -195 and c[5] < .05]
        if len(wait) < 20 or st.median(wait) < lowest: continue
        lead = None; seconds = wide = 0; at = []
        for t, L in w:
            s = segs(L, xs, near=-55)
            if not s: continue
            if lead is None: lead = max(s, key=lambda q: q[1] - q[0])[1] if s[0][0] > -100 else s[0][1]
            m = min(s, key=lambda q: abs(q[1] - (lead + 3))); lead = max(lead, m[1]) if m[1] >= lead - 10 else lead
            a = [q for q in s if q[0] > lead + 5]; far.append(-min(q[0] for q in s))
            if a: seconds += .5; wide = max(wide, max(q[1] - q[0] + 5 for q in a)); at.append(f"{t:.0f} s at x {-a[0][0]}, its own white at x {-lead}")
        total += 1
        if seconds: print(f"  the wave of {w[0][0]:.0f} s, {st.median(wait):.2f} m: white ahead for {seconds} s, {wide} m wide at most ({at[0]})")
    print(f"  {total} waves; furthest white past the start: x {max(far) if far else None}")
def first(p):
    seen, out = {}, {}
    for line in open(D + p + '.jsonl'):
        d = json.loads(line)
        if d['kind'] == 'config': xs = d['xs']
        if d['kind'] != 'line': continue
        for i, cs in enumerate(d['cols']):
            for c in cs:
                if -230 <= c[0] <= -60 and c[1] > .5: seen.setdefault(i, []).append((d['t'], c[0], c[1], c[3], c[5]))
    for i, r in seen.items():
        r.sort(); tracks = []
        for v in r:
            for T in tracks:
                if 0 < v[0] - T[-1][0] <= 1.1 and -1 <= v[1] - T[-1][1] <= 9: T.append(v); break
            else: tracks.append([v])
        for T in tracks:
            h = [v[2] for v in T if -210 <= v[1] <= -190]
            if len(h) < 3 or st.median(h) < 1.1: continue
            w = next((v for v in T if v[4] >= .3), None); f = [v[3] for v in T if -200 <= v[1] <= -190]
            if w and f: out.setdefault(-xs[i], []).append((w[1], st.median(f)))
    return out
pairs = list(zip(sys.argv[1::2], sys.argv[2::2]))
for a, b in pairs: ahead(a); ahead(b)
for a, b in pairs:
    A, B = first(a), first(b); print(f"\n{a} -> {b}: waves of 1.1 m and more 200 m out")
    for lo, hi in ((110, 160), (95, 109), (60, 94), (30, 59), (0, 29), (-40, -1)):
        p, q = ([v for x, r in O.items() if lo <= x <= hi for v in r] for O in (A, B))
        if p and q: print(f"  x {lo:4d} to {hi:4d}: the white starts {-st.median(v[0] for v in p):.0f} -> {-st.median(v[0] for v in q):.0f} m out; front {st.median(v[1] for v in p):.1f} -> {st.median(v[1] for v in q):.1f} deg ({len(p)}, {len(q)} columns and waves)")
