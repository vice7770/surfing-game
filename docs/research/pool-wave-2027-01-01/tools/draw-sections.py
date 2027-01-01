# draw-sections.py <out.jpg> <ahead m> "<name>=<face.json>" …: the middle section of the waves, square to the crest, so many metres ahead of the white, all at one scale, height and length alike
import json, sys, os, subprocess, statistics as st
S = os.path.dirname(os.path.abspath(__file__)); out, ahead, sets = sys.argv[1], float(sys.argv[2]), [a.split('=', 1) for a in sys.argv[3:]]
W, scale, left, row = 1500, 34, 60, 190
H = 40 + row * len(sets); items = []
def text(x, y, words, size=20, fill=(25, 35, 50)): items.append({'kind': 'text', 'p': [x, y], 'text': words, 'size': size, 'fill': list(fill)})
for k, (name, path) in enumerate(sets):
    d = json.load(open(path)); secs = []
    for w in d['waves']:
        mine = [s for s in w['sections'] if s[1] == ahead and all(v is not None for v in s)]
        if mine: secs.append(mine[len(mine) // 2][4:])
    if not secs: print(name, 'no sections'); continue
    mid = [st.median(c) for c in zip(*secs)]; zero = 20 + row * k + 120; xs = [left + i * 0.5 * scale for i in range(len(mid))]
    base = min(mid); pts = [(x, zero - (v - base) * scale) for x, v in zip(xs, mid)]
    top = max(range(len(mid)), key=lambda i: mid[i] if 20 <= i <= 40 else -9); low = min(range(top, len(mid)), key=lambda i: mid[i]); steep = max(mid[i] - mid[i + 2] for i in range(top, max(top + 1, low - 1)))
    for i in range(len(pts) - 1): items.append({'kind': 'rect', 'p': [pts[i][0], min(pts[i][1], pts[i + 1][1]), pts[i + 1][0] + 0.5, zero + 34], 'fill': [176, 208, 226]})
    items.append({'kind': 'line', 'p': [v for p in pts for v in p], 'fill': [16, 62, 104], 'width': 4})
    import math
    text(left, 20 + row * k - 8, f'{name}: {mid[top] - mid[low]:.2f} m high, steepest metre {math.degrees(math.atan(steep)):.0f} degrees ({len(secs)} waves, {ahead:g} m ahead of the white water)')
json.dump({'w': W, 'h': H, 'fill': [248, 250, 252], 'items': items}, open(out + '.json', 'w')); subprocess.run(['swift', os.path.join(S, 'draw.swift'), out + '.json', out], check=True); os.remove(out + '.json')
