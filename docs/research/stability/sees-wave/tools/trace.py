"""trace.py <file.jsonl> <wave> <script without the arm> <A> <B> <from s> <to s> [step]: two surfers of one wave side by side, A | B: the nose, the body's lean, the board's roll and the water's tilt across the board (deg from the
level, + toward the board's left), the speed through the water, the bar, the push in body weights; then of B how far the trial is in, what it moved upright by, and the steepness now and 0.3 s ahead (`.sees`)."""
import json, sys
F, W, S, A, B, T0, T1 = sys.argv[1:8]; T0, T1 = float(T0), float(T1); STEP = int(sys.argv[8]) if len(sys.argv) > 8 else 6
R = {A: {}, B: {}}; N = {A: {}, B: {}}; E = {}
for l in open(F):
    if f'"script":"{S}:' not in l or f'"wave":{W},' not in l: continue
    d = json.loads(l); a = d['script'].split(':')[3]
    if a not in R: continue
    if d['kind'] == 'f' and d['at'] and 'hd' in d: R[a][round(d['tS'] * 60)] = d
    if d['kind'] == 'summary': E[a] = (d['fellAfterStand'], d['cause'])
for l in open(F + '.sees'):
    w, s, n, *x = l.split()
    if w == W and s.rsplit(':', 1)[0] == S and s.rsplit(':', 1)[1] in N: N[s.rsplit(':', 1)[1]][int(n)] = x
print(S, 'wave', W, {k: v for k, v in E.items()})
print('   t      nose           lean          roll          water         speed         bar          push      | in   by  steep now>then tilt now>then (balance sign)')
for t in range(round(T0 * 60), round(T1 * 60) + 1, STEP):
    a, b = R[A].get(t), R[B].get(t)
    if not a and not b: continue
    g = lambda k, d: '|'.join(f'{r[k]:.{d}f}' if r and r.get(k) is not None else '-' for r in (a, b))
    n = N[B].get(t) or N[A].get(t); print(f"{t / 60:5.2f} {g('hd', 0):>10s} {g('b', 0):>12s} {g('ro', 0):>12s} {g('sx', 0):>12s} {g('vW', 1):>12s} {g('res', 2):>12s} {g('ld', 2):>12s}  | " + (f"{float(n[0]):.2f} {float(n[1]):5.1f} {n[2]:>5s}>{n[3]:<5s} {n[4]:>5s}>{n[5]}" if n else ''))
