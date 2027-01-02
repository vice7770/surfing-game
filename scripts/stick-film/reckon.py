"""The stick film's reckoning: points traced in a clip (pixels) and the camera's pan become a way over the ground (metres), a speed and a gain.

Everything here works on one "clip" (see README, "The files of a clip"); `prove.py` feeds it one of our own rides as if it were a clip.
Scene axes, metres: X along the wave, the way the surfer rides; Y up from the wave's foot; Z toward the beach.
"""
import glob
import json
import math

import numpy as np

FPS = 30
G = 9.81
STATURE = 1.75                 # m, taken, not measured: every speed along the wave and every height scales with it
JOINTS = ['crown', 'neck', 'shoulderF', 'elbowF', 'wristF', 'shoulderR', 'elbowR', 'wristR', 'hipF', 'kneeF', 'ankleF', 'hipR', 'kneeR', 'ankleR', 'boardNose', 'boardTail']
MIDDLE = ['neck', 'hipF', 'hipR', 'ankleF', 'ankleR']      # the points whose mean is "the surfer" for the speed
HALF = 0.22                    # s, half width of the window a speed is fitted over (a triangle-like weight: about 0.3 s in effect)
LEAST = 12                     # degrees: on a flatter face the way to the beach can't be told from the height
SPREAD = 4.0                   # m/s: how far a surfer's way to the beach usually lies from the wave's own pace (our rides)
HOLE = 0.45                    # s, a longer stretch without points is "not known"


def fit(tk, xk, t, half=HALF, need=3):
    """Value and slope of a weighted straight line through the points round each t; nan where there are too few or only on one side."""
    tk, xk = np.asarray(tk, float), np.asarray(xk, float)
    ok = np.isfinite(xk)
    tk, xk = tk[ok], xk[ok]
    val, slo = np.full(len(t), np.nan), np.full(len(t), np.nan)
    for i, s in enumerate(t):
        for h in (half, half * 1.5, half * 2):            # a wider window where the points stand further apart
            d = tk - s
            m = np.abs(d) < h
            if m.sum() >= need:
                break
        if m.sum() < need:
            continue
        w = (1 - (np.abs(d[m]) / h) ** 3) ** 3
        x, d = xk[m], d[m]
        W = w.sum()
        dm, xm = (w * d).sum() / W, (w * x).sum() / W
        v = (w * (d - dm) ** 2).sum()
        if v < 1e-9:
            continue
        slo[i] = (w * (d - dm) * (x - xm)).sum() / v
        val[i] = xm - slo[i] * dm
    return val, slo


def lerp(tk, xk, t, hole=HOLE):
    """Straight between neighbours, nan across a hole longer than `hole` and outside."""
    tk, xk = np.asarray(tk, float), np.asarray(xk, float)
    ok = np.isfinite(xk)
    tk, xk = tk[ok], xk[ok]
    if len(tk) < 2:
        return np.full(len(t), np.nan)
    y = np.interp(t, tk, xk, left=np.nan, right=np.nan)
    j = np.clip(np.searchsorted(tk, t), 1, len(tk) - 1)
    gap = tk[j] - tk[j - 1]
    on = np.min(np.abs(t[:, None] - tk[None, :]), axis=1) < 1e-6 if len(tk) < 5000 else np.zeros(len(t), bool)
    y[(gap > hole) & ~on] = np.nan
    return y


def slope_at(steep, s):
    """The wave's slope in degrees at the share `s` of its height, from the three thirds [low, middle, top]; half the low one at the foot, 0 in front of it."""
    lo, mi, to = steep
    return np.interp(s, [-0.06, 0.0, 1 / 6, 0.5, 5 / 6, 1.0], [0.0, 0.5 * lo, lo, mi, to, to])


def wave_pace(H):
    """The pace of a wave that breaks with the face height H, and half the span of the two textbook answers.

    Depth where it breaks h = H / 0.78 (McCowan 1894). Pace between sqrt(g h) (long waves in shallow water) and sqrt(g (h + H)) (the solitary
    wave, Boussinesq 1871, Rayleigh 1876): the middle of the two, and half their difference as its error.
    """
    h = H / 0.78
    a, b = math.sqrt(G * h), math.sqrt(G * (h + H))
    return (a + b) / 2, (b - a) / 2


