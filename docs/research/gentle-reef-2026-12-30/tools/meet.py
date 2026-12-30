"""meet.py : reading the rides of `ride.ts` on tapes of `record.ts`. The foot, the meeting speed and the two counts are those of claude/wall-glide (section 23) and of the coordinator's `both-views.py`, brought together here:
  foot: the last moment with less than 20 degrees of water under the board before it has 38 or more, after the stick went over.
  square: how fast wall and surfer come together SQUARE TO THE WALL at the foot, m/s over the ground: the crest line of the tape's own lanes (its place in x +- 1.5 m, its time +- 0.1 s) less the board's own way.
  whole in both views: a highest nose of 20 or more as the beach sees it (0.35 of the board's length showing, not pointing more than 30 below the crest's line), level again on loaded feet (0.35 body weights, 2 m/s through the water), then 45 below as the beach sees it and 10 below the line from above, the crest behind, the body within 80 of plumb.
  whole from above: from the highest nose from above (10 or more over the line, 20 up from the beach) to 45 below the line with the same feet, body and crest."""
import json, os, warnings
import numpy as np
warnings.simplefilter('ignore')
def rides(run):
    f = open(run + '.jsonl'); head = json.loads(f.readline()); c = {k: i for i, k in enumerate(head['columns'])}; n = len(c); A = np.memmap(run + '.f32', dtype=np.float32, mode='r').reshape(-1, n) if os.path.getsize(run + '.f32') else np.zeros((0, n))
    for l in f:
        j = json.loads(l)
        if j['kind'] == 'ride' and j.get('count'): yield j, np.array(A[j['at']:j['at'] + j['count']], float), c
TAPES = {}
def tape(folder, w):
    if (folder, w) not in TAPES: h = json.load(open(f'{folder}/w{w}.json')); n = len(h['frames']); TAPES[folder, w] = (np.array([f['t'] for f in h['frames']]), np.memmap(f'{folder}/w{w}.steep', dtype=np.float64, mode='r')[:n * 1730].reshape(n, 1730))
    return TAPES[folder, w]
def lane(folder, w, time, x, z):
    """(m from z to the drawn crest there, the lane's eight numbers at x: crest, length, half, top, foot level, step forward, share, pace; the white's end x; its way)"""
    tt, a = tape(folder, w); i = int(np.clip(np.searchsorted(tt, time - 1e-4), 0, len(tt) - 1)); L = a[i, :576].reshape(3, 192); best = None
    for hd, ln in ((q[:8], q[8:].reshape(23, 8)) for q in L):
        if hd[1] < 1: continue
        xs = hd[0] + 2 * np.arange(23)
        if not xs[0] <= x <= xs[-1]: continue
        v = np.array([np.interp(x, xs, ln[:, q]) for q in range(8)]); d = abs(v[0] + v[5] - z)
        if best is None or d < best[0]: best = (d, v, hd[4], hd[5])
    return best
def basics(j, x, c):
    g = lambda k: x[:, c[k]]; t = g('t'); f = j.get('fell'); e = len(t) if f is None else min(len(t), int(np.searchsorted(t, f - 1e-6))); return g, t, f, e, np.degrees(np.arctan(np.hypot(g('slopeX'), g('slopeZ'))))
def foot(j, x, c):
    g, t, f, e, sl = basics(j, x, c); st = np.where(g('stick') > .55)[0]
    if not len(st): return None
    i0 = st[0] + 6; hi = next((i for i in range(i0, e) if sl[i] >= 38), None)
    if hi is None: return dict(foot=None, end=t[e - 1], fell=f)
    q = hi
    while q > i0 and sl[q] >= 20: q -= 1
    return dict(foot=t[q + 1], i=q + 1, end=t[e - 1], fell=f)
