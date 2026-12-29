"""linear.py <recording> <period s> : the same floor under a small wave, by the plain long-wave equations (linear shallow water, staggered grid, 1 m), written apart from the game's solver.
No steepening, no breaking, no wall: only what the depth does to a straight wave's line (refraction, and the crest evening itself out sideways). Lead of the crest over the reef against x 10, m.
With `lift` metres added to every depth: the depth a wave of that height above still water runs on, sqrt(g (h + H)).
"""
import json, sys
import numpy as np
rec = json.load(open(sys.argv[1] + '.json')); T = float(sys.argv[2]); lift = float(sys.argv[3]) if len(sys.argv) > 3 else 0
h = np.maximum(np.array(rec['still']).reshape(rec['d'], rec['w']), .25) + lift; g = 9.81; d, w = h.shape; dt = .5 / np.sqrt(2 * g * h.max())
e = np.zeros((d, w)); u = np.zeros((d, w + 1)); v = np.zeros((d + 1, w)); hu = np.zeros((d, w + 1)); hu[:, 1:-1] = (h[:, 1:] + h[:, :-1]) / 2; hv = np.zeros((d + 1, w)); hv[1:-1] = (h[1:] + h[:-1]) / 2; hv[0] = h[0]
sponge = np.ones(d); n = 45; sponge[-n:] = np.exp(-(np.linspace(0, 1, n) ** 2) * .12); c0 = np.sqrt(g * h[0].mean()); lanes = [x - rec['x0'] for x in (10, 30, 40, 45, 50, 55, 60, 70, 90)]; out = {}; line = {}
steps = int(6 * T / dt)
for k in range(steps):
    t = k * dt; u[:, 1:-1] -= dt * g * (e[:, 1:] - e[:, :-1]); v[1:-1] -= dt * g * (e[1:] - e[:-1])
    ramp = min(1, t / T); v[0] = (2 * ramp * np.sin(2 * np.pi * t / T) - e[0]) * np.sqrt(g / h[0]); u *= sponge[:, None]; v[1:] *= sponge[:, None]
    e -= dt * ((hu[:, 1:] * u[:, 1:] - hu[:, :-1] * u[:, :-1]) + (hv[1:] * v[1:] - hv[:-1] * v[:-1])); e *= sponge[:, None]
    if k % 10 == 0 and t > 4 * T:
        z = []
        for x in range(w):
            q = e[60:225, x]; p = [i for i in range(1, len(q) - 1) if q[i] >= q[i - 1] and q[i] > q[i + 1] and q[i] > .5]; z.append([rec['z0'] + 60 + i - .5 * (q[i + 1] - q[i - 1]) / (q[i + 1] - 2 * q[i] + q[i - 1]) for i in p])
        for c in z[lanes[0]]:
            b = 5 * round(c / 5)
            if abs(c - b) < .35 and -170 <= b <= -110:
                near = [min(z[x], key=lambda q: abs(q - c)) - c if z[x] else np.nan for x in lanes]; line.setdefault(b, near)
print(f"{sys.argv[1].split('/')[-1]}, period {T} s, {lift} m added: lead against x 10, m, by where the crest is at x 10"); print('        x ' + ' '.join(f'{x + rec["x0"]:6d}' for x in lanes))
for b in sorted(line): print(f'  z {b:5d}  ' + ' '.join(f'{q:6.1f}' for q in line[b]))
