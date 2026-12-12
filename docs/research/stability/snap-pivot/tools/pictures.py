#!/usr/bin/env python3
"""3.9s phase 1: the two pictures for Vicente. Writes SVGs (convert with `sips -s format png in.svg --out out.png`).

  python3 -I pictures.py pivot <speed: 7.0 | 9.4>   -> ../out/pivot-shapes-<speed>.svg
  python3 -I pictures.py first                      -> ../out/first-turn-time.svg

`pivot`: how far the board has turned by the time since Snap is pressed, on flat water: today's Snap (measured, 3.9r's
D1 rows, the mean of the two sides, `p1-today.json`) against three shapes from the sketch (`p1-sketch-pivot.json`; a
sketch, not the game), with his quarter turn in half a second marked.
`first`: the first turn's time from the stick: today's 2.20 s by part (measured, 3.9h) against the sketch's times for
the lean at three paces (`p1-sketch-first.json`), with the wave's 1.25 s marked.
"""
import json
import os
import sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')
FONT = 'font-family="Helvetica, Arial, sans-serif"'


def pivot(speed):
    today = json.load(open(os.path.join(OUT, 'p1-today.json')))[speed]
    sk = json.load(open(os.path.join(OUT, 'p1-sketch-pivot.json')))
    v0 = float(speed)

    def series(name):
        s = sk[f'{name}:{v0}']
        return s['t'], s['heading'], s['v']

    def kept(name, t=1.0):
        ts, _, vs = series(name)
        k = next((i for i, x in enumerate(ts) if x >= t - 1e-9), None)
        return None if k is None else vs[k]

    W, H, L, R, T, B = 1500, 860, 110, 520, 100, 100
    tmax, ymin, ymax = 1.75, -15, 135
    X = lambda t: L + (W - L - R) * t / tmax
    Y = lambda y: T + (H - T - B) * (1 - (y - ymin) / (ymax - ymin))
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" {FONT}>',
         f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
         f'<text x="{L}" y="44" font-size="30" font-weight="bold" fill="#111">Snap on flat water at {speed} m/s, full stick: how far the board has turned</text>',
         f'<text x="{L}" y="76" font-size="20" fill="#444">Today is measured (3.9r, the mean of the two sides). The other three are a sketch of the forces, not the game. Snap is held 1.0 s.</text>']
    for y in range(-15, 136, 15):
        strong = y in (0, 90)
        s.append(f'<line x1="{L}" y1="{Y(y):.1f}" x2="{W - R}" y2="{Y(y):.1f}" stroke="{"#888" if strong else "#ddd"}" stroke-width="{2 if strong else 1}"/>')
        s.append(f'<text x="{L - 12}" y="{Y(y) + 7:.1f}" font-size="22" text-anchor="end" fill="#333">{y}°</text>')
    for i in range(0, 8):
        t = i * 0.25
        s.append(f'<line x1="{X(t):.1f}" y1="{T}" x2="{X(t):.1f}" y2="{H - B}" stroke="#eee" stroke-width="1"/>')
        s.append(f'<text x="{X(t):.1f}" y="{H - B + 30}" font-size="22" text-anchor="middle" fill="#333">{t:g}</text>')
    s.append(f'<text x="{(L + W - R) / 2:.0f}" y="{H - 24}" font-size="24" text-anchor="middle" fill="#111">seconds after Snap is pressed</text>')
    s.append(f'<text x="34" y="{(T + H - B) / 2:.0f}" font-size="24" text-anchor="middle" fill="#111" transform="rotate(-90 34 {(T + H - B) / 2:.0f})">how far the board has turned</text>')
    # His quarter turn in half a second: the two marks of line F1.
    for t, y, text in ((0.5, 45, 'line F1: 45° by 0.5 s'), (0.8, 90, 'line F1: 90° by 0.8 s')):
        s.append(f'<circle cx="{X(t):.1f}" cy="{Y(y):.1f}" r="9" fill="none" stroke="#111" stroke-width="3"/>')
        s.append(f'<text x="{X(t) - 14:.1f}" y="{Y(y) - 14:.1f}" font-size="19" text-anchor="end" fill="#111">{text}</text>')
    spec = []
    tt = [t for t in today['t'] if t <= 1.2]
    spec.append({'label': f'Today\'s Snap (measured)\n{today["hdg"][30]:.0f}° at 0.5 s, {today["hdg"][60]:.0f}° at 1.0 s\nspeed at 1.0 s: {today["vW"][60]:.1f} m/s',
                 'color': '#555555', 'dash': '', 'width': 5, 't': tt, 'y': today['hdg'][:len(tt)], 'end': ''})
    for name, color, dash, label in (
            ('carve45', '#0072b2', '', 'The lean made on time and stopped at 45°,\nno slide (sketch)'),
            ('drift30', '#009e73', '', 'A bounded drift (sketch): from a 50° lean the\ntail stepped out 30° and let back'),
            ('skid', '#d55e00', '6 5', 'The quarter turn as a skid (sketch):\nthe board swung 70° across its path')):
        ts, hs, vs = series(name)
        at05 = hs[next(i for i, x in enumerate(ts) if x >= 0.5 - 1e-9)]
        at10 = next((h for x, h in zip(ts, hs) if x >= 1.0 - 1e-9), None)
        v1 = kept(name)
        stopped = ts[-1] < 3.9
        turned = f'{at05:.0f}° at 0.5 s' + (f', {at10:.0f}° at 1.0 s' if at10 is not None else '')
        tail = f'speed at 1.0 s: {v1:.1f} m/s or less' if v1 is not None else f'the board has all but stopped by {sk[f"{name}:{v0}"]["stopped"]:.2f} s'
        thrown = sk[f'{name}:{v0}']['thrown']
        if thrown > 0.05:
            tail += f'\nthe water pushes {thrown:.1f} of his weight more than\nhis lean can take: he is thrown to the outside'
        spec.append({'label': f'{label}\n{turned}\n{tail}', 'color': color, 'dash': dash, 'width': 4, 't': ts, 'y': hs,
                     'end': 'x' if stopped and ts[-1] <= tmax else ''})
    ly = T + 14
    for ser in spec:
        pts = [(X(t), Y(max(ymin, y))) for t, y in zip(ser["t"], ser["y"]) if 0 <= t <= tmax and y <= ymax]
        d = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
        dash = f' stroke-dasharray="{ser["dash"]}"' if ser['dash'] else ''
        s.append(f'<polyline points="{d}" fill="none" stroke="{ser["color"]}" stroke-width="{ser["width"]}"{dash} stroke-linejoin="round"/>')
        if ser['end'] == 'x':
            x, y = pts[-1]
            s.append(f'<path d="M{x - 10:.1f},{y - 10:.1f} L{x + 10:.1f},{y + 10:.1f} M{x - 10:.1f},{y + 10:.1f} L{x + 10:.1f},{y - 10:.1f}" stroke="{ser["color"]}" stroke-width="4"/>')
        s.append(f'<line x1="{W - R + 24}" y1="{ly}" x2="{W - R + 74}" y2="{ly}" stroke="{ser["color"]}" stroke-width="{ser["width"]}"{dash}/>')
        lines = ser['label'].split('\n')
        for k, line in enumerate(lines):
            s.append(f'<text x="{W - R + 86}" y="{ly + 7 + 25 * k}" font-size="19" fill="#111">{line}</text>')
        ly += 25 * len(lines) + 34
    s.append(f'<text x="{W - R + 24}" y="{H - B - 30}" font-size="18" fill="#444">A cross: the board has all but</text>')
    s.append(f'<text x="{W - R + 24}" y="{H - B - 6}" font-size="18" fill="#444">stopped (under 1.5 m/s).</text>')
    s.append('</svg>')
    path = os.path.join(OUT, f'pivot-shapes-{speed}.svg')
    open(path, 'w').write('\n'.join(s))
    print(os.path.basename(path))