def load_clip(folder):
    """All files of a clip in one folder: body-*.json, wave-*.json, pan.json; `scale` in pan.json gives the standing height in px over time."""
    body, wave = {}, {}
    for f in sorted(glob.glob(folder + '/body-*.json')):
        d = json.load(open(f))
        for r in d['frames']:
            r.setdefault('height', d.get('height'))
            body[round(r['t'], 3)] = r
    for f in sorted(glob.glob(folder + '/wave-*.json')):
        for r in json.load(open(f))['frames']:
            wave[round(r['t'], 3)] = r
    pan = json.load(open(folder + '/pan.json'))
    if pan.get('way') == 'left':                          # everything here is reckoned as a ride to the right
        W = pan.get('width', 1080)
        pan['dx'] = [None if q is None else -q for q in pan['dx']]
        for r in body.values():
            for q in r['p'].values():
                if q:
                    q[0] = W - q[0]
        for r in wave.values():
            for k in ('crest', 'foot'):
                r[k] = [[W - q[0], *q[1:]] if q else q for q in r[k]][::-1]
            w = r.get('white') or {}
            for k in ('crest', 'half', 'foot'):
                if w.get(k) is not None:
                    w[k] = W - w[k]
    return dict(body=[body[k] for k in sorted(body)], wave=[wave[k] for k in sorted(wave)], pan=pan)


