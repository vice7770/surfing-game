"""The turns from a player's hands (hands.ts): python3 handed.py <hands.jsonl>
For each cap, speed and hands: over the times tried (stick out 0.6 to 1.4 s; R2 let go 0.4 to 1.2 s after it) how many stay up, how many with a reserve of 0.1 or more, and of those the hardest:
its best 0.5 s, way round in 0.96 s, stick and let-go times, deepest lean and when, least reserve, least speed."""
import json, sys
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
key = lambda r: (r['speed'], r['hands'], r['rule'])
for v in dict.fromkeys(r['speed'] for r in rows):
    print(f'\n{v} m/s\n| Hands | Cap (rail rule) | Up | Up, reserve ≥ 0.1 | Hardest of those: 0.5 s (path) | Round in 0.96 s | Stick / R2 let go | Deepest lean at | Largest roll | Least reserve | Least speed |\n|---|---|---|---|---|---|---|---|---|---|---|')
    for h in dict.fromkeys(r['hands'] for r in rows):
        for c in dict.fromkeys(r['rule'] for r in rows):
            x = [r for r in rows if key(r) == (v, h, c)]; up = [r for r in x if not r['fell']]; ok = [r for r in up if r['least'] >= .1 and r['slip'] < 15]
            b = max(ok, key=lambda r: r['b5'], default=None); bite, cap = c.split(':')
            print(f"| {h} | {'today' if cap == '0' else cap + '°'} ({bite}) | {len(up)} of {len(x)} | {len(ok)} | " + (f"{b['b5']:.2f} g ({b['path']:.2f}) | {b['most1']:.0f}° | {b['out']} s / {b['let'] if b['let'] else '-'} | {b['lean']:.0f}° at {b['deepAt']:.2f} s | {b['rail']:.0f}° | {b['least']:.2f} | {b['kept']:.1f} m/s |" if b else '- | | | | | | |'))