def square(folder, j, x, c, i):
    g = lambda k: x[:, c[k]]; t = g('t'); X, Z = g('x')[i], g('z')[i] - g('ahead')[i]; T = j['placed'] + j['stand'] + t[i]; w = j['wave']; m, k = max(0, i - 3), min(len(t) - 1, i + 3); vx = (g('bx')[k] - g('bx')[m]) / (t[k] - t[m]); vz = (g('bz')[k] - g('bz')[m]) / (t[k] - t[m])
    line = lambda a, b: (lambda v: np.nan if v is None or v[0] > 4 else v[1][0] + v[1][5])(lane(folder, w, b, a, Z)); q = [line(X, T - .1), line(X, T + .1), line(X - 1.5, T), line(X + 1.5, T)]; ct = (q[1] - q[0]) / .2; cx = (q[3] - q[2]) / 3; L = lane(folder, w, T, X, Z)
    return dict(sq=(ct + cx * vx - vz) / np.hypot(1, cx), crest=ct, own=vz, share=np.nan if L is None or L[0] > 4 else L[1][6])
def turn(folder, j, x, c):
    g, t, f, e, sl = basics(j, x, c); sn = np.where(g('snap')[:e] > .5)[0]; o = dict(name=j['name'], arm=j['arm'], wave=j['wave'], fell=f, both=False, above=False, level=False, nose=None)
    if not len(sn): return {**o, 'gone': True}
    b = int(sn[0]); a = [g(p) for p in ('qx', 'qy', 'qz', 'qw')]; nx = 2 * (a[0] * a[2] + a[3] * a[1]); ny = 2 * (a[1] * a[2] - a[3] * a[0]); nz = 1 - 2 * (a[0] ** 2 + a[1] ** 2); se = np.degrees(np.arctan2(ny, -nx)); ab = np.unwrap(np.arctan2(-nz, -nx)) * 180 / np.pi; ab -= 360 * round((ab[b] - np.degrees(np.arctan2(-nz[b], -nx[b]))) / 360); vis = np.hypot(nx, ny)
    body = np.degrees(np.arctan2(g('hz') - g('z'), g('hy') - g('y'))); ld = g('load'); ah = g('ahead'); sp = np.sqrt(sum((g(p) - g(q)) ** 2 for p, q in (('vx', 'flowx'), ('vy', 'flowy'), ('vz', 'flowz')))); gr = np.hypot(g('vx'), g('vz')); o['gone'] = False; th = np.where(g('stick')[b:e] < -.1)[0]; o['key'] = (b, round(float(g('x')[b]), 3), b + int(th[0]) if len(th) else None, round(float(ab[min(b + 18, e - 1)] % 360), 2)); al = [i for i in range(max(0, b - 6), e) if vis[i] >= .35 and ab[i] > -30]
    ft = next((i for i in range(max(0, b - 6), e) if sl[i] >= 20), None)
    if ft is not None: o.update(foot=t[ft], lead=t[ft] - t[b], lean=body[ft], up=ab[ft], **square(folder, j, x, c, ft))
    if not al: return o
    top = al[int(np.argmax(se[al]))]; o.update(nose=se[top], h=g('face')[top], ground=gr[top], through=sp[top], after=(t[e - 1] - t[top]) if f is not None else np.nan)
    k0 = next((i for i in range(top, e) if se[i] <= 0), None); feet = k0 is not None and np.nanmin(ld[top:k0 + 1]) >= .35 and np.nanmin(sp[top:k0 + 1]) >= 2; o['level'] = bool(feet and se[top] >= 20)
    k = next((i for i in range(k0, e) if se[i] <= -45 and ab[i] <= -10), None) if feet else None; o['both'] = bool(k is not None and se[top] >= 20 and np.nanmax(np.abs(body[top:k + 1])) <= 80 and np.nanmin(ah[top:k + 1]) > 0 and np.nanmax(ld[max(k0, k - 6):k + 1]) >= .05)
    lo = max(0, b - 6); hA = lo + int(np.argmax(ab[lo:e])); tp = lo + int(np.argmax(np.where(vis[lo:e] >= .35, se[lo:e], -99))); q = next((i for i in range(max(hA, min(tp, e - 1)), e) if ab[i] <= -45), None)
    o['above'] = bool(q is not None and np.nanmin(ld[hA:q + 1]) >= .35 and np.nanmax(np.abs(body[hA:q + 1])) <= 80 and np.nanmin(sp[hA:q + 1]) >= 2 and np.nanmin(ah[hA:q + 1]) > 0 and se[tp] >= 20 and ab[hA] >= 10); return o
