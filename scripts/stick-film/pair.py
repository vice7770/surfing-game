"""The real surfer above ours: the same move, the same scale of metres, blues and km/h, lined up where the board passes a quarter of the wave's height on its way up.
   pair.py <pairs.json> <folder> [--part k/n]      the film: each pair at real speed, then slowed
   pair.py <pairs.json> <name> --sheet             one picture of six moments for each pair: <name>-1.jpg ...
   pairs.json: [{"title", "real": [recon.json, from, to, name], "ours": [recon.json, from, to, name, note], "slow": 4}], from and to being where the turn is looked for, s"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

import draw as W
from draw import FPS, INK, LINE, PAPER, SOFT, text

H, LOW, QUARTER = 432, -0.62, 0.25


def crossing(R, a, b, up):
    """When the board passes a quarter of the wave's height, s."""
    last = None
    for r in R:
        if r['share'] is None or not a <= r['t'] <= b:
            continue
        if last and (last[1] < QUARTER <= r['share'] if up else last[1] >= QUARTER > r['share']):
            return last[0] + (QUARTER - last[1]) / (r['share'] - last[1]) * (r['t'] - last[0])
        last = (r['t'], r['share'])
    return None


class Side:
    def __init__(self, file, a, b, name, note='', metre=None):
        self.D = json.load(open(file))
        self.R, self.name, self.note, self.clip = self.D['rows'], name, note, self.D['source'] == 'clip'
        self.a = crossing(self.R, a, b, True)
        self.b = crossing(self.R, self.a + 0.1, b, False)
        self.falls = self.b is None                       # the ride ended before the board came down again
        self.b = self.b if self.b is not None else min(b, self.R[-1]['t'])
        T = [r for r in self.R if self.a - 1e-6 <= r['t'] <= self.b + 1e-6]
        top = max(T, key=lambda r: r['share'])
        slow = min(T, key=lambda r: r['v'])
        self.found = dict(into=T[0]['v'] * 3.6, slow=slow['v'] * 3.6, out=T[-1]['v'] * 3.6, high=round(min(1, top['share']) * 20) * 5, metres=min(1, top['share']) * top['face'], face=top['face'],
                          steep=min(90, max(r['under'] for r in T)), time=self.b - self.a, err=max(r.get('vErr') or 0 for r in T) * 3.6)

    def tops(self, before, after):
        return max([q[1] for r in self.R if self.a - before <= r['t'] <= self.a + after for q in r['p'].values()] + [0])

    def scene(self, metre):
        self.view = W.Scene(self.D, 1280, H, -1 if self.D.get('way') == 'left' else 1, metre, LOW)

    def row(self, t):
        """The row `t` seconds after the quarter; None once the ride is over."""
        t += self.a
        i = int(np.argmin([abs(r['t'] - t) for r in self.R]))
        return i, t > self.R[-1]['t'] + 0.5 / FPS


