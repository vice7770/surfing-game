"""How far off is the speed of a clip? One of our own rides, whose numbers are known, is filmed by a made-up camera on the beach, read with a
reader's errors, and put through the very same reckoning as a clip.   prove.py <ride.json> <loads.json> <from s> <to s> [tries]   (s after the stand)"""
import sys

import numpy as np

import reckon as R
from ours import Ride


def film(ride, a, b, rng, step=0.1, far=150.0, high=8.0, wide=5.5, err=True):
    """The ride from a to b as the files of a clip."""
    e = 1.0 if err else 0.0
    fr = np.arange(a, b, 1 / R.FPS)
    ix = [int(np.clip(round(ride.i0 + t * 60), 0, len(ride.rows) - 1)) for t in fr]
    P = ride.pos[ix]
    eye = np.array([P[:, 0].mean() + rng.uniform(-20, 20) * e, high, P[0, 2] + far])
    f = 1080 * far / wide
    yaw = lambda p: np.arctan2(p[..., 0] - eye[0], eye[2] - p[..., 2])
    pit = lambda p: np.arctan2(p[..., 1] - eye[1], np.hypot(p[..., 0] - eye[0], eye[2] - p[..., 2]))
    bell = lambda s: np.exp(-0.5 * (np.arange(-30, 31) / s) ** 2) / np.exp(-0.5 * (np.arange(-30, 31) / s) ** 2).sum()
    soft = lambda v, s: np.convolve(np.pad(v, 30, mode='edge'), bell(s), 'valid')
    wander = lambda s: soft(rng.normal(0, s, len(fr)), 12) * 5
    look = soft(yaw(P), 9) + wander(0.5 / far) * e                     # the one who films follows a little late and not quite evenly
    tilt = soft(pit(P + [0, 0.6, 0]), 9) + wander(0.2 / far) * e
    drift = rng.uniform(-0.5, 0.5) * e                                # m/s: the ripples the pan is read from move by themselves, two to three times further out
    dx = -np.diff(look) * f + rng.normal(0, 0.3, len(fr) - 1) * e + drift / (far * 2.5) * f / R.FPS
    dy = np.diff(tilt) * f + rng.normal(0, 0.3, len(fr) - 1) * e

    def pix(p, k):
        d = np.hypot(p[0] - eye[0], eye[2] - p[2])
        return [540 + f * (np.arctan2(p[0] - eye[0], eye[2] - p[2]) - look[k]), 960 - f * (np.arctan2(p[1] - eye[1], d) - tilt[k])], f / d

    scaleErr, highErr, slopeErr = 1 + rng.normal(0, 0.06) * e, 1 + rng.normal(0, 0.06) * e, rng.normal(0, 8, 3) * e
    body, wave, scale = [], [], []
    for k in range(0, len(fr), round(step * R.FPS)):
        if not np.isfinite(ride.joint[ix[k]]).all():
            continue
        J, p = ride.joints(ix[k]), {}
        for j, q in J.items():
            (x, y), m = pix(q, k)
            p[j] = [x + rng.normal(0, 0.06 * m) * e, y + rng.normal(0, 0.06 * m) * e, 2]
        body.append(dict(t=fr[k] - a + 0.5 / R.FPS, p=p))
        scale.append([fr[k] - a + 0.5 / R.FPS, m * R.STATURE * scaleErr])
    for k in range(0, len(fr), round(0.2 * R.FPS)):
        q = P[k]
        w, ah = ride.wave(fr[k], q[0], q[2]), ride.wave(fr[k], q[0] + 1.2, q[2])
        line = {}
        for key, z in (('crest', 'zCrest'), ('foot', 'zFoot')):
            line[key] = []
            for o in (-2, -1, 0, 1, 2):
                v = ride.wave(fr[k], q[0] + o, q[2])
                (x, y), m = pix(np.array([q[0] + o, v[key], v[z]]), k)
                y += rng.normal(0, 0.08 * m) * e - ((highErr - 1) * (v['crest'] - v['foot']) * m if key == 'crest' else 0)
                line[key].append([x, y, 2])
        st = lambda c: [float(np.clip(c[n] + slopeErr[i] + rng.normal(0, 8) * e, 2, 88)) for i, n in enumerate(('low', 'middle', 'top'))]
        s = st(w)
        wave.append(dict(t=fr[k] - a + 0.5 / R.FPS, steep=dict(low=s[0], middle=s[1], top=s[2], ahead=st(ah)), **line))
    return dict(body=body, wave=wave, pan=dict(dx=list(dx), dy=list(dy), scale=scale, width=1080, first=0.5 / R.FPS)), fr, ix


