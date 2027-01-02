"""Draws recon.json as a film's pictures, 1920 x 1080.
   draw.py <recon.json> <folder> [--slow n] [--from s] [--to s] [--part k/n]      every picture (00000.jpg ...), --slow n shows each n times as slowly
   draw.py <recon.json> <sheet.jpg> --sheet t1,t2,...                             six stills on one sheet"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

FPS = 30
INK, SOFT, PAPER, LINE = (22, 30, 40), (92, 104, 118), (250, 249, 246), (214, 217, 220)
BACK = (236, 234, 228)                                    # behind the wave: nothing is told there
FRONT, REAR, TRUNK = (255, 122, 20), (176, 38, 190), (28, 32, 40)
ARM = (58, 64, 76)                                        # an arm of which nobody can say whether it is the front or the rear one
GAIN, LOSS = (22, 145, 62), (208, 40, 44)
GAME = {'Works': ((28, 132, 70), 'works'), 'Partly': ((190, 118, 0), 'partly'), 'Missing': ((196, 48, 48), 'not yet')}
BLUES = [(0, (222, 239, 251)), (15, (176, 214, 243)), (30, (110, 173, 226)), (45, (48, 122, 200)), (60, (14, 70, 148)), (80, (6, 32, 92))]
LUT = np.stack([np.interp(np.arange(91), [b[0] for b in BLUES], [b[1][k] for b in BLUES]) for k in range(3)], 1)
SAMPLE = 2                                                # the scene is drawn this much larger and then brought down
_fonts = {}


def font(size, bold=False):
    if (size, bold) not in _fonts:
        _fonts[size, bold] = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial%s.ttf' % (' Bold' if bold else ''), size)
    return _fonts[size, bold]


def blue(deg):
    return tuple(int(v) for v in LUT[int(np.clip(round(deg), 0, 90))])


def mix(a, b, f):
    return tuple(int(round(p + (q - p) * f)) for p, q in zip(a, b))


def pace_colour(g):
    """Green where the board gains speed, red where it loses it, grey where it does neither: for the line and for the arrow alike (g in m/s each second)."""
    if g is None:
        return (120, 126, 134)
    return mix((140, 146, 152), GAIN if g > 0 else LOSS, float(np.clip((abs(g) - 0.5) / 0.9, 0, 1)))


def profile(steep, s):
    """Slope at every share s: the same rule as reckon.slope_at, for an array."""
    lo, mi, to = steep
    return np.interp(s, [-0.06, 0.0, 1 / 6, 0.5, 5 / 6, 1.0], [0.0, 0.5 * lo, lo, mi, to, to])


class Scene:
    """The wave, the board and the surfer as seen from the beach."""

    def __init__(self, D, w, h, side=1, metre=None, low=-0.62):
        self.D, self.R, self.w, self.h, self.side = D, D['rows'], w, h, side
        tops = [max([q[1] for q in r['p'].values()] + [c[1] or 0 for c in r['crest']] + [0]) for r in self.R]
        self.metre = float(metre or min(h / (np.percentile(tops, 98.5) + 0.12 - low), w / 6.2))
        self.low = low
        first = next((r['X'] for r in self.R if r['X'] is not None), 0)
        self.zero = round(first) if D['source'] == 'game' else 0      # the posts count from where the picture's ride begins
        X = np.array([np.nan if r['X'] is None else r['X'] for r in self.R], float)
        ok = np.isfinite(X)
        n = np.arange(len(X))
        seen = np.array([[np.nan if v is None else v for v in r['seen']] for r in self.R], float)
        if not ok.any():
            X, ok = seen.mean(1), np.ones(len(X), bool)
        fill = np.interp(n, n[ok], X[ok])
        mid = seen.mean(1)
        for i in n[~ok]:                                  # nobody in the picture: look where the camera looks, and glide over
            d = min(np.abs(n[ok] - i).min() / 20, 1)
            fill[i] = fill[i] * (1 - d) + mid[i] * d
        fill = np.where(np.isfinite(mid), 0.3 * fill + 0.7 * mid, fill)      # mostly the clip's own framing: what it shows stays in view
        k = np.exp(-0.5 * (np.arange(-24, 25) / 8) ** 2)
        self.cam = np.convolve(np.pad(fill, 24, mode='edge'), k / k.sum(), 'valid')

    def xy(self, X, Y, i):
        m = self.metre * SAMPLE
        return self.w * SAMPLE / 2 + self.side * (X - self.cam[i]) * m, self.h * SAMPLE - (Y - self.low) * m

    def draw(self, i, trail=2.0):
        r, S = self.R[i], SAMPLE
        W, H, m = self.w * S, self.h * S, float(self.metre * S)
        im = Image.new('RGB', (W, H), BACK)
        K = 4                                             # the colours change slowly: a coarse field, drawn large again
        gx, gy = np.meshgrid((np.arange(W // K) + 0.5) * K, (np.arange(H // K) + 0.5) * K)
        X = self.cam[i] + self.side * (gx - W / 2) / m
        Y = self.low + (H - gy) / m
        line = lambda key: np.array([q for q in r[key] if q[0] is not None and q[1] is not None], float).reshape(-1, 2)
        C, F = line('crest'), line('foot')
        known = len(C) > 1 and len(F) > 1
        if known:
            C, F = C[C[:, 0].argsort()], F[F[:, 0].argsort()]
            # the crest's points joined by a soft curve, never a saw
            cx = np.linspace(C[0, 0], C[-1, 0], 90)
            cy = np.interp(cx, C[:, 0], C[:, 1])
            k = np.exp(-0.5 * (np.arange(-10, 11) / 4) ** 2)
            cy = np.convolve(np.pad(cy, 10, mode='edge'), k / k.sum(), 'valid')
            fy = np.interp(cx, F[:, 0], F[:, 1])
            top, foot = np.interp(X, cx, cy), np.interp(X, cx, fy)
            steep = r['steep'] if None not in r['steep'] else None
            ah = r['steepAhead'] if None not in r['steepAhead'] else steep
            share = (Y - foot) / np.maximum(top - foot, 0.05)
            if steep:
                f = np.clip(((X - (r['X'] if r['X'] is not None else self.cam[i])) / 1.2), 0, 1)
                deg = profile(steep, share) * (1 - f) + profile(ah, share) * f
                col = np.stack([np.interp(deg, np.arange(91), LUT[:, q]) for q in range(3)], -1)
            else:
                col = np.full(share.shape + (3,), 205.0)   # the wave is there, its steepness is not known
            water = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
            mask = Image.new('L', (W, H), 0)
            pts = [self.xy(a, b, i) for a, b in zip(cx, cy)]
            left, right = self.xy(cx[0] - 9, cy[0], i), self.xy(cx[-1] + 9, cy[-1], i)
            ImageDraw.Draw(mask).polygon([left, *pts, right, (right[0], H), (left[0], H)], fill=255)
            im.paste(water, (0, 0), mask)
            white = [v for v in r['white']]
            on = r.get('onSurfer') or 'none'
            whole = all(v is None for v in white) and on not in ('none',)
            if whole or any(v is not None for v in white):
                back = self.xy((r['X'] if r['X'] is not None else self.cam[i]) - 12, 0, i)[0]
                if whole:
                    wm = Image.new('L', (W, H), 255)
                else:
                    ys = [1.0, 0.5, 0.0]
                    have = [(y, v) for y, v in zip(ys, white) if v is not None]
                    v = [np.interp(y, [h[0] for h in have][::-1], [h[1] for h in have][::-1]) for y in ys]
                    yv = [np.interp(v[0], cx, cy), (np.interp(v[1], cx, cy) + np.interp(v[1], cx, fy)) / 2, np.interp(v[2], cx, fy)]
                    e = []
                    for u in np.linspace(0, 1, 30):       # one bend through the three places
                        q = [(1 - u) * (1 - 2 * u), 4 * u * (1 - u), u * (2 * u - 1)]
                        e.append(self.xy(sum(a * b for a, b in zip(q, v)), sum(a * b for a, b in zip(q, yv)), i))
                    wm = Image.new('L', (W, H), 0)
                    ImageDraw.Draw(wm).polygon([(e[0][0], -50), *e, (e[-1][0], e[-1][1] + 0.12 * m), (back, e[-1][1] + 0.12 * m), (back, -50)], fill=255)
                wm = wm.resize((W // 8, H // 8), Image.BOX).filter(ImageFilter.GaussianBlur(m / 8 * 0.09)).resize((W, H), Image.BICUBIC)
                wm = ImageChops.multiply(wm, mask)
                rim = wm.point(lambda q: int(max(0, 255 - abs(q - 110) * 3.2) * 0.55))
                im.paste((252, 253, 253), (0, 0), wm)
                im.paste((150, 160, 172), (0, 0), rim)
            d = ImageDraw.Draw(im)
            d.line(pts, fill=(70, 92, 116), width=int(2.5 * S), joint='curve')
            # the flat water in front, and posts that stand still over the ground
            a, b = sorted((self.cam[i] - self.w / self.metre, self.cam[i] + self.w / self.metre))
            post = self.low + 0.42
            d.line([self.xy(a, post, i), self.xy(b, post, i)], fill=(120, 150, 176), width=S)
            for q in range(math.floor(a), math.ceil(b) + 1):
                x, y = self.xy(q, post, i)
                if (q - self.zero) % 5 == 0:
                    d.rounded_rectangle((x - 5 * S, y - 0.3 * m, x + 5 * S, y), 3 * S, fill=(58, 84, 110))
                    t = f'{q - self.zero} m'
                    d.text((x, y + 8 * S), t, font=font(24 * S, True), fill=(58, 84, 110), anchor='mt')
                else:
                    d.line([(x, y), (x, y - 0.07 * m)], fill=(120, 150, 176), width=2 * S)
        d = ImageDraw.Draw(im)
        self.way(d, i, trail, m)
        self.surfer(im, r, i, m)
        if known:
            self.veil(im, r, i, m)
        # what the clip doesn't show fades out
        lo, hi = r['seen']
        if lo is not None:
            f = np.clip(np.minimum(X - lo, hi - X) / 0.35 + 0.5, 0, 1)[0] * 0.72 + 0.28      # outside it the wave goes on, pale
            if f.min() < 1:
                a = Image.fromarray((255 * np.tile(1 - f, (2, 1))).astype(np.uint8)).resize((W, H), Image.BICUBIC)
                im.paste(PAPER, (0, 0), a)
        return im.resize((self.w, self.h), Image.LANCZOS)

    def way(self, d, i, trail, m):
        """The board's way of the last two seconds: green where it gained speed, red where it lost it, thicker where it was faster."""
        a = max(0, i - int(trail * FPS))
        P = []
        if self.R[i]['X'] is None or self.R[i]['Y'] is None:
            return
        for k in range(i, a, -1):                         # only since the surfer was last lost from sight
            if self.R[k]['X'] is None or self.R[k]['Y'] is None:
                a = k
                break
        for k in range(a, i + 1):
            q = self.R[k]
            P.append(None if q['X'] is None or q['Y'] is None else (q['X'], q['Y'], q['gain'], q['v']))
        for k in range(len(P) - 1):
            if P[k] is None or P[k + 1] is None:
                continue
            g = P[k][2]
            c = pace_colour(g)
            w = (2 + 1.0 * (P[k][3] or 4)) * SAMPLE
            p, q = self.xy(P[k][0], P[k][1], i), self.xy(P[k + 1][0], P[k + 1][1], i)
            d.line([p, q], fill=(255, 255, 255), width=int(w + 4 * SAMPLE))
            d.ellipse((q[0] - w / 2 - 2 * SAMPLE, q[1] - w / 2 - 2 * SAMPLE, q[0] + w / 2 + 2 * SAMPLE, q[1] + w / 2 + 2 * SAMPLE), fill=(255, 255, 255))
        for k in range(len(P) - 1):
            if P[k] is None or P[k + 1] is None:
                continue
            g = P[k][2]
            c = pace_colour(g)
            w = (2 + 1.0 * (P[k][3] or 4)) * SAMPLE
            p, q = self.xy(P[k][0], P[k][1], i), self.xy(P[k + 1][0], P[k + 1][1], i)
            d.line([p, q], fill=c, width=int(w))
            d.ellipse((q[0] - w / 2, q[1] - w / 2, q[0] + w / 2, q[1] + w / 2), fill=c)

    def surfer(self, im, r, i, m):
        d, p = ImageDraw.Draw(im), {k: self.xy(v[0], v[1], i) for k, v in r['p'].items()}
        sure = {k: v[2] for k, v in r['p'].items()}
        if 'boardNose' in p and 'boardTail' in p:
            a, b = np.array(p['boardTail']), np.array(p['boardNose'])
            wide = (r['roll'][1] if r['roll'][1] is not None else 0.1) * 1.85 * m
            self.board(d, a, b, max(wide, 0.055 * m), m, r['roll'][0], min(sure['boardNose'], sure['boardTail']))
        edge, th = 0.022 * m, dict(leg=0.108 * m, arm=0.084 * m, trunk=0.125 * m)
        arm = dict(swap=(REAR, FRONT), dark=(ARM, ARM)).get(r.get('arms'), (FRONT, REAR))
        chains = [(('hipR', 'kneeR', 'ankleR'), REAR, 'leg'), ('trunk',), (('shoulderR', 'elbowR', 'wristR'), arm[1], 'arm'), (('hipF', 'kneeF', 'ankleF'), FRONT, 'leg'), (('shoulderF', 'elbowF', 'wristF'), arm[0], 'arm')]

        def stick(a, b, c, w, pale):
            if pale:
                c = mix(c, (236, 238, 240), 0.55)
            for q, col in ((w + 2 * edge, (255, 255, 255)), (w, c)):
                d.line([a, b], fill=col, width=int(round(q)))
                for z in (a, b):
                    d.ellipse((z[0] - q / 2, z[1] - q / 2, z[0] + q / 2, z[1] + q / 2), fill=col)

        mid = lambda a, b: None if a not in p or b not in p else ((p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2)
        for c in chains:
            if c[0] == 'trunk':
                hips = mid('hipF', 'hipR') or p.get('hipF') or p.get('hipR')
                if 'neck' in p and hips:
                    pale = min(sure['neck'], max(sure.get('hipF', 0), sure.get('hipR', 0))) < 1
                    for s in ('shoulderF', 'shoulderR', 'hipF', 'hipR'):
                        if s in p:
                            stick(p['neck'] if s[0] == 's' else hips, p[s], TRUNK, th['arm'], sure[s] < 1)
                    stick(p['neck'], hips, TRUNK, th['trunk'], pale)
                if 'crown' in p and 'neck' in p:
                    a, b = np.array(p['neck']), np.array(p['crown'])
                    v = (b - a) / max(np.linalg.norm(b - a), 1)
                    rad = 0.125 * m
                    z = b - v * rad * 0.95
                    stick(tuple(a), tuple(z), TRUNK, th['arm'], False)
                    for q, col in ((rad + edge, (255, 255, 255)), (rad, TRUNK)):
                        d.ellipse((z[0] - q, z[1] - q, z[0] + q, z[1] + q), fill=col)
                continue
            for a, b in zip(c[0], c[0][1:]):
                if a in p and b in p:
                    stick(p[a], p[b], c[1], th[c[2]], min(sure[a], sure[b]) < 1)

    def board(self, d, a, b, wide, m, side, sure):
        v = b - a
        n = np.array([-v[1], v[0]]) / max(np.linalg.norm(v), 1)
        up = []
        for u in np.linspace(0, 1, 40):                   # square tail, widest a little behind the middle, pointed nose
            w = (0.42 + 0.58 * math.sin(math.pi / 2 * (u / 0.45) ** 0.8)) if u < 0.45 else math.cos((u - 0.45) / 0.55 * math.pi / 2) ** 0.62
            up.append((u, 0.5 * wide * w))
        out = [tuple(a + v * u + n * w) for u, w in up] + [tuple(a + v * u - n * w) for u, w in up[::-1]]
        fill = (255, 243, 196) if side != 'bottom' else (206, 198, 176)
        if sure < 1:
            fill = mix(fill, (240, 240, 240), 0.5)
        d.line(out + out[:2], fill=(255, 255, 255), width=int(0.055 * m), joint='curve')
        d.polygon(out, fill=fill)
        d.line(out + out[:2], fill=(40, 40, 44) if sure >= 1 else (130, 132, 138), width=int(0.02 * m), joint='curve')
        tip = [tuple(a + v * u + n * w) for u, w in up if u > 0.84] + [tuple(a + v * u - n * w) for u, w in up[::-1] if u > 0.84]
        d.polygon(tip, fill=(40, 40, 44) if sure >= 1 else (130, 132, 138))

    def veil(self, im, r, i, m):
        """White water over the surfer as high as the reader saw it, thin enough to see the sticks."""
        on, p = r.get('onSurfer') or 'none', r['p']
        if on == 'none' or not p:
            return
        y = lambda *k: np.mean([p[q][1] for q in k if q in p]) if any(q in p for q in k) else None
        top = dict(ankle=y('ankleF', 'ankleR'), knee=y('kneeF', 'kneeR'), hip=y('hipF', 'hipR'), chest=y('shoulderF', 'shoulderR', 'neck')).get(on)
        x = np.mean([q[0] for q in p.values()])
        if top is None:
            return
        low = min(q[1] for q in p.values()) - 0.25
        top = max(top, low + 0.3)
        W, H = im.size
        v = Image.new('L', (W // 8, H // 8), 0)
        q, rng, size = ImageDraw.Draw(v), np.random.default_rng(3), 0.17
        for _ in range(46):                               # a low heap of soft round pieces, widest at the bottom
            h = rng.random() ** 1.6
            a = self.xy(x + rng.normal(0, 0.36) * (1 - 0.5 * h), low + size + h * max(0.05, top - low - 2 * size), i)
            z = size * m * rng.uniform(0.7, 1.25)
            q.ellipse([c / 8 for c in (a[0] - z, a[1] - z, a[0] + z, a[1] + z)], fill=150)
        v = v.filter(ImageFilter.GaussianBlur(0.05 * m / 8)).resize((W, H), Image.BICUBIC)
        im.paste((252, 253, 253), (0, 0), v)


def text(d, xy, s, size, bold=False, fill=INK, anchor='la', most=None):
    while most and d.textlength(s, font=font(size, bold)) > most and size > 18:
        size -= 1
    d.text(xy, s, font=font(size, bold), fill=fill, anchor=anchor)
    return d.textlength(s, font=font(size, bold))


def section(D, t):
    for n, s in enumerate(D['sections']):
        if s['from'] <= t < s['to'] or (n == len(D['sections']) - 1 and t >= s['from']):
            return s
    return None


def pill(d, x, y, game, size=30, lead='In our game: '):
    if game not in GAME:
        return
    c, w = GAME[game]
    n = d.textlength(lead + w, font=font(size, True))
    d.rounded_rectangle((x, y, x + n + size * 1.1, y + size * 1.55), size * 0.78, fill=c)
    d.text((x + size * 0.55, y + size * 0.77), lead + w, font=font(size, True), fill='white', anchor='lm')


def wrap(d, x, y, s, w, size, lines):
    while True:
        out, cur = [], ''
        for q in s.split():
            if d.textlength((cur + ' ' + q).strip(), font=font(size)) > w:
                out.append(cur)
                cur = q
            else:
                cur = (cur + ' ' + q).strip()
        out.append(cur)
        if len(out) <= lines or size <= 24:
            break
        size -= 2
    for k, q in enumerate(out):
        d.text((x, y + k * (size + 7)), q, font=font(size), fill=INK)


def soles(d, x, y, r, w=92, h=196):
    """The two feet, front above: the darker the more weight; grey where it isn't known."""
    f, load = r['front'], r['load']
    for k, (name, c) in enumerate((('Front foot', FRONT), ('Rear foot', REAR))):
        part = None if f is None else (f if k == 0 else 1 - f)
        X = x + k * 290
        fill = (226, 227, 229) if part is None else mix((244, 244, 244), c, 0.12 + 0.88 * min(1, part))
        q = [(0.5 + 0.5 * a, b) for a, b in ((-0.1, 0), (0.45, 0.03), (0.82, 0.14), (0.9, 0.3), (0.7, 0.5), (0.62, 0.68), (0.68, 0.86), (0.4, 0.985), (-0.05, 1), (-0.42, 0.95), (-0.55, 0.82), (-0.5, 0.62), (-0.72, 0.42), (-0.82, 0.22), (-0.6, 0.06))]
        if k:
            q = [(1 - a, b) for a, b in q]
        P = [(X + a * w, y + b * h) for a, b in q]
        P = curve(P)
        d.polygon(P, fill=fill)
        d.line(P + P[:2], fill=c if part is not None else (170, 172, 176), width=4, joint='curve')
        text(d, (X + w + 14, y + 22), name, 28, True, c)
        text(d, (X + w + 14, y + 62), 'not known' if part is None else f'about {round(part * 20) * 5} %', 28 if part is None else 32, part is not None, SOFT if part is None else INK)


def curve(P, n=8):
    P = np.array(P, float)
    out = []
    for k in range(len(P)):
        a, b, c, e = P[k - 1], P[k], P[(k + 1) % len(P)], P[(k + 2) % len(P)]
        for u in np.arange(n) / n:
            out.append(tuple(0.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u ** 3)))
    return out


def arrow(d, x, y, up, c, s=1.0):
    k = -1 if up else 1
    P = [(0, 34 * k), (30, 0), (12, 0), (12, -30 * k), (-12, -30 * k), (-12, 0), (-30, 0)]
    d.polygon([(x + a * s, y + b * s) for a, b in P], fill=c)


def panel(d, x, y, w, D, r, still=True):
    """Everything in numbers, beside the scene."""
    clip = D['source'] == 'clip'
    about = 'about ' if clip else ''
    sec = section(D, r['t'])
    text(d, (x, y), f"{r['t']:.1f} s", 40, True, SOFT)
    if sec:
        text(d, (x, y + 52), sec['name'], 46, True, most=w)
        pill(d, x, y + 116, sec.get('game'))
    elif D.get('title'):
        text(d, (x, y + 52), D['title'], 46, True, most=w)
    Y = y + 186
    d.line((x, Y - 12, x + w, Y - 12), fill=LINE, width=2)
    text(d, (x, Y), 'Speed over the ground', 30, False, SOFT)
    if r['v'] is None:
        text(d, (x, Y + 50), 'not known', 60, True, SOFT)
    else:
        n = text(d, (x - 4, Y + 30), f"{r['v'] * 3.6:.0f}", 128, True)
        text(d, (x + n + 12, Y + 62), 'km/h', 44, True)
        if clip:
            text(d, (x + n + 12, Y + 112), f"± {math.ceil(r['vErr'] * 3.6 - 0.3):.0f}", 32, False, SOFT)
        g = r['gain']
        gx = x + 306
        if g is None:
            text(d, (gx, Y + 66), 'gain: not known', 28, False, SOFT)
        else:
            k = round(abs(g) * 3.6)
            c = pace_colour(g) if k >= 2 else SOFT
            if k >= 2:
                arrow(d, gx + 30, Y + 78, g > 0, c, 1.1)
                text(d, (gx + 72, Y + 36), 'gaining' if g > 0 else 'losing', 36, True, c)
                text(d, (gx + 72, Y + 78), f'{about}{k} km/h', 30, True, c, most=w - 378)
                text(d, (gx + 72, Y + 114), 'per second', 26, False, SOFT)
            else:
                d.rounded_rectangle((gx + 4, Y + 72, gx + 56, Y + 84), 6, fill=c)
                text(d, (gx + 72, Y + 56), 'steady', 36, True, c)
        if sec and D.get('_from', {}).get(sec['from']) is not None:
            k = round((r['v'] - D['_from'][sec['from']]) * 3.6)
            s = f'{k:+d} km/h'.replace('-', '−') if k else 'the same speed'
            text(d, (x, Y + 166), f"since {'the turn' if 'turn' in sec['name'].lower() else 'this part'} began: {s}", 30, True, INK, most=w)
        bits = [('along', r['along']), ('up' if (r['up'] or 0) >= 0 else 'down', abs(r['up'] or 0)), ('to the beach' if (r['beach'] or 0) >= 0 else 'out to sea', abs(r['beach'] or 0))]
        s = '   '.join(f'{a} {abs(b) * 3.6:.0f}' for a, b in bits if b is not None)
        text(d, (x, Y + (204 if sec else 172)), s, 26, False, SOFT, most=w)
    Y += 250 if sec else 218                              # a ride without sections has no line about its start
    d.line((x, Y - 12, x + w, Y - 12), fill=LINE, width=2)
    text(d, (x, Y), 'Steepness under the board', 30, False, SOFT)
    u = r['under']
    if u is None:
        text(d, (x, Y + 42), 'not known', 44, True, SOFT)
    else:
        text(d, (x, Y + 32), f"{about}{min(90, round(u / 5) * 5 if clip else round(u))}°", 52, True)
    if r['face'] is not None and u is not None:
        text(d, (x + w, Y + 34), f"wave {about}{r['face']:.1f} m high", 26, False, SOFT, 'ra')
        text(d, (x + w, Y + 64), f"board at {round(min(1, max(0, r['share'])) * 20) * 5} % of it", 26, False, SOFT, 'ra')
    bar = (x, Y + 100, x + w, Y + 132)
    for k in range(w):
        d.line((x + k, bar[1], x + k, bar[3]), fill=blue(k / w * 80))
    d.rectangle(bar, outline=(120, 130, 140), width=1)
    for q, s in ((0, 'flat'), (30, '30°'), (60, '60°')):
        text(d, (x + w * q / 80, bar[3] + 16), s, 26, False, SOFT, 'la' if q == 0 else 'ma')
    text(d, (x + w, bar[3] + 16), 'wall', 26, False, SOFT, 'ra')
    if u is not None:
        q = x + w * min(u, 80) / 80
        q = min(max(q, x + 3), x + w - 3)
        d.polygon([(q, bar[3] - 8), (q - 15, bar[3] + 16), (q + 15, bar[3] + 16)], fill=INK, outline='white')
        d.line((q, bar[1], q, bar[3]), fill='white', width=4)
    Y += 196
    d.line((x, Y - 12, x + w, Y - 12), fill=LINE, width=2)
    if not D.get('feet', True):                           # never known in this clip: the room goes to our game
        if sec and sec.get('why'):
            wrap(d, x, Y, 'Our game: ' + sec['why'], w, 30, 3)
        return
    n = text(d, (x, Y), 'Weight on the feet', 30, False, SOFT)
    if r['load'] is not None:
        text(d, (x + w, Y), f"{'about ' if clip else ''}{r['load']:.1f} × the body" if r['load'] < 1.7 or not clip else 'about 1.7 × the body or more', 26, True, INK, 'ra', most=w - n - 20)
    soles(d, x + 6, Y + 42, r, 66, 132)


class Strip:
    """The whole ride as one strip: the speed with its error, the steepness under the board, the sections."""

    def __init__(self, D, x, y, w, h):
        self.D, self.box = D, (x, y, w, h)
        R = D['rows']
        self.t0, self.t1 = (0.0 if R[0]['t'] < 0.5 else R[0]['t']), R[-1]['t'] + 1 / FPS
        self.im = Image.new('RGB', (w, h), PAPER)
        d = ImageDraw.Draw(self.im)
        gh, top = h - 68, 8                               # the speed's field
        most = max([r['v'] * 3.6 for r in R if r['v'] is not None] + [30])
        self.most = 10 * math.ceil((most + 4) / 10)
        Y = lambda v: top + gh - gh * v / self.most
        # the steepness as the field's own ground
        for k in range(w):
            r = R[min(len(R) - 1, max(0, int(round((self.t0 + (self.t1 - self.t0) * (k + 0.5) / w - R[0]['t']) * FPS))))]
            c = (238, 238, 236) if r['under'] is None else blue(r['under'])
            d.line((k, top, k, top + gh), fill=c)
        for v in range(0, self.most + 1, 10 if self.most <= 40 else 20):
            d.line((0, Y(v), w, Y(v)), fill=(255, 255, 255), width=1)
        runs, run = [], []
        for r in R:
            if r['v'] is None:
                if len(run) > 1:
                    runs.append(run)
                run = []
            else:
                run.append((self.X(r['t']), r['v'] * 3.6, (r.get('vErr') or 0) * 3.6))
        if len(run) > 1:
            runs.append(run)
        if D['source'] == 'clip':
            m = Image.new('L', (w, h), 0)
            for q in runs:
                ImageDraw.Draw(m).polygon([(a, Y(min(self.most, b + e))) for a, b, e in q] + [(a, Y(max(0, b - e))) for a, b, e in q[::-1]], fill=120)
            self.im.paste((255, 255, 255), (0, 0), m)
        for q in runs:
            P = [(a, Y(b)) for a, b, _ in q]
            d.line(P, fill='white', width=10, joint='curve')
            d.line(P, fill=(20, 22, 28), width=5, joint='curve')
        for n, s in enumerate(D['sections']):
            a, b = self.X(max(s['from'], self.t0)), self.X(min(s['to'], self.t1))
            if b <= a:
                continue
            c = GAME.get(s.get('game'), ((150, 154, 160), ''))[0]
            d.rectangle((a + 1, top + gh + 6, b - 2, top + gh + 16), fill=c)
            if n and a > 0:
                d.line((a, top, a, top + gh), fill=(255, 255, 255), width=2)
        self.Y, self.top, self.gh = Y, top, gh

    def X(self, t):
        return (t - self.t0) / (self.t1 - self.t0) * self.box[2]

    def paste(self, im, t):
        x, y, w, h = self.box
        im.paste(self.im, (x, y))
        d = ImageDraw.Draw(im)
        q = x + self.X(t)
        d.line((q, y, q, y + self.top + self.gh + 16), fill=(225, 40, 40), width=5)
        d.ellipse((q - 9, y - 6, q + 9, y + 12), fill=(225, 40, 40))
        sec = section(self.D, t)
        if sec:
            a, b = (x + self.X(min(max(v, self.t0), self.t1)) for v in (sec['from'], sec['to']))
            c = GAME.get(sec.get('game'), ((150, 154, 160), ''))[0]
            d.rectangle((a + 1, y + self.top + self.gh + 4, b - 2, y + self.top + self.gh + 20), fill=c)
            half = d.textlength(sec['name'], font=font(30, True)) / 2
            text(d, (min(max((a + b) / 2, x + half), x + w - half), y + self.top + self.gh + 24), sec['name'], 30, True, INK, 'ma')
        for v in range(0, self.most + 1, 20):
            text(d, (x - 10, y + self.Y(v)), str(v), 24, False, SOFT, 'rm')


class Film:
    """One ride on one picture."""

    def __init__(self, D, side=1):
        self.D, self.scene = D, Scene(D, 1280, 790, side)
        self.strip = Strip(D, 70, 826, 1810, 244)

    def frame(self, i, note=None):
        r = self.D['rows'][i]
        im = Image.new('RGB', (1920, 1080), PAPER)
        im.paste(self.scene.draw(i), (0, 0))
        d = ImageDraw.Draw(im)
        d.line((1280, 0, 1280, 790), fill=LINE, width=2)
        self.key(d, 22, 18)
        if note:
            text(d, (1258, 18), note, 30, True, SOFT, 'ra')
        if not r['p'] and self.hidden(i):
            n = d.textlength(self.hidden(i), font=font(32, True)) / 2 + 30
            d.rounded_rectangle((640 - n, 80, 640 + n, 140), 26, fill=(255, 255, 255))
            text(d, (640, 110), self.hidden(i), 32, True, SOFT, 'mm')
        panel(d, 1312, 18, 576, self.D, r)
        self.strip.paste(im, r['t'])
        text(d, (22, 806), 'km/h', 22, False, SOFT)
        return im

    def hidden(self, i):
        R = self.D['rows']
        return 'The surfer is not in the picture yet' if not any(q['p'] for q in R[:i]) else 'The surfer can\'t be seen here'

    def key(self, d, x, y):
        for c, s in ((FRONT, 'front arm and leg'), (REAR, 'rear arm and leg')):
            d.rounded_rectangle((x, y + 9, x + 44, y + 23), 7, fill=c)
            x += 54 + text(d, (x + 54, y), s, 26, False, INK) + 26
        for c, s in ((GAIN, 'gains speed'), (LOSS, 'loses speed')):
            d.line((x, y + 16, x + 40, y + 16), fill=c, width=8)
            x += 50 + text(d, (x + 50, y), s, 26, False, INK) + 26
        if self.D['source'] == 'clip':
            text(d, (22, y + 36), 'pale: hidden, guessed' + ('.  dark arm: front or rear not certain' if any(r.get('arms') == 'dark' for r in self.D['rows']) else ''), 26, False, SOFT)


def main(w):
    opt = {}
    while any(q.startswith('--') for q in w):
        k = next(n for n, q in enumerate(w) if q.startswith('--'))
        opt[w[k][2:]] = w[k + 1]
        del w[k:k + 2]
    D = json.load(open(w[0]))
    if opt.get('title'):
        D['title'] = opt['title']
    side = -1 if opt.get('way', D.get('way')) == 'left' else 1
    D['feet'] = any(r['front'] is not None for r in D['rows'])
    D['_from'] = {}                                       # the speed at the start of every part; where it isn't known there, nothing is told
    for q in D['sections']:
        D['_from'][q['from']] = next((r['v'] for r in D['rows'] if 0 <= r['t'] - q['from'] < 0.06 and r['v'] is not None), None)
    film, R = Film(D, side), D['rows']
    if 'sheet' in opt:
        ts = [float(q) for q in opt['sheet'].split(',')]
        O = Image.new('RGB', (1920 * 2, 1080 * ((len(ts) + 1) // 2)), 'white')
        for n, t in enumerate(ts):
            i = int(np.argmin([abs(r['t'] - t) for r in R]))
            O.paste(film.frame(i), (n % 2 * 1920, n // 2 * 1080))
        O.save(w[1], quality=90)
        return
    a, b, slow = float(opt.get('from', -99)), float(opt.get('to', 1e9)), int(opt.get('slow', 1))
    part, parts = (int(q) for q in opt.get('part', '0/1').split('/'))
    os.makedirs(w[1], exist_ok=True)
    n = int(opt.get('first', 0))
    note = f'{slow} times slower' if slow > 1 else None
    for i, r in enumerate(R):
        if not a <= r['t'] <= b:
            continue
        if i % parts == part:
            im = film.frame(i, note)
            for k in range(slow):
                im.save(os.path.join(w[1], f'{n + k:05d}.jpg'), quality=93, subsampling=0)
        n += slow


if __name__ == '__main__':
    main(sys.argv[1:])
