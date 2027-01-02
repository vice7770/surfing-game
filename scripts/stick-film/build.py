"""From the files of a clip, or from one of our rides, to recon.json: 30 rows a second, metres and metres a second, `null` = not known.
   build.py clip <folder> <out.json> [from] [to]
   build.py ours <ride.json> <loads.json> <out.json> <from s> <to s>      (s after the stand)"""
import json
import os
import sys

import numpy as np

import reckon as R

def num(v, d=3):
    return None if v is None or not np.isfinite(v) else round(float(v), d)


def cubic(tk, yk, t):
    """A smooth curve through the points (Catmull and Rom), no value outside or across a hole."""
    tk, yk = np.asarray(tk, float), np.asarray(yk, float)
    ok = np.isfinite(yk)
    tk, yk = tk[ok], yk[ok]
    if len(tk) < 2:
        return np.full(len(t), np.nan)
    m = np.gradient(yk, tk) if len(tk) > 2 else np.full(2, (yk[1] - yk[0]) / (tk[1] - tk[0]))
    i = np.clip(np.searchsorted(tk, t) - 1, 0, len(tk) - 2)
    h = tk[i + 1] - tk[i]
    u = np.clip((t - tk[i]) / h, 0, 1)
    y = (2 * u ** 3 - 3 * u ** 2 + 1) * yk[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (3 * u ** 2 - 2 * u ** 3) * yk[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]
    y[(t < tk[0] - 0.02) | (t > tk[-1] + 0.11) | (h > R.HOLE)] = np.nan      # the last place stands for a tenth of a second more
    return y


def stand(p, wide):
    """The feet stand on the board: it keeps its angle and its nose's side, moves under the ankles, and its tail reaches at least under the rear foot.
    What is left over (at most the readers' error) the ankles move themselves."""
    if 'boardNose' not in p or 'boardTail' not in p:
        return
    feet = [k for k in ('ankleF', 'ankleR') if k in p]
    if not feet:
        return
    n, t = np.array(p['boardNose'][:2]), np.array(p['boardTail'][:2])
    L = np.linalg.norm(n - t)
    if L < 0.05:
        return
    u = (n - t) / L
    v = np.array([-u[1], u[0]]) * (1 if u[0] >= 0 else -1)                    # across the board, the upper side
    A = np.array([p[k][:2] for k in feet])
    side = (A - t) @ v
    half = 0.3 * wide                                                       # seen from above or below the feet may stand anywhere across it
    off = side.mean() - 0.07
    move = v * (off - np.clip(off, -half, half))
    n, t = n + move, t + move
    al = (A - t) @ u
    slide = min(0, al.min() - 0.06 * L) * 0.5 + max(0, al.max() - 0.8 * L) * 0.5   # half by moving the board, half by its length
    n, t = n + u * slide, t + u * slide
    al = (A - t) @ u
    t = t + u * min(0, al.min() - 0.06 * L)
    n = n + u * max(0, al.max() - 0.86 * L)
    p['boardNose'][:2], p['boardTail'][:2] = [num(q) for q in n], [num(q) for q in t]
    for k, a in zip(feet, A):
        s = (a - t) @ v - 0.07
        d = np.clip(s - np.clip(s, -half, half), -0.25, 0.25)
        p[k][:2] = [num(q) for q in a - v * d]


def from_clip(folder, a=None, b=None):
    clip = R.load_clip(folder)
    r = R.reckon(clip, a, b)
    h = r.pop('hidden')
    T, tb, tv, at = r['t'], h['tb'], h['tv'], h['at']
    fl = np.isfinite(h['footLine'])
    foot = np.interp(T, T[fl], h['footLine'][fl])
    # every point against the surfer's middle, so that the smooth way carries them and the limbs keep their own movement
    P = h['pts']
    Y = {j: (at(foot, tb) - P[j][:, 1]) / h['sb'] for j in R.JOINTS}
    ok = np.isfinite(r['X'])
    midX = np.interp(tb, T[ok], r['X'][ok])
    midY = np.nanmean([Y[j] for j in R.MIDDLE], axis=0)
    yAll = R.fit(tb, midY, T, 0.15)[0]
    yAll = np.where(np.isfinite(yAll), yAll, cubic(tb, midY, T))      # where the pictures read stand far apart
    yk = np.isfinite(yAll)
    yAt = np.interp(tb, T[yk], yAll[yk])
    near = np.argmin(np.abs(T[:, None] - tb[None, :]), axis=1)
    nearV = np.argmin(np.abs(T[:, None] - tv[None, :]), axis=1)
    J = {}
    for j in R.JOINTS:
        J[j] = np.stack([cubic(tb, P[j][:, 0] - midX, T) + r['X'], cubic(tb, Y[j] - yAt, T) + yAll, np.nan_to_num(P[j][near, 2], nan=1)], 1)
    lines = {}
    for k, X, V in (('crest', h['crestX'], h['crestY']), ('foot', h['footX'], h['footY'])):
        lines[k] = (np.stack([R.lerp(tv, X[:, i], T) for i in range(X.shape[1])], 1), np.stack([(foot - R.lerp(tv, V[:, i], T)) / r['ppm'] for i in range(X.shape[1])], 1))
    W = clip['pan'].get('width', 1080)
    seen = (h['ground'] - W / 2 / r['ppm'], h['ground'] + W / 2 / r['ppm'])
    sv, gv = at(r['ppm'], tv), at(h['ground'], tv)
    edge = {}
    for k in ('crest', 'half', 'foot'):
        q = np.array([np.nan if not w.get('white') or w['white'].get(k) is None else w['white'][k] for w in clip['wave']], float)
        edge[k] = R.lerp(tv, gv + (q - W / 2) / sv, T)
    on = [(w.get('white') or {}).get('onSurfer') for w in clip['wave']]
    rolls = [q.get('boardRoll') for q in clip['body']]
    wide = R.lerp(tb, np.array([np.nan if not q or len(q) < 2 or q[1] is None else q[1] for q in rolls], float), T)
    feet = {}
    f = os.path.join(folder, 'feet.json')
    if os.path.exists(f):
        for k in ('front', 'load'):
            q = [w for w in json.load(open(f))]
            tk, yk = np.array([w['t'] for w in q]), np.array([np.nan if w.get(k) is None else w[k] for w in q], float)
            v = np.interp(T, tk, yk, left=np.nan, right=np.nan)           # a moment beside an unknown one stays unknown
            feet[k] = v
    extra = lambda n: json.load(open(os.path.join(folder, n))) if os.path.exists(os.path.join(folder, n)) else []
    arms, pale = extra('arms.json'), extra('board-unsure.json')
    rows = []
    for i, t in enumerate(T):
        if (a is not None and t < a - 1e-6) or (b is not None and t > b + 1e-6):
            continue
        p = {j: [num(J[j][i, 0]), num(J[j][i, 1]), int(J[j][i, 2])] for j in R.JOINTS if np.isfinite(J[j][i, :2]).all()}
        roll = rolls[near[i]]
        if any(q[0] <= t <= q[1] for q in pale):
            for j in ('boardNose', 'boardTail'):
                if j in p:
                    p[j][2] = 0
        stand(p, (wide[i] if np.isfinite(wide[i]) else 0.1) * 1.85)
        arm = next((q[2] for q in arms if q[0] <= t <= q[1]), 'dark') if arms else 'as'
        pair = lambda k: [[num(x, 2), num(y, 2)] for x, y in zip(lines[k][0][i], lines[k][1][i])]
        rows.append(dict(t=round(float(t), 4), X=num(r['X'][i]), Y=num(r['Y'][i]), share=num(r['share'][i]), face=num(r['face'][i], 2),
                         v=num(r['v'][i]), along=num(r['vx'][i]), up=num(r['vy'][i]), beach=num(r['vz'][i]), lastSecond=num(r['lastSecond'][i]), vErr=num(r['vErr'][i]), lastErr=num(r['lastErr'][i]), gain=num(r['gain'][i]),
                         under=num(r['under'][i], 1), steep=[num(v, 1) for v in r['steep'][i]], steepAhead=[num(v, 1) for v in r['steepAhead'][i]], flat=bool(r['flat'][i] == 1),
                         front=num(feet['front'][i], 2) if feet else None, load=num(feet['load'][i], 2) if feet else None,
                         arms=arm, p=p, roll=[roll[0] if roll else None, num(wide[i], 2)], crest=pair('crest'), foot=pair('foot'),
                         white=[num(edge[k][i], 2) for k in ('crest', 'half', 'foot')], onSurfer=on[nearV[i]], seen=[num(seen[0][i], 2), num(seen[1][i], 2)]))
    sec = os.path.join(folder, 'sections.json')
    return dict(name=os.path.basename(folder.rstrip('/')), source='clip', way=clip['pan'].get('way', 'right'), fps=R.FPS, sections=json.load(open(sec)) if os.path.exists(sec) else [], rows=rows)


def from_ours(ride, loads, a, b):
    from ours import Ride
    o = Ride(ride, loads)
    T = np.arange(round((b - a) * R.FPS) + 1) / R.FPS + a
    ix = [int(round(o.i0 + t * 60)) for t in T]
    G = np.gradient(o.pos, axis=0) * 60
    V = np.stack([R.fit(T, G[ix, k], T, 0.12)[0] for k in range(3)], 1)
    v = np.sqrt((V ** 2).sum(1))
    W = [o.wave(t, o.pos[i][0], o.pos[i][2]) for t, i in zip(T, ix)]
    base, gain = R.fit(T, [w['foot'] for w in W], T, 0.5)[0], R.fit(T, v, T, 0.4)[1]
    rows, D = [], np.arange(-5, 5.01, 1)
    for n, (t, i) in enumerate(zip(T, ix)):
        x, y, z = o.pos[i]
        w, ah = W[n], o.wave(t, x + 1.2, z)
        p = {j: [num(q[0]), num(q[1] - base[n]), 2] for j, q in o.joints(i).items()} if np.isfinite(o.joint[i]).all() else {}
        up = o.turn(i, [0, 1, 0])
        Q = [o.wave(t, x + d, z) for d in D]
        white = np.array([q['whiteCrest'] for q in Q]) > 0.5      # the white's edge: the furthest place forward where the crest is broken
        edge = float(x + D[np.where(white)[0].max()] + 0.5) if white.any() else None
        last = v[n] - (v[n - R.FPS] if n >= R.FPS else np.linalg.norm(G[max(0, i - 60)]))
        rows.append(dict(t=round(float(t), 4), X=num(x), Y=num(y - base[n]), share=num((y - w['foot']) / (w['crest'] - w['foot'])), face=num(w['crest'] - w['foot'], 2),
                         v=num(v[n]), along=num(V[n, 0]), up=num(V[n, 1]), beach=num(V[n, 2]), lastSecond=num(last), gain=num(gain[n]),
                         under=num(w['under'], 1), steep=[num(w[k], 1) for k in ('low', 'middle', 'top')], steepAhead=[num(ah[k], 1) for k in ('low', 'middle', 'top')], flat=False,
                         front=num(o.front[i], 2), load=num(o.load[i], 2), p=p, roll=['deck' if up[2] > 0 else 'bottom', num(0.28 * abs(up[2]), 2)],
                         crest=[[num(x + d, 2), num(q['crest'] - base[n], 2)] for d, q in zip(D, Q)], foot=[[num(x + d, 2), num(q['foot'] - base[n], 2)] for d, q in zip(D, Q)],
                         white=[edge] * 3, onSurfer='knee' if w['white'] > 0.5 else 'none', seen=[num(x - 9, 2), num(x + 9, 2)]))
    return dict(name=os.path.basename(ride).split('.')[0], source='game', way='left', fps=R.FPS, sections=[], rows=rows, fell=o.fell)


if __name__ == '__main__':
    kind, w = sys.argv[1], sys.argv[2:]
    if kind == 'clip':
        out, d = w[1], from_clip(w[0], *(float(q) for q in w[2:4]))
    else:
        out, d = w[2], from_ours(w[0], w[1], float(w[3]), float(w[4]))
    json.dump(d, open(out, 'w'), separators=(',', ':'))
    k = d['rows']
    print(os.path.basename(out), len(k), 'rows,', sum(q['v'] is not None for q in k), 'with a speed,', sum(len(q['p']) > 12 for q in k), 'with a body')