def first():
    sk = json.load(open(os.path.join(OUT, 'p1-sketch-first.json')))
    W, H, L, R, T = 1500, 830, 470, 60, 160
    tmax = 2.4
    X = lambda t: L + (W - L - R) * t / tmax
    def row(key, label):
        c = sk[key]
        return (label, [(c['half'], '#7fd6b8', f'lean {c["half"]:.2f}'), (c['tk'] - c['half'], '#009e73', f'the board {c["tk"] - c["half"]:.2f}')], f'{c["tk"]:.2f} s')
    bars = [
        ('Today, measured (3.9h, 23 climbs)', [(0.30, '#999999', 'the ask 0.30'), (0.57, '#666666', 'the body\'s lean 0.57'), (1.28, '#333333', 'the board coming round 1.28')], '2.20 s'),
        row('fins40', 'Sketch: the lean on time, stopped at 40°\n(the rail and the fins catch it)'),
        row('fins45', 'Sketch: the same, stopped at 45°'),
        row('twist45', 'Sketch: the same, the nose turned\nout while the body tips'),
        row('trim50', 'Sketch: the same to the stick\'s full 50°,\nthe weight eased back'),
        ('Sketch: the full lean at once\n(no body can; the bound)', [(sk['bound']['tk'], '#cccccc', f'the board {sk["bound"]["tk"]:.2f}')], f'{sk["bound"]["tk"]:.2f} s'),
    ]
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" {FONT}>',
         f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
         f'<text x="40" y="44" font-size="30" font-weight="bold" fill="#111">The first turn up the face: seconds from the stick to a course along the wave</text>',
         f'<text x="40" y="76" font-size="20" fill="#444">Today is measured on the wave, from the stick\'s full lock (its three parts are medians and add to 2.15 s).</text>',
         f'<text x="40" y="102" font-size="20" fill="#444">The sketch is a board at 10.3 m/s on flat water, its path 50° round: forces only, no wave. "Lean" is the body to half its top.</text>']
    for i in range(0, 13):
        t = i * 0.2
        s.append(f'<line x1="{X(t):.1f}" y1="{T - 10}" x2="{X(t):.1f}" y2="{H - 90}" stroke="#e6e6e6" stroke-width="1"/>')
        s.append(f'<text x="{X(t):.1f}" y="{H - 60}" font-size="20" text-anchor="middle" fill="#333">{t:g}</text>')
    s.append(f'<text x="{(L + W - R) / 2:.0f}" y="{H - 22}" font-size="22" text-anchor="middle" fill="#111">seconds</text>')
    y = T + 10
    for label, parts, total in bars:
        x = 0.0
        for k, line in enumerate(label.split('\n')):
            s.append(f'<text x="{L - 16}" y="{y + 26 + 24 * k - (12 if chr(10) in label else 0)}" font-size="19" text-anchor="end" fill="#111">{line}</text>')
        for dur, color, text in parts:
            s.append(f'<rect x="{X(x):.1f}" y="{y}" width="{X(x + dur) - X(x):.1f}" height="44" fill="{color}"/>')
            dark = color in ('#333333', '#666666', '#0072b2', '#009e73')
            if X(x + dur) - X(x) > 110:
                s.append(f'<text x="{(X(x) + X(x + dur)) / 2:.1f}" y="{y + 29}" font-size="17" text-anchor="middle" fill="{"#fff" if dark else "#111"}">{text}</text>')
            x += dur
        s.append(f'<text x="{X(x) + 10:.1f}" y="{y + 29}" font-size="19" fill="#111">{total}</text>')
        y += 86
    # The wave's time and the target.
    s.append(f'<line x1="{X(1.25):.1f}" y1="{T - 16}" x2="{X(1.25):.1f}" y2="{H - 90}" stroke="#d55e00" stroke-width="3" stroke-dasharray="8 5"/>')
    s.append(f'<text x="{X(1.25) + 8:.1f}" y="{T - 22}" font-size="18" fill="#d55e00">the wave\'s 1.25 s (from the stand); line T1 is 1.3 s</text>')
    s.append('</svg>')
    path = os.path.join(OUT, 'first-turn-time.svg')
    open(path, 'w').write('\n'.join(s))
    print(os.path.basename(path))


if __name__ == '__main__':
    if sys.argv[1] == 'pivot':
        pivot(sys.argv[2])
    else:
        first()
