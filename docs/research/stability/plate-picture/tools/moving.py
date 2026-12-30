"""What is left of the miss of the board's roll after the hull's own word is added, split by what the board does at that tick.
  moving.py <folder> <run> <run> ...      runs/<run> from ride.ts, hull/<run>.f32 from hullstep.ts, one/<run>.f32 from onestep.ts (TOP=10.5), water/<run>.f32 from watersample.ts
Lean 28 to 50 degrees. rad/s2, + into the lean. `corr`: over all ticks, and inside a ride (each ride's own mean taken out). Then the quarters of the ticks by that number, and what is left in each."""
import json, sys
import numpy as np
HULL = ['ride', 'k', 'off', 'dN', 'dY', 'dK', 'a1', 'a3', 'a4', 'a5', 'trim', 'y', 'tn', 'to', 'sn', 'so', 'Kn', 'Ko']
ONE = ['ride', 'k', 't'] + [f'x{i}' for i in range(10)] + ['u0', 'u1', 'v', 'depth', 'rail', 'tilt', 'load', 'press'] + [f'{a}{i}' for a in 'nwy' for i in range(10)]
WATER = ['ride', 'k', 'gap', 'nx', 'ny', 'nz', 'fx', 'fy', 'fz']
folder, R = sys.argv[1], []
def turned(q, v):
    t = 2 * np.cross(q[:, :3], v); return v + q[:, 3:] * t + np.cross(q[:, :3], t)
for s, run in enumerate(sys.argv[2:]):
    lines = [json.loads(l) for l in open(f'{folder}/runs/{run}.jsonl')]; C = lines[0]['columns']; read = lambda part, n: np.fromfile(f'{folder}/{part}/{run}.f32', dtype=np.float32).reshape(-1, n).astype(float)
    M, h, a, w = read('runs', len(C)), read('hull', len(HULL)), read('one', len(ONE)), read('water', len(WATER)); at = {(int(r), int(k)): j for j, (r, k) in enumerate(a[:, :2])}
    for i, l in enumerate([l for l in lines if l['kind'] == 'ride']):
        hi = h[h[:, 0] == i + 1]; wi = w[w[:, 0] == i + 1]; hi = hi[[(i + 1, int(k)) in at for k in hi[:, 1]]]
        if not len(hi) or not len(wi): continue
        k = hi[:, 1].astype(int); ai = a[[at[i + 1, j] for j in k]]; rows = M[l['at']:l['at'] + l['count']]; c = lambda n: rows[:, C.index(n)]; o = lambda n: ai[:, ONE.index(n)]
        side = np.where(o('x2') < 0, -1, 1); W = np.full((len(rows), len(WATER)), np.nan); W[wi[:, 1].astype(int)] = wi; up = W[:, 3:6]
        nose = turned(np.stack([c('qx'), c('qy'), c('qz'), c('qw')], 1), np.tile([0., 0, 1], (len(rows), 1))); trim = np.degrees(np.arcsin(np.clip((nose * up).sum(1), -1, 1))); rate = lambda x: np.gradient(x) * 60
        light = np.nonzero(c('fy') < 150)[0]; since = np.array([(j - light[light <= j].max()) / 60 if (light <= j).any() else 9. for j in k])
        R.append({'ride': np.full(len(k), 100 * s + i), 'off': hi[:, 2], 'miss': (o('y1') - o('w1')) * 60 * side, 'word': hi[:, 6] * 60 * side, 'v': c('forward')[k], 'depth': o('depth'), 'lean': np.abs(np.degrees(o('x2'))), 'heave, m/s': rate(W[:, 2])[k],
                  'nose up rate': rate(trim)[k], 'roll rate': np.degrees(o('x1')) * side, 'yaw rate': np.degrees(o('x4')) * side, 'since light, s': since, 'press, N': c('fy')[k], 'trim off': trim[k] - np.degrees(hi[:, 12])})
X = {n: np.concatenate([r[n] for r in R]) for n in R[0]}; left = np.clip(X['miss'] - X['word'], -60, 60); good = (X['off'] < .05) & np.isfinite(left) & np.isfinite(X['heave, m/s']) & (X['lean'] >= 28) & (X['lean'] < 50)
print('ticks after a moment under 150 N within a second:', int((X['since light, s'][good] < 1).sum()), 'of', int(good.sum()))
corr = lambda a, b: np.corrcoef(a, b)[0, 1] if a.std() > 1e-9 else float('nan')
for stance, d in (('Mid', X['depth'] < .07), ('Crouch', np.abs(X['depth'] - .195) < .05), ('Low', X['depth'] > .26)):
    for v0, v1 in ((7, 9), (9, 10.45)):
        z = good & d & (X['v'] >= v0) & (X['v'] < v1); y = left[z]; ids = X['ride'][z]; own = lambda x: x - np.array([x[ids == r].mean() for r in ids])
        print(f'== {stance} {v0}-{v1} m/s, {z.sum()} ticks, {len(set(ids))} rides: old law {np.clip(X["miss"][z], -60, 60).mean():.1f}, the hull says {X["word"][z].mean():.1f}, left {y.mean():.1f}')
        for n in ('heave, m/s', 'nose up rate', 'roll rate', 'yaw rate', 'press, N', 'trim off', 'lean'):
            x = X[n][z]; e = np.quantile(x, [0, .25, .5, .75, 1])
            print(f'  {n:13s} corr {corr(x, y):5.2f}, inside a ride {corr(own(x), own(y)):5.2f} | ' + ' '.join(f'{t:8.2f}' for t in e) + ' | left ' + ' '.join(f'{y[(x >= e[j]) & (x <= e[j + 1])].mean():5.1f}' for j in range(4)))
