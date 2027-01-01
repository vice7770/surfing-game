# draw-sections.py <out.jpg> <ahead m> "<name>=<face.json>" … [at=<s>] [skip=<s>]: the middle section of the waves, square to the crest, so many metres ahead of the white, `at` s after the white passed the place where the surfer waits (without it: in the
# middle of the run); all at one scale, height and length alike
import json, math, sys, os, subprocess, statistics as st
S = os.path.dirname(os.path.abspath(__file__)); out, ahead = sys.argv[1], float(sys.argv[2])
opt = lambda n, d: float(next((a.split('=')[1] for a in sys.argv[3:] if a.startswith(n + '=')), d))
after, skip, sets = opt('at', -1), opt('skip', 0), [a.split('=', 1) for a in sys.argv[3:] if not a.startswith(('at=', 'skip='))]
W, scale, left, row = 1400, 40, 30, 200
H = 40 + row * len(sets); items = []
def text(x, y, words, size=22, fill=(25, 35, 50)): items.append({'kind': 'text', 'p': [x, y], 'text': words, 'size': size, 'fill': list(fill)})
for k, (name, path) in enumerate(sets):
    d = json.load(open(path)); secs = []; sea = d['sea']; way, x0 = sea['way'], sea['start']['x']
    for w in d['waves']:
        if w['born'] - sea['first'] < skip: continue
        mine = [s for s in w['sections'] if s[1] == ahead and all(v is not None for v in s)]
        begun = next((r[0] for r in w['rows'] if (r[1] - x0) * way >= 0), None)
        if not mine or begun is None: continue
        pick = mine[len(mine) // 2] if after < 0 else min(mine, key=lambda s: abs(s[0] - begun - after))
        if after >= 0 and abs(pick[0] - begun - after) > 1: continue
        secs.append(pick[4:])
    if not secs: print(name, 'no sections'); continue
    mid = [st.median(c) for c in zip(*secs)]; xs = [left + i * 0.5 * scale for i in range(len(mid))]
    top = max(range(len(mid)), key=lambda i: mid[i] if 20 <= i <= 40 else -9); low = min(range(top, len(mid)), key=lambda i: mid[i]); steep = max(mid[i] - mid[i + 2] for i in range(top, max(top + 1, low - 1)))
    zero = 40 + row * k + 140; base = mid[low]; pts = [(x, zero - (v - base) * scale) for x, v in zip(xs, mid) if x < W - left]
    for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
        for s in range(10): items.append({'kind': 'rect', 'p': [xa + (xb - xa) * s / 10, ya + (yb - ya) * (s + 0.5) / 10, xa + (xb - xa) * (s + 1) / 10 + 0.5, zero + 26], 'fill': [176, 208, 226]})
    items.append({'kind': 'line', 'p': [v for p in pts for v in p], 'fill': [16, 62, 104], 'width': 4})
    text(left, 20 + row * k, f'{name}: {mid[top] - mid[low]:.1f} m high, {math.degrees(math.atan(steep)):.0f} degrees steep')
    print(f'{name}: {len(secs)} waves, {mid[top] - mid[low]:.2f} m, steepest metre {math.degrees(math.atan(steep)):.1f}')
json.dump({'w': W, 'h': H, 'fill': [248, 250, 252], 'items': items}, open(out + '.json', 'w')); subprocess.run(['swift', os.path.join(S, 'draw.swift'), out + '.json', out], check=True); os.remove(out + '.json')
