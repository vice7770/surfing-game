"""What the old law misses of the board's roll on the repaired hull, before and after adding what the hull itself says it does more.
  hullmiss.py <folder> <run> <run> ...      <folder>/hull/<run>.f32 from hullstep.ts, <folder>/one/<run>.f32 from onestep.ts (TOP=10.5)
rad/s2, + into the lean, the mean and in brackets the median size. `plant`: the more force answered by the plant of the balance's picture. `game`: by what the game's own board did when pushed (kick.ts, at 31 to 40 degrees of lean)."""
import sys
import numpy as np
C = ['ride', 'k', 'off', 'dN', 'dY', 'dK', 'a1', 'a3', 'a4', 'a5', 'trim', 'y', 'tn', 'to', 'sn', 'so', 'Kn', 'Ko']
ONE = ['ride', 'k', 't'] + [f'x{i}' for i in range(10)] + ['u0', 'u1', 'v', 'depth', 'rail', 'tilt', 'load', 'press'] + [f'{a}{i}' for a in 'nwy' for i in range(10)]
# What 10 N m of yaw, 30 N of side force and 10 N m of roll moment did in a tick to roll rate, lean rate and turn, at 8 and at 10 m/s.
GAME = {'Mid': ([[-.79, -.69, 5.75], [.15, -1.71, .32], [3.05, 2.21, -.58]], [[-1.01, -2.17, 6.22], [.14, -2.75, .89], [3.48, 3.40, -.64]]),
        'Crouch': ([[-.72, -1.87, 6.18], [.06, -3.43, 1.06], [3.58, 2.92, -.77]], [[-.95, -2.16, 6.22], [0, -3.07, 1.38], [3.40, 3.03, -.68]]),
        'Low': ([[-.69, -1.84, 6.34], [0, -3.05, 1.41], [3.56, 2.75, -.84]], [[-.93, -2.54, 6.91], [-.17, -3.09, 1.81], [3.51, 2.90, -.78]])}
H, A = [], []
for i, run in enumerate(sys.argv[2:]):
    h = np.fromfile(f'{sys.argv[1]}/hull/{run}.f32', dtype=np.float32).reshape(-1, len(C)); a = np.fromfile(f'{sys.argv[1]}/one/{run}.f32', dtype=np.float32).reshape(-1, len(ONE))
    at = {(int(r), int(k)): j for j, (r, k) in enumerate(a[:, :2])}; j = np.array([at.get((int(r), int(k)), -1) for r, k in h[:, :2]]); h = h[j >= 0].astype(float); a = a[j[j >= 0]].astype(float); h[:, 0] += 1e4 * i; H.append(h); A.append(a)
h, a = np.concatenate(H), np.concatenate(A); c = lambda n: a[:, ONE.index(n)]
side = np.where(c('x2') < 0, -1, 1); lean = np.abs(np.degrees(c('x2'))); v = c('v'); d = c('depth')
miss = np.stack([(c(f'y{i}') - c(f'w{i}')) * 60 * side for i in (1, 3, 4)], 1); plant = h[:, 6:9] * 60 * side[:, None]; push = h[:, 3:6] * side[:, None] / np.array([10, 30, 10])
ok = (h[:, 2] < .05) & np.isfinite(miss).all(1) & np.isfinite(plant).all(1); first = {r: c('t')[h[:, 0] == r].min() for r in np.unique(h[:, 0])}; since = c('t') - np.array([first[r] for r in h[:, 0]])
show = lambda x: f'{np.mean(np.clip(x, -60, 60)):6.1f} ({np.median(np.abs(x)):4.1f})'
print(len(a), 'ticks,', int((~ok).sum()), 'left out: the hull was not found within 5 % of the load and the balance')
for l0, l1 in ((0, 18), (18, 28), (28, 50)):
    for stance, q in (('Mid', d < .07), ('Crouch', np.abs(d - .195) < .05), ('Low', d > .26)):
        for v0, v1 in ((5, 7), (7, 8), (8, 9), (9, 9.7), (9.7, 10.45), (10.45, 20)):
            z = ok & q & (v >= v0) & (v < v1) & (lean >= l0) & (lean < l1)
            if z.sum() < 25: continue
            k = np.clip((v[z] - 8) / 2, 0, 1)[:, None, None]; game = np.einsum('nij,nj->ni', np.array(GAME[stance][0]) * (1 - k) + np.array(GAME[stance][1]) * k, push[z])
            print(f'{l0}-{l1} deg {stance:6s} {v0}-{v1} m/s n {z.sum():4d} | ' + ' | '.join(f'{n} {show(miss[z, i])}, plant {show(miss[z, i] - plant[z, i])}, game {show(miss[z, i] - game[:, i])}' for i, n in enumerate(('roll', 'lean', 'turn'))))
for t0, t1 in ((0, 1), (1, 2), (2, 99)):
    for l0, l1 in ((0, 18), (18, 50)):
        z = ok & (since >= t0) & (since < t1) & (lean >= l0) & (lean < l1)
        if z.sum() >= 25: print(f'{t0}-{t1} s after the stand, {l0}-{l1} deg, n {z.sum()}: roll {show(miss[z, 0])}, plant {show(miss[z, 0] - plant[z, 0])}')
