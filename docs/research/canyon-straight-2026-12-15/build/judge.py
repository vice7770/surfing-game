# judge.py today.jsonl=straight.jsonl ... : the lines L2 to L4 pair by pair (today's bed and the straight line on the same sea), a row a
# peak, with the design's reader (read.py). L1 is pooled.py's and table.py's, L5 twosided.py's.
#   L2 starts: waves whose first white is within 15 m of the tip, no fewer than today's share
#   L2 pace:   the white's pace along each arm within 15 % of today's, or inside 6 to 9 m/s
#   L2 wide:   waves white over more than 60 m within a second, no larger a share than today's
#   L3:        the height where the wave breaks, at the peak and 40 m along its arms, within 10 % of today's
#   L4:        xi_b no more than 0.05 above today's; the steepest face no more than 3 degrees above
# `same waves`: L3 again over the waves both runs count (first seen within 0.5 s of each other, broken in both): the medians move when a
# wave with few breaking columns is counted on one bed and not on the other.
import sys
from read import summary, PEAKS
ok = lambda b: 'pass' if b else 'MISS'
f1 = lambda v, n=1: ('%.*f' % (n, v)) if v == v else '-'
for arg in sys.argv[1:]:
    a, b = arg.split('=')
    for peak in ('start', 'middle', 'far'):
        T, Tw = summary(a, peak, PEAKS[peak], False); S, Sw = summary(b, peak, PEAKS[peak], False)
        share = lambda s, k: s[k] / s['broke'] if s['broke'] else float('nan')
        starts = share(S, 'start15') >= share(T, 'start15') - 1e-9
        def pace(k):
            t, s = T[k], S[k]
            if not (s == s): return None
            return (6 <= s <= 9) or (t == t and abs(s - t) <= 0.15 * t)
        pm, pp = pace('speed_m'), pace('speed_p')
        wide = share(S, 'wide60') <= share(T, 'wide60') + 1e-9
        within = lambda k: (S[k] != S[k] or T[k] != T[k]) or abs(S[k] - T[k]) <= 0.10 * T[k]
        l4 = (S['xi'] <= T['xi'] + 0.05) and (S['faceMax'] <= T['faceMax'] + 3)
        print('%-9s s%d %-6s | L2 starts %d of %d -> %d of %d %s | pace -x %s -> %s %s, +x %s -> %s %s | wide %d of %d -> %d of %d %s | L3 peak %s -> %s m (%+.0f %%) %s, 40 m along %s -> %s m (%+.0f %%) %s | L4 xi %s -> %s, steepest face %s -> %s %s' % (
            T['swell'], T['seed'], peak, T['start15'], T['broke'], S['start15'], S['broke'], ok(starts),
            f1(T['speed_m']), f1(S['speed_m']), '-' if pm is None else ok(pm), f1(T['speed_p']), f1(S['speed_p']), '-' if pp is None else ok(pp),
            T['wide60'], T['broke'], S['wide60'], S['broke'], ok(wide),
            f1(T['Hpeak'], 2), f1(S['Hpeak'], 2), 100 * (S['Hpeak'] / T['Hpeak'] - 1) if T['Hpeak'] == T['Hpeak'] and S['Hpeak'] == S['Hpeak'] else float('nan'), ok(within('Hpeak')),
            f1(T['H40'], 2), f1(S['H40'], 2), 100 * (S['H40'] / T['H40'] - 1) if T['H40'] == T['H40'] and S['H40'] == S['H40'] else float('nan'), ok(within('H40')),
            f1(T['xi'], 2), f1(S['xi'], 2), f1(T['faceMax']), f1(S['faceMax']), ok(l4)))
        broke = lambda w: [d for d in w if d['n'] >= 8 and 'x0' in d and d.get('Hpeak') == d.get('Hpeak') and d.get('Hpeak') is not None]
        pairs, used = [], set()
        for d in broke(Tw):
            near = [e for e in broke(Sw) if abs(d['t0'] - e['t0']) <= 0.5 and id(e) not in used and abs(d.get('x0', 0) - e.get('x0', 0)) <= 25]
            if near:
                e = min(near, key=lambda e: abs(d['t0'] - e['t0']) + 0.01 * abs(d['x0'] - e['x0'])); used.add(id(e)); pairs.append((d, e))
        if pairs:
            import statistics as st
            mt, ms = st.median(d['Hpeak'] for d, _ in pairs), st.median(e['Hpeak'] for _, e in pairs)
            worst = max(abs(e['Hpeak'] / d['Hpeak'] - 1) for d, e in pairs)
            print('             same waves (%d of %d and %d): peak %.2f -> %.2f m (%+.0f %%), the wave that changed most by %.0f %% %s' % (len(pairs), len(broke(Tw)), len(broke(Sw)), mt, ms, 100 * (ms / mt - 1), 100 * worst, ok(abs(ms / mt - 1) <= 0.10)))