def reckon(clip, a=None, b=None):
    """The whole reckoning. Returns a dict of arrays at 30 a second (nan = not known)."""
    B, V, pan = clip['body'], clip['wave'], clip['pan']
    W = pan.get('width', 1080)
    n = len(pan['dx']) + 1
    T = np.arange(n) / FPS + pan.get('first', 0.5 / FPS)
    a, b = T[0] if a is None else a, T[-1] if b is None else b
    cum = lambda v: np.concatenate([[0.0], np.cumsum(np.nan_to_num(np.asarray([0 if q is None else q for q in v], float)))])
    px, py = cum(pan['dx']), cum(pan['dy'])                 # how far the still things have moved in the picture since the first one
    ppm = np.interp(T, [s[0] for s in pan['scale']], [s[1] / STATURE for s in pan['scale']])
    # the pan in metres: each picture's own share by that picture's own scale
    ground = np.concatenate([[0.0], np.cumsum(-np.diff(px) / ((ppm[1:] + ppm[:-1]) / 2))])
    at = lambda arr, t: np.interp(t, T, arr)
    tb = np.array([r['t'] for r in B])
    sb, gb, pyb = at(ppm, tb), at(ground, tb), at(py, tb)
    pts = {}
    for j in JOINTS:
        q = np.array([[np.nan] * 3 if not r['p'].get(j) else r['p'][j] for r in B], float).reshape(-1, 3)
        pts[j] = np.stack([gb + (q[:, 0] - W / 2) / sb, q[:, 1] - pyb, q[:, 2]], 1)      # X in metres over the ground; y in px with the tilt taken out
    # the wave's lines, tilt taken out
    tv = np.array([r['t'] for r in V])
    sv, gv, pyv = at(ppm, tv), at(ground, tv), at(py, tv)
    knots = lambda key: np.array([[[k[0], k[1]] if k and k[1] is not None else [np.nan, np.nan] for k in r[key]] for r in V], float)
    crest, foot = knots('crest'), knots('foot')
    crestX, crestY = gv[:, None] + (crest[..., 0] - W / 2) / sv[:, None], crest[..., 1] - pyv[:, None]
    footX, footY = gv[:, None] + (foot[..., 0] - W / 2) / sv[:, None], foot[..., 1] - pyv[:, None]
    line = lambda X, Y, x: np.array([np.interp(x[i], X[i][np.isfinite(Y[i])], Y[i][np.isfinite(Y[i])]) if np.isfinite(Y[i]).sum() > 1 and np.isfinite(x[i]) else np.nan for i in range(len(x))])
    # the surfer's middle: every point filled by itself first, so that a point that comes or goes moves nothing
    mid = []
    for j in MIDDLE:
        f = lerp(tb, pts[j][:, 0], tb, 0.7)
        mid.append(f)
    mid = np.array(mid)
    off = np.nanmedian(mid - np.nanmean(mid, axis=0), axis=1, keepdims=True)
    midX = np.nanmean(mid - off, axis=0)
    out = dict(t=T, ppm=ppm)
    X, vx = fit(tb, midX, T)
    out['X'], out['vx'] = X, vx
    # height on the face: the board's middle, else the ankles
    bx = np.nanmean([pts['boardNose'][:, 0], pts['boardTail'][:, 0]], axis=0)
    by = (pts['boardNose'][:, 1] + pts['boardTail'][:, 1]) / 2
    ay = np.nanmean([pts['ankleF'][:, 1], pts['ankleR'][:, 1]], axis=0) + 0.06 * sb
    by = np.where(np.isfinite(by), by, ay)
    surferAtWave = lerp(tb, midX, tv, 0.7)
    cw, fw = line(crestX, crestY, surferAtWave), line(footX, footY, surferAtWave)
    footLine, _ = fit(tv, fw, T, 0.5, 2)
    crestLine, _ = fit(tv, cw, T, 0.35, 2)
    faceRaw = (fw - cw) / sv
    face, _ = fit(tv, faceRaw, T, 0.6, 2)
    out['face'] = face
    yb = (at(np.nan_to_num(footLine, nan=-1e9), tb) - by) / sb
    yb[yb < -1e3] = np.nan
    Y, vy = fit(tb, yb, T)[0], fit(tb, yb, T, 0.3)[1]
    out['Y'], out['vy'] = Y, vy
    share = Y / face
    out['share'] = share
    steep = {}
    for k in ('low', 'middle', 'top'):
        raw = np.array([np.nan if not r.get('steep') or r['steep'].get(k) is None else r['steep'][k] for r in V], float)
        steep[k], _ = fit(tv, raw, T, 0.45, 2)
    ahead = np.array([[np.nan] * 3 if not r.get('steep') or not r['steep'].get('ahead') else r['steep']['ahead'] for r in V], float).reshape(-1, 3)
    out['steep'] = np.stack([steep['low'], steep['middle'], steep['top']], 1)
    out['steepAhead'] = np.stack([fit(tv, ahead[:, i], T, 0.45, 2)[0] for i in range(3)], 1)
    good = np.isfinite(share) & np.isfinite(out['steep']).all(1)
    under = np.full(n, np.nan)
    for i in np.where(good)[0]:
        under[i] = slope_at(out['steep'][i], share[i])
    out['under'] = under
    # the way to the beach: the wave's own pace, and how the surfer runs down in front of the crest or climbs back to it. Who stays on a face of
    # the slope a and loses the height w a second runs w / tan(a) ahead of the wave. In front of the foot the height tells nothing.
    level = fit(T[good], under[good], T, 0.3)[0] if good.sum() > 5 else under
    drop = -vy / np.tan(np.radians(np.clip(level, LEAST, 80)))
    Hs, _ = fit(tv, faceRaw, T, 1.2, 2)
    most = np.sqrt(2 * G * np.maximum(Hs, 0.5))           # nobody runs ahead of a wave, or falls behind it, faster than its whole height gives
    drop = np.clip(drop, -most, most)
    pace = np.array([wave_pace(h) if np.isfinite(h) and h > 0.2 else (np.nan, np.nan) for h in Hs])
    out['pace'], out['paceErr'] = pace[:, 0], pace[:, 1]
    # the error of each moment (two of three lie within it, shown by prove.py): along the wave 7 % of the scale and the ripples' own drift, up 0.3 m/s,
    # to the beach the pace's span and what a slope misread by 12 degrees (20 in white water) makes of the way up or down the face
    on = np.array([(w.get('white') or {}).get('onSurfer') not in (None, 'none') for w in V], float)
    foam = np.interp(T, tv, on) > 0.5
    off = np.where(foam, 20.0, 12.0)
    lev = np.clip(level, LEAST, 80)
    cot = lambda q: 1 / np.tan(np.radians(np.clip(q, 8, 85)))
    weak = np.zeros(n)                                    # moments in which spray hides the sea: the pan's own error, m/s
    for q in pan.get('weak', []):
        weak = np.maximum(weak, np.where((T >= q[0]) & (T <= q[1]), q[2], 0))
    ex, ey = np.sqrt(0.5 ** 2 + (0.07 * vx) ** 2 + weak ** 2), 0.3
    ez = np.sqrt((vy * (cot(lev - off) - cot(lev + off)) / 2) ** 2 + (ey * cot(lev) * 0.8) ** 2)
    ez = np.hypot(ez, 7 * np.clip((0.12 - share) / 0.12, 0, 1))      # at the foot and in front of it the height tells next to nothing
    # the less the height can tell, the less it is followed: what is left is the wave's own pace
    trust = SPREAD ** 2 / (SPREAD ** 2 + ez ** 2)
    drop = drop * trust
    ez = ez * np.sqrt(trust)
    out['drop'] = drop
    out['flat'] = np.where(np.isfinite(under), (level < LEAST) * 1.0, np.nan)
    out['vz'] = vz = pace[:, 0] + drop
    v = np.sqrt(vx ** 2 + vy ** 2 + vz ** 2)
    v = np.where(np.isfinite(v), fit(T, v, T, 0.3)[0], np.nan)
    out['v'] = v
    out['gain'] = fit(T, v, T, 0.4)[1]
    d = np.full(n, np.nan)
    d[FPS:] = v[FPS:] - v[:-FPS]
    out['lastSecond'] = d
    say = lambda z: np.sqrt((vx * ex) ** 2 + (vy * ey) ** 2 + (vz * z) ** 2) / np.maximum(v, 1)
    out['vErr'] = say(np.hypot(ez, pace[:, 1]))
    e = say(ez)
    out['lastErr'] = np.full(n, np.nan)
    out['lastErr'][FPS:] = np.hypot(e[FPS:], e[:-FPS])
    out['hidden'] = dict(pts=pts, tb=tb, tv=tv, crestX=crestX, crestY=crestY, footX=footX, footY=footY, footLine=footLine, sb=sb, gb=gb, at=at, ground=ground, py=py)
    mask = (T < a - 1e-6) | (T > b + 1e-6)
    for k, q in out.items():
        if k not in ('t', 'hidden', 'ppm'):
            q[mask] = np.nan
    return out
