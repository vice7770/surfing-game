"""strip-table.py <out.json>…: the strip's floors as one table: at 20, 15, 9 and 3 m before the line the middle slope / the steepest metre, the height there, and how far the crest has fallen behind one that keeps the machine's speed."""
import json, sys
print('| floor | wave | 20 m before | 15 m | 9 m | 3 m | height 20 m → 3 m | behind at 3 m |\n|---|---|---|---|---|---|---|---|')
for f in sys.argv[1:]:
    for c in json.load(open(f)):
        hold = c.get('hold')
        if hold is None: continue
        L = {round(hold - l['z']): l for l in c['lines']}
        near = lambda m: min(L.items(), key=lambda kv: abs(kv[0] - m))
        cell = lambda m: (lambda k, l: f"{l['mid']:.0f}° / {l['steep']:.0f}°" + ('' if k == m else f' ({k} m)'))(*near(m)) if abs(near(m)[0] - m) <= 5 else ''
        b = near(3)[1].get('behind')
        print(f"| {c['name']} | {c['H']} m every {c['T']} s | {cell(20)} | {cell(15)} | {cell(9)} | {cell(3)} | {near(20)[1]['H']:.2f} → {near(3)[1]['H']:.2f} m | {'' if b is None else f'{b:.1f} m'} |")