def half(im, d, y, s, t):
    i, over = s.row(t)
    r = s.R[i]
    im.paste(s.view.draw(i), (0, y))
    n = max(d.textlength(s.name, font=W.font(38, True)), d.textlength(s.note, font=W.font(26)) if s.note else 0)
    d.rounded_rectangle((8, y + 8, n + 36, y + (96 if s.note else 62)), 12, fill=PAPER)
    text(d, (20, y + 14), s.name, 38, True)
    if s.note:
        text(d, (20, y + 60), s.note, 26, False, SOFT)
    if over:
        n = d.textlength('The surfer falls here', font=W.font(32, True))
        d.rounded_rectangle((1236 - n, y + 8, 1272, y + 56), 12, fill=PAPER)
        text(d, (1254, y + 14), 'The surfer falls here', 32, True, W.LOSS, 'ra')
    x, w, about = 1312, 576, 'about ' if s.clip else ''
    if over:                                              # no numbers once nobody rides
        text(d, (x, y + 150), 'The ride is over', 50, True, SOFT)
        text(d, (x, y + 214), f"{s.found['time']:.1f} s after the turn began", 32, False, SOFT)
        return
    text(d, (x, y + 14), 'Speed over the ground', 28, False, SOFT)
    if r['v'] is None:
        text(d, (x, y + 60), 'not known', 50, True, SOFT)
    else:
        n = text(d, (x - 4, y + 42), f"{r['v'] * 3.6:.0f}", 116, True)
        text(d, (x + n + 10, y + 72), 'km/h', 40, True)
        if s.clip:
            text(d, (x + n + 10, y + 118), f"± {math.ceil(r['vErr'] * 3.6 - 0.3):.0f}", 30, False, SOFT)
        k, c = round(abs(r['gain'] or 0) * 3.6), W.pace_colour(r['gain'])
        if k >= 2:
            W.arrow(d, x + 326, y + 108, r['gain'] > 0, c)
            text(d, (x + 368, y + 62), 'gaining' if r['gain'] > 0 else 'losing', 34, True, c)
            text(d, (x + 368, y + 100), f'{about}{k} km/h', 30, True, c, most=w - 368)
            text(d, (x + 368, y + 134), 'per second', 26, False, SOFT)
        else:
            text(d, (x + 368, y + 84), 'steady', 34, True, SOFT)
    d.line((x, y + 190, x + w, y + 190), fill=LINE, width=2)
    text(d, (x, y + 204), 'Steepness under the board', 28, False, SOFT)
    u = r['under']
    text(d, (x, y + 236), 'not known' if u is None else f"{about}{min(90, round(u / 5) * 5 if s.clip else round(u))}°", 50, True, SOFT if u is None else INK)
    if u is not None:
        text(d, (x + w, y + 250), f"at {round(min(1, max(0, r['share'])) * 20) * 5} % of {r['face']:.1f} m", 28, False, SOFT, 'ra')
    top, bot = y + 306, y + 342
    for k in range(w):
        d.line((x + k, top, x + k, bot), fill=W.blue(k / w * 80))
    for q, z, an in ((0, 'flat', 'la'), (30, '30°', 'ma'), (60, '60°', 'ma'), (80, 'wall', 'ra')):
        text(d, (x + w * q / 80, bot + 18), z, 26, False, SOFT, an)
    if u is not None:
        q = min(max(x + w * min(u, 80) / 80, x + 3), x + w - 3)
        d.line((q, top, q, bot), fill='white', width=4)
        d.polygon([(q, bot - 8), (q - 15, bot + 16), (q + 15, bot + 16)], fill=INK, outline='white')


def words(a, b, falls):
    """What is different, ours against the real one, in plain words; differences inside the clip's own error are called the same."""
    d = round(b['metres'], 1) - round(a['metres'], 1)
    high = 'as high' if abs(d) < 0.3 else f"{abs(d):.1f} m {'higher' if d > 0 else 'lower'}"
    d = (round(b['steep'] / 5) - round(a['steep'] / 5)) * 5
    steep = 'as steep' if abs(d) < 10 else f"{abs(d)}° {'steeper' if d > 0 else 'less steep'}"
    sp = lambda k: (lambda d: 'about the same' if abs(d) < a['err'] else f"{abs(d):.0f} km/h {'faster' if d > 0 else 'slower'}")(round(b[k]) - round(a[k]))
    d = round(b['time'], 1) - round(a['time'], 1)
    time = 'the same' if abs(d) < 0.15 else f"{abs(d):.1f} s {'longer' if d > 0 else 'shorter'}"
    return high, steep, sp('into'), sp('out'), 'over before the turn is' if falls else time


