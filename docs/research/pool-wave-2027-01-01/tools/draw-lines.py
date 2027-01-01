# draw-lines.py <out.jpg> "<name>=<face.json>" … [wave=<n>]: one wave's crest from above, once a second, the white's end as a dot; the beach is at the bottom, both ways at one scale; the seas side by side
import json, sys, os, subprocess
S = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; want = next((int(a.split('=')[1]) for a in sys.argv if a.startswith('wave=')), None)
sets = [a.split('=', 1) for a in sys.argv[2:] if not a.startswith('wave=')]; scale, gap, top = 5, 50, 70; items = []; at = 30; deepest = 0
for name, path in sets:
    d = json.load(open(path)); sea = d['sea']; xs, way = sea['xs'], sea['way']
    full = [w for w in d['waves'] if len(w['rows']) > 30 and w.get('lines')]; w = next((w for w in full if w['n'] == want), None) or full[len(full) // 2]
    edge = {round(r[0], 1): (r[1], r[2]) for r in w['rows']}; lines = [l for l in w['lines'] if round(l[0], 1) in edge or l[0] < w['rows'][0][0]]
    zs = [v for l in lines for v in l[1:] if v is not None]
    if not zs: continue
    z0 = min(zs); lo, hi = min(xs), max(xs)
    for l in lines:
        white = edge.get(round(l[0], 1)); run = []
        for x, z in zip(xs, l[1:]):
            if z is None or (white and (x - white[0]) * way < 0): continue
            run += [at + (x - lo) * scale, top + (z - z0) * scale]
        if len(run) >= 4: items.append({'kind': 'line', 'p': run, 'fill': [16, 62, 104], 'width': 2.5})
        if white:
            px, py = at + (white[0] - lo) * scale, top + (white[1] - z0) * scale; items.append({'kind': 'rect', 'p': [px - 5, py - 5, px + 5, py + 5], 'fill': [226, 92, 40]})
    items.append({'kind': 'text', 'p': [at, 14], 'text': f"{name}, wave {w['n']}: its crest once a second", 'size': 20, 'fill': [25, 35, 50]})
    deepest = max(deepest, top + (max(zs) - z0) * scale); at += (hi - lo) * scale + gap
items.append({'kind': 'line', 'p': [30, deepest + 30, 30 + 20 * scale, deepest + 30], 'fill': [25, 35, 50], 'width': 3}); items.append({'kind': 'text', 'p': [30 + 20 * scale + 10, deepest + 16], 'text': '20 m; the beach is below; orange: the end of the white water', 'size': 18, 'fill': [25, 35, 50]})
json.dump({'w': int(at), 'h': int(deepest + 60), 'fill': [248, 250, 252], 'items': items}, open(out + '.json', 'w')); subprocess.run(['swift', os.path.join(S, 'draw.swift'), out + '.json', out], check=True); os.remove(out + '.json')