def truth(ride, fr, ix):
    """The ride's own numbers, smoothed just as a clip's are."""
    t = np.arange(len(fr)) / R.FPS + 0.5 / R.FPS
    V = [R.fit(t, ride.pos[ix][:, k], t)[1] for k in range(3)]
    v = np.sqrt(sum(q ** 2 for q in V))
    W = [ride.wave(s, *ride.pos[i][[0, 2]]) for s, i in zip(fr, ix)]
    last = np.full(len(fr), np.nan)
    last[R.FPS:] = v[R.FPS:] - v[:-R.FPS]
    return dict(vx=V[0], vy=V[1], vz=V[2], v=v, gain=R.fit(t, v, t, 0.25)[1], lastSecond=last, under=np.array([w['under'] for w in W]), face=np.array([w['crest'] - w['foot'] for w in W]),
                share=np.array([(ride.pos[i][1] - w['foot']) / (w['crest'] - w['foot']) for w, i in zip(W, ix)]))


if __name__ == '__main__':
    ride, a, b = Ride(sys.argv[1], sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
    tries = int(sys.argv[5]) if len(sys.argv) > 5 else 40
    rng = np.random.default_rng(5)
    D = {k: [] for k in ('v', 'vx', 'vy', 'vz', 'gain', 'under', 'face', 'share', 'lastSecond')}
    on, E = [], dict(vErr=[], lastErr=[])
    for n in range(tries + 1):
        clip, fr, ix = film(ride, a, b, rng, err=n > 0)
        r, w = R.reckon(clip), truth(ride, fr, ix)
        if n == 0:
            print('without any reading error:')
            for k in range(0, len(fr), 15):
                print(f"  {fr[k]:5.2f} s | speed {w['v'][k]*3.6:5.1f} told {r['v'][k]*3.6:5.1f} km/h | along {w['vx'][k]:5.1f} {r['vx'][k]:5.1f} up {w['vy'][k]:5.1f} {r['vy'][k]:5.1f} beach {w['vz'][k]:5.1f} {r['vz'][k]:5.1f} | gain {w['gain'][k]:5.1f} {r['gain'][k]:5.1f} | face {w['face'][k]:4.2f} {r['face'][k]:4.2f} share {w['share'][k]:5.2f} {r['share'][k]:5.2f} slope {w['under'][k]:3.0f} {r['under'][k]:3.0f}")
            continue
        for k in D:
            D[k].append(r[k] - w[k])
        on.append(w['share'] > 0.08)
        for k in E:
            E[k].append(r[k])
    on = np.array(on)
    for k, e in (('v', 'vErr'), ('lastSecond', 'lastErr')):
        q = np.abs(np.array(D[k], float)) / np.array(E[e], float)
        q = q[np.isfinite(q)]
        print(f'  {k}: {100 * np.nanmean(q < 1):.0f} of 100 within the error the film names, {100 * np.nanmean(q < 2):.0f} within twice it; the error named: {np.nanmedian(E[e]) * 3.6:.1f} km/h in the middle, {np.nanpercentile(E[e], 90) * 3.6:.1f} at the worst tenth')
    print(f'{tries} readings with errors, {a} to {b} s: middle error, two of three within, nineteen of twenty within')
    for k, m, u in (('v', 3.6, 'km/h speed'), ('vx', 3.6, 'km/h along'), ('vy', 3.6, 'km/h up'), ('vz', 3.6, 'km/h to the beach'), ('gain', 3.6, 'km/h each second'),
                    ('lastSecond', 3.6, 'km/h over the last second'), ('under', 1, 'degrees slope'), ('face', 1, 'm face'), ('share', 1, 'share')):
        q, s = np.array(D[k]) * m, []
        for g in (np.isfinite(q), np.isfinite(q) & on):
            z = q[g]
            s.append(f'{np.median(z):5.1f} +-{np.percentile(abs(z), 68):5.1f} +-{np.percentile(abs(z), 95):5.1f}' if len(z) else 'none')
        print(f'  {u:26s} all {s[0]} | on the face {s[1]}')