def table(d, y, A, B):
    a, b = A.found, B.found
    X = (190, 530, 800, 1110, 1420, 1900)
    for x, q in zip(X, ('Highest place', 'Steepest', 'Speed going in', 'Speed coming out', 'Time of the turn')):
        text(d, (x, y), q, 28, False, SOFT)
    for k, (name, f, s) in enumerate((('Real', a, A), ('Ours', b, B))):
        Y, e = y + 36 + 44 * k, 'about ' if s.clip else ''
        text(d, (20, Y), name, 36, True)
        for x, q in zip(X, (f"{e}{f['metres']:.1f} m ({f['high']} %)", f"{e}{round(f['steep'] / 5) * 5}°", f"{e}{f['into']:.0f} km/h", f"{e}{f['out']:.0f} km/h" + (', falling' if s.falls else ''), f"{f['time']:.1f} s" + (', then a fall' if s.falls else ''))):
            text(d, (x, Y), q, 34, True)
    d.line((20, y + 130, 1900, y + 130), fill=LINE, width=2)
    text(d, (20, y + 144), 'Ours is', 32, True, W.LOSS)
    for x, q in zip(X, words(a, b, B.falls)):
        text(d, (x, y + 144), q, 32, True, W.LOSS)


class Pair:
    def __init__(self, q):
        self.A, self.B, self.slow = Side(*q['real']), Side(*q['ours']), int(q.get('slow', 4))
        self.before = 0.7
        self.after = max(self.A.found['time'], self.B.found['time']) + 0.35
        m = min(H / (s.tops(self.before, self.after) + 0.3 - LOW) for s in (self.A, self.B))
        for s in (self.A, self.B):
            s.scene(m)

    def frame(self, t, note):
        im = Image.new('RGB', (1920, 1080), PAPER)
        d = ImageDraw.Draw(im)
        half(im, d, 0, self.A, t)
        half(im, d, H + 6, self.B, t)
        d.rectangle((0, H, 1920, H + 5), fill=(150, 156, 164))
        d.line((1280, 0, 1280, 2 * H + 6), fill=LINE, width=2)
        d.rectangle((0, 2 * H + 6, 1920, 2 * H + 9), fill=LINE)
        if note:
            n = d.textlength(note, font=W.font(30, True))
            d.rounded_rectangle((1236 - n, 8, 1272, 54), 12, fill=PAPER)
            text(d, (1254, 14), note, 30, True, INK, 'ra')
        table(d, 2 * H + 20, self.A, self.B)
        return im


def main(w):
    part, parts = 0, 1
    if '--part' in w:
        k = w.index('--part')
        part, parts = (int(q) for q in w[k + 1].split('/'))
        del w[k:k + 2]
    pairs = [Pair(q) for q in json.load(open(w[0]))]
    for p in pairs:
        for s in (p.A, p.B):
            print(s.name, f'quarter {s.a:.2f} to {s.b:.2f}', {k: round(v, 1) for k, v in s.found.items()})
    if '--sheet' in w:
        for n, p in enumerate(pairs):
            O = Image.new('RGB', (3840, 3240))
            for k, t in enumerate(np.linspace(0, max(p.A.found['time'], p.B.found['time']), 6)):
                O.paste(p.frame(t, f'{t:.1f} s'), (k % 2 * 1920, k // 2 * 1080))
            O.save(f'{w[1]}-{n + 1}.jpg', quality=90)
        return
    os.makedirs(w[1], exist_ok=True)
    n = job = 0
    for p in pairs:
        for slow, hold in ((1, 0.8), (p.slow, 2.0)):
            T = np.arange(-p.before, p.after, 1 / FPS)
            for k, t in enumerate(T):
                times = slow + (int(hold * FPS) if k == len(T) - 1 else 0)
                if job % parts == part:
                    im = p.frame(t, 'real speed' if slow == 1 else f'{slow} times slower')
                    for z in range(times):
                        im.save(os.path.join(w[1], f'{n + z:05d}.jpg'), quality=93, subsampling=0)
                job, n = job + 1, n + times


if __name__ == '__main__':
    main(sys.argv[1:])
