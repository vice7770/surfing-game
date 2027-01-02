"""The pressure map painted on a still: a matte grey body along the traced limbs, each part coloured by how hard it works, and the two soles.
The same rules for a clip's still and for a picture of the game: `paint(still, joints, metre, share)` and `soles(...)`. Used by sheet makers; no still is in the repository.
  joints: name -> (x, y) in the still's pixels ('hips', 'neck', 'head', 'shoulder left', ...), depth: name -> nearness to the lens (bigger is nearer)
  faint: joints that were not seen; their limbs are drawn as a shadow of a limb, without heat
  arms: how much thicker this body's arms are than a slim surfer's
  metre: pixels a metre, share: joint -> 0..1 of what a grown person can hold there"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
# One hue, pale to deep: nothing, then sand, orange, deep red. Fixed for every picture.
STOPS = [(0.0, (196, 196, 196)), (0.15, (250, 226, 196)), (0.4, (250, 158, 78)), (0.7, (222, 74, 26)), (1.0, (122, 8, 10))]
def heat(v):
    v = np.clip(np.asarray(v, float), 0, 1); return np.stack([np.interp(v, [s for s, _ in STOPS], [c[i] for _, c in STOPS]) for i in range(3)], -1)
SIDES = ('left', 'right')
# Limb: from, to, radius at both ends (m), and the heat along it: (joint, where the heat is most, 0..1 along, its spread)
def limbs():
    out = []
    for s in SIDES:
        out += [(f'hip {s}', f'knee {s}', .088, .058, [(f'hip {s}', 0.0, .28), (f'knee {s}', .85, .30)]),
                (f'knee {s}', f'ankle {s}', .060, .038, [(f'knee {s}', -.05, .20), (f'ankle {s}', .5, .32)]),
                (f'ankle {s}', f'toe {s}', .042, .034, [(f'ankle {s}', 0.0, .35)]),
                (f'shoulder {s}', f'elbow {s}', .056, .042, [(f'shoulder {s}', 0.0, .32)]),
                (f'elbow {s}', f'hand {s}', .042, .030, []), (f'hand {s}', f'knuckle {s}', .034, .028, [])]
    return out
def capsule(shape, a, b, ra, rb, k=1):
    """Share along a-b and the distance over the radius, for every pixel near it; None where it lies outside."""
    h, w = shape; a, b = np.array(a, float), np.array(b, float); r = max(ra, rb) + 2
    x0, x1 = int(max(0, min(a[0], b[0]) - r)), int(min(w, max(a[0], b[0]) + r + 1)); y0, y1 = int(max(0, min(a[1], b[1]) - r)), int(min(h, max(a[1], b[1]) + r + 1))
    if x1 <= x0 or y1 <= y0: return None
    X, Y = np.meshgrid(np.arange(x0, x1), np.arange(y0, y1)); d = b - a; L2 = max(1e-6, d @ d)
    t = ((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / L2; c = np.clip(t, 0, 1); dist = np.hypot(X - a[0] - c * d[0], Y - a[1] - c * d[1]); rad = ra + (rb - ra) * c
    return (slice(y0, y1), slice(x0, x1)), c, dist / rad, rad
def paint(still, J, metre, share, depth=None, cover=.8, unknown=(), head=.3, faint=(), arms=1.):
    im = np.asarray(still.convert('RGB'), float).copy(); H, W = im.shape[:2]; lay = np.zeros((H, W, 3)); mask = np.zeros((H, W)); light = np.ones((H, W)); depth = depth or {}
    sh = {k: (0 if k in unknown else v) for k, v in share.items()}
    near = lambda *k: np.mean([depth.get(q, 0) for q in k])
    parts = []
    for a, b, ra, rb, hs in limbs():
        if a.split()[0] in ('shoulder', 'elbow', 'hand'): ra, rb = ra * arms, rb * arms
        if J.get(a) is not None and J.get(b) is not None: parts.append((near(a, b), 'limb', (a, b, ra, rb, hs)))
    if all(J.get(k) is not None for k in ('neck', 'hip left', 'hip right', 'shoulder left', 'shoulder right')): parts.append((near('neck', 'hip left', 'hip right') + .01, 'trunk', None))
    if J.get('head') is not None and head: parts.append((near('head') + .02, 'head', None))
    full = [1.]
    def put(sl, a, colour):
        m = a[..., None]; lay[sl] = lay[sl] * (1 - m) + colour * m; mask[sl] = np.maximum(mask[sl], a); light[sl] = light[sl] * (1 - a) + full[0] * a
    for _, kind, q in sorted(parts, key=lambda p: p[0]):
        full[0] = head if kind == 'head' else 1.
        if kind == 'limb':
            a, b, ra, rb, hs = q; unseen = a in faint or b in faint; full[0] = .4 if unseen else 1.; hs = [] if unseen else hs; c = capsule((H, W), J[a], J[b], ra * metre, rb * metre)
            if c is None: continue
            sl, t, d, rad = c; v = np.zeros_like(t)
            for j, at, wide in hs: v = np.maximum(v, sh.get(j, 0) * np.exp(-.5 * ((t - at) / wide) ** 2))
            put(sl, np.clip((1 - d) * rad / 1.5, 0, 1), heat(v) * (.62 + .38 * np.sqrt(np.clip(1 - d * d, 0, 1)))[..., None])
        elif kind == 'trunk':
            hips = (np.array(J['hip left'], float) + J['hip right']) / 2; neck = np.array(J['neck'], float); best = None
            # A bundle of capsules from each shoulder and the neck to each hip, drawn as one body.
            cs = [capsule((H, W), J[f'shoulder {s}'], J[f'hip {s}'], .075 * metre, .09 * metre) for s in SIDES] + [capsule((H, W), neck, hips, .10 * metre, .115 * metre), capsule((H, W), J['shoulder left'], J['shoulder right'], .06 * metre, .06 * metre), capsule((H, W), J['hip left'], J['hip right'], .09 * metre, .09 * metre)]
            D = np.full((H, W), 9.); 
            for c in cs:
                if c: D[c[0]] = np.minimum(D[c[0]], c[2])
            Y, X = np.mgrid[0:H, 0:W]; ax = neck - hips; L2 = max(1, ax @ ax); t = ((X - hips[0]) * ax[0] + (Y - hips[1]) * ax[1]) / L2
            v = sh.get('back', 0) * np.exp(-.5 * ((t - .18) / .17) ** 2)
            for s in SIDES:
                for j, r in ((f'hip {s}', .10), (f'shoulder {s}', .075)): v = np.maximum(v, sh.get(j, 0) * np.exp(-.5 * (np.hypot(X - J[j][0], Y - J[j][1]) / (r * metre)) ** 2))
            put((slice(0, H), slice(0, W)), np.clip((1 - D) * .1 * metre / 1.5, 0, 1), heat(v) * (.62 + .38 * np.sqrt(np.clip(1 - D * D, 0, 1)))[..., None])
        else:
            n, h = np.array(J['neck'], float), np.array(J['head'], float); c = capsule((H, W), n, h, .05 * metre, .05 * metre); u = (h - n) / max(1, np.hypot(*(h - n)))
            if c: put(c[0], np.clip((1 - c[2]) * c[3] / 1.5, 0, 1), heat(np.zeros_like(c[1])) * (.62 + .38 * np.sqrt(np.clip(1 - c[2] ** 2, 0, 1)))[..., None])
            c = capsule((H, W), h + u * .03 * metre, h + u * .12 * metre, .085 * metre, .09 * metre)
            if c: put(c[0], np.clip((1 - c[2]) * c[3] / 1.5, 0, 1), heat(np.zeros_like(c[1])) * (.62 + .38 * np.sqrt(np.clip(1 - c[2] ** 2, 0, 1)))[..., None])
    m = (mask * light * cover)[..., None]; return Image.fromarray(np.clip(im * (1 - m) + lay * m, 0, 255).astype('uint8'))
def font(n): return ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', n)
# A bare sole, heel at 0 and toes at 1 along, half width across (share of the length), outer side +.
SOLE_OUT = [(0, .02), (.03, .09), (.1, .125), (.2, .125), (.35, .115), (.5, .125), (.65, .16), (.76, .175), (.86, .165), (.94, .12), (.985, .05), (1, 0)]
SOLE_IN = [(0, .02), (.03, .09), (.1, .12), (.2, .105), (.35, .06), (.5, .055), (.65, .12), (.76, .17), (.86, .185), (.95, .16), (.99, .08), (1, 0)]
def soles(size, front, load, along=(None, None), goofy=False, err=None, spread=.11, out_of=1.2, say=True):
    """The two feet on the board from above, nose up: toes to the right for Regular (left foot in front), to the left for Goofy. `front`: share; `along`: where on each sole, 0 heel..1 toes, None: not known (the heat then lies over the whole sole)."""
    k = 2; W, H = size[0] * k, size[1] * k; im = Image.new('RGB', (W, H), (246, 246, 244)); d = ImageDraw.Draw(im); L = W * .50; cx = W * .5; sg = -1 if goofy else 1
    # the board's outline
    bw = W * .43; ys = np.linspace(-.06, 1.12, 60); wid = lambda y: bw * np.interp(y, [-.3, 0, .35, .8, 1.0, 1.15], [.12, .62, .93, 1, .9, .72])
    d.polygon([(cx - wid(y), y * H) for y in ys] + [(cx + wid(y), y * H) for y in ys[::-1]], fill=(232, 232, 228), outline=(190, 190, 186))
    shares = (front, 1 - front); arr = np.asarray(im, float).copy(); Y, X = np.mgrid[0:H, 0:W]
    for i, (cy, turn) in enumerate(((.31, 22), (.72, 4))):
        a = np.radians(turn); ux = np.array([sg * np.cos(a), -np.sin(a)]); vx = np.array([ux[1], -ux[0]]) * (1 if sg < 0 else -1) * (-1 if i == 0 else 1)  # the little toe: nose side on the front foot, tail side on the rear
        o = np.array([cx, cy * H]) - ux * L * .5; pts = [tuple(o + ux * L * s + vx * L * w) for s, w in SOLE_OUT] + [tuple(o + ux * L * s - vx * L * w) for s, w in SOLE_IN[::-1]]
        mk = Image.new('L', (W, H), 0); ImageDraw.Draw(mk).polygon(pts, fill=255); m = np.asarray(mk.filter(ImageFilter.GaussianBlur(k * .7)), float) / 255
        s = ((X - o[0]) * ux[0] + (Y - o[1]) * ux[1]) / L; w = ((X - o[0]) * vx[0] + (Y - o[1]) * vx[1]) / L; f = shares[i] * load / out_of
        v = f * (np.exp(-.5 * (((s - along[i]) / spread) ** 2 + (w / .10) ** 2)) if along[i] is not None else np.full(X.shape, .8))
        col = heat(np.maximum(v, 0)); arr = arr * (1 - m[..., None]) + col * m[..., None]
    im = Image.fromarray(np.clip(arr, 0, 255).astype('uint8')); d = ImageDraw.Draw(im)
    for i, cy in enumerate((.31, .72)):
        if not say: continue
        t = f'{shares[i] * load:.2f}' + (f' ±{err[i]:.2f}' if err else ''); f = font(int(H * .072)); w = d.textlength(t, font=f); d.text((W - w - 6 * k, (cy + .115) * H), t, font=f, fill=(20, 20, 20))
    return im.resize(size, Image.LANCZOS)
def legend(w, h):
    im = Image.new('RGB', (w, h), 'white'); a = np.asarray(im).copy(); bar = heat(np.linspace(0, 1, w - 20))[None].repeat(h // 2, 0); a[2:2 + h // 2, 10:w - 10] = bar.astype('uint8'); return Image.fromarray(a)
