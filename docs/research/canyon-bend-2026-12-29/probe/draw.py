"""Pictures from `look.ts`'s files, PIL and numpy only.
  draw.py above <look path> <wave> <out.jpg> <seconds,...> [plain|drawn] [x from,x to] [z from,z to]   the wave from above at the named moments (needs SHOTS)
  draw.py lines <look path> <wave> <out.jpg>                         crest line, steepness and place of the surfers, every half second
  draw.py numbers <look path...>                                    the table of bends"""
import json, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

def font(size, bold=False):
    for name in (['/System/Library/Fonts/Supplemental/Arial Bold.ttf'] if bold else ['/System/Library/Fonts/Supplemental/Arial.ttf']):
        try: return ImageFont.truetype(name, size)
        except OSError: pass
    return ImageFont.load_default()

def shade(eta, white, dz=0.5):
    """A sunlit look from straight above: light from the beach side and the left, foam white."""
    gz, gx = np.gradient(eta, dz, 1.0)
    n = np.stack([-gx, np.ones_like(eta), -gz], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    sun = np.array([-0.35, 0.72, 0.6]); sun /= np.linalg.norm(sun)
    lit = np.clip((n @ sun), 0, 1)
    deep = np.array([18, 62, 84.0]); light = np.array([150, 214, 214.0])
    k = np.clip((lit - 0.35) / 0.65, 0, 1)[..., None]
    rgb = deep + (light - deep) * k
    w = np.clip((white - 0.12) / 0.25, 0, 1)[..., None] * 0.85
    return rgb * (1 - w) + 250 * w

def smooth(a, n):
    a = np.asarray(a, float); k = np.ones(n) / n
    return np.convolve(np.pad(a, n // 2, mode='edge'), k, 'valid')[:len(a)]

def load(path): return json.load(open(path + '.json'))
def wave_of(look, k): return next(w for w in look['waves'] if w['wave'] == k)
def frame_at(wave, t): return min(wave['frames'], key=lambda f: abs(f['t'] - t))
def surfer_at(wave, hand, t):
    s = next((q for q in wave['surfers'] if q['hand'] == hand), None)
    if not s: return None
    rows = s['rows']; r = min(rows, key=lambda r: abs(r[0] - t))
    return r if abs(r[0] - t) < 0.11 else None

def bend(x, z, at, half=5):
    """The crest's way at `at`, degrees off the shore line (+: the left end lies further in to the beach), over 2 * half metres."""
    m = np.abs(x - at) <= half
    return math.degrees(math.atan(-np.polyfit(x[m], z[m], 1)[0]))

COLORS = {'stand': (255, 214, 60), 'own': (255, 214, 60), 'line': (255, 96, 60)}

def above(path, k, out, moments, kind='drawn', xs=(20, 160), zs=(-240, -130), scale=4, cols=None, marks=True, hands=('stand', 'line')):
    look, meta = load(path), json.load(open(path + '.shots.json')); data = np.fromfile(path + '.shots.bin', np.float32)
    w, x0, z0 = meta['w'], meta['x0'], meta['z0']; wave = wave_of(look, k); tiles = []; off = 0; found = {}
    for s in meta['shots']:
        n = s['rows'] * w; a = [data[off + i * n:off + (i + 1) * n].reshape(s['rows'], w) for i in range(3)]; off += 3 * n
        if s['wave'] == k: found[s['after']] = (s, a)
    for t in moments:
        s, (plain, drawn, white) = found[t]; eta = drawn if kind == 'drawn' else plain
        i0, i1, r0, r1 = int(xs[0] - x0), int(xs[1] - x0) + 1, int((zs[0] - z0) * 2), int((zs[1] - z0) * 2) + 1
        img = Image.fromarray(np.uint8(shade(eta[r0:r1, i0:i1], white[r0:r1, i0:i1]))).resize(((i1 - i0) * scale, (r1 - r0) * scale // 2), Image.BICUBIC)
        d = ImageDraw.Draw(img); f = frame_at(wave, t); X = np.arange(w) + x0; put = lambda x, z: ((x - xs[0]) * scale, (z - zs[0]) * scale)
        if marks:
            zc = np.array(f['zd' if kind == 'drawn' else 'z'], float); sel = (X >= xs[0]) & (X <= xs[1])
            d.line([put(a, b) for a, b in zip(X[sel], zc[sel])], fill=(230, 40, 40), width=2)
            for hand in hands:
                r = surfer_at(wave, hand, t)
                if r and r[1] != 3:
                    px, pz = put(r[2], r[4]); d.ellipse([px - 5, pz - 5, px + 5, pz + 5], fill=COLORS[hand], outline=(0, 0, 0))
        d.rectangle([0, 0, 118, 24], fill=(255, 255, 255)); d.text((6, 4), f'{t:+.1f} s', fill=(0, 0, 0), font=font(16, True))
        tiles.append(img)
    cols = cols or (2 if len(tiles) <= 4 else 3); tw, th = tiles[0].size; rows = -(-len(tiles) // cols)
    sheet = Image.new('RGB', (cols * (tw + 8) + 8, rows * (th + 8) + 8), (255, 255, 255))
    for i, im in enumerate(tiles): sheet.paste(im, (8 + (i % cols) * (tw + 8), 8 + (i // cols) * (th + 8)))
    sheet.save(out, quality=92); print(out, sheet.size)

def lines(path, k, out, ts=None, xs=(20, 160)):
    """Two charts: where the crest is, every half second, and how steep the front is along it, each line in its own colour; the surfers as dots."""
    look = load(path); wave = wave_of(look, k); X = np.arange(look['w']) + look['x0']; sel = (X >= xs[0]) & (X <= xs[1])
    ts = ts or [t / 2 for t in range(-2, 21)]; Wd, Hd = 1500, 1150; img = Image.new('RGB', (Wd, Hd), (255, 255, 255)); d = ImageDraw.Draw(img)
    def axes(x, y, w, h, y0, y1, title, step):
        d.rectangle([x, y, x + w, y + h], outline=(120, 120, 120)); d.text((x, y - 24), title, fill=(0, 0, 0), font=font(16, True))
        for v in np.arange(math.ceil(y0 / step) * step, y1 + 1e-6, step):
            py = y + (v - y0) / (y1 - y0) * h; d.line([x, py, x + w, py], fill=(228, 228, 228)); d.text((x - 44, py - 8), f'{v:g}', fill=(60, 60, 60), font=font(13))
        for v in range(int(xs[0]), int(xs[1]) + 1, 20):
            px = x + (v - xs[0]) / (xs[1] - xs[0]) * w; d.line([px, y, px, y + h], fill=(228, 228, 228)); d.text((px - 10, y + h + 4), str(v), fill=(60, 60, 60), font=font(13))
        return lambda a, b: (x + (a - xs[0]) / (xs[1] - xs[0]) * w, y + (b - y0) / (y1 - y0) * h)
    zz = [np.array(frame_at(wave, t)['z'], float)[sel] for t in ts]; lo, hi = min(z.min() for z in zz) - 4, max(z.max() for z in zz) + 4
    pa = axes(60, 40, Wd - 90, 620, lo, hi, f'{look["swell"]} {look["seed"]}, wave {k}: the crest from above, sea at the top (m); one line each half second from {ts[0]:g} to {ts[-1]:g} s after the catch; white: thick', 10)
    pb = axes(60, 730, Wd - 90, 380, 80, 0, 'steepest place of the front, degrees (thin: the solver, thick: with the wall)', 10)
    for n, t in enumerate(ts):
        f = frame_at(wave, t); c = tuple(int(v) for v in (np.array([20, 60, 200]) * (1 - n / len(ts)) + np.array([220, 40, 30]) * n / len(ts))); z = np.array(f['zd'], float)[sel]; white = np.array(f['white'])[sel]; x = X[sel]
        d.line([pa(a, b) for a, b in zip(x, z)], fill=c, width=1)
        for i in range(len(x) - 1):
            if white[i]: d.line([pa(x[i], z[i]), pa(x[i + 1], z[i + 1])], fill=c, width=5)
        d.text(pa(x[-1] - 6, z[-1] - 0.5), f'{t:g}', fill=c, font=font(11))
        if abs(t - round(t)) < 1e-6:
            d.line([pb(a, b) for a, b in zip(x, np.array(f['a'], float)[sel])], fill=c, width=1); d.line([pb(a, b) for a, b in zip(x, np.array(f['ad'], float)[sel])], fill=c, width=2)
        for hand in ('stand', 'line'):
            r = surfer_at(wave, hand, t)
            if r and r[1] != 3: px, py = pa(r[2], r[4]); d.ellipse([px - 4, py - 4, px + 4, py + 4], fill=COLORS[hand], outline=(0, 0, 0))
    img.save(out, quality=92); print(out)

def numbers(paths):
    """At the surfer that rides along the wave and at the usual place: how the crest lies, how it bends, how steep and how fast, second by second."""
    for path in paths:
        look = load(path); X = np.arange(look['w']) + look['x0']
        for wave in look['waves']:
            stood = {q['hand']: (None if q['stand'] is None else round(q['stand'] - q['pop'], 1), None if q['fell'] is None else round(q['fell'] - q['pop'], 1)) for q in wave['surfers'] if q['hand'] != 'swim'}
            print(f"\n{look['swell']} {look['seed']} wave {wave['wave']} caught {wave['catch']}  up/down after the catch {stood}")
            print('   t    x_s  height  own  wall | way of the crest at x_s, 15 and 30 m ahead, 15 behind | crest speed at x_s | white at')
            for t in (-1, 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 12):
                f = frame_at(wave, t)
                if abs(f['t'] - t) > 0.11: continue
                s = surfer_at(wave, 'line', t) or surfer_at(wave, 'stand', t) or surfer_at(wave, 'swim', t); xs = s[2] if s else 105.0
                if s and s[1] == 3: xs = s[2]
                z = np.array(f['z'], float); zd = np.array(f['zd'], float); i = int(round(xs)) - look['x0']
                a, b = frame_at(wave, t - 0.3), frame_at(wave, t + 0.3); dt = max(0.1, b['t'] - a['t']); c = (np.array(b['z'], float)[i - 2:i + 3].mean() - np.array(a['z'], float)[i - 2:i + 3].mean()) / dt
                white = [int(x) for x, w in zip(X, f['white']) if w and 0 <= x <= 170]; h = np.array(f['y'], float) - np.array(f['low'], float)
                span = f'{min(white)}..{max(white)}' if white else '-'
                print(f"{f['t']:5.1f} {xs:6.1f} {h[i-2:i+3].mean():6.2f} {np.array(f['a'],float)[i-2:i+3].mean():5.0f} {np.array(f['ad'],float)[i-2:i+3].mean():5.0f} | {bend(X, z, xs):6.1f} {bend(X, z, xs-15):6.1f} {bend(X, z, xs-30):6.1f} {bend(X, z, xs+15):6.1f} | {c:5.1f} | {span}")

if __name__ == '__main__':
    mode, *a = sys.argv[1:]
    pair = lambda s: tuple(float(v) for v in s.split(','))
    if mode == 'above': above(a[0], int(a[1]), a[2], [float(v) for v in a[3].split(',')], a[4] if len(a) > 4 else 'drawn', *(pair(v) for v in a[5:7]))
    elif mode == 'lines': lines(a[0], int(a[1]), a[2], None, *(pair(v) for v in a[3:4]))
    elif mode == 'numbers': numbers(a)
