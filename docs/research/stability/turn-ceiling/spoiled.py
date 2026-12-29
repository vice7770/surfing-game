"""The spoiled movements of spoil.ts as a table: python3 spoiled.py <spoil.jsonl>
A cell: the best 0.5 s pull (g) and the least balance reserve, or when it falls; ! = still standing, but past what a body can do (the push past the sole's edge, no reserve, the board over 10 deg sideways)."""
import json, sys
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
ways = list(dict.fromkeys(r['way'] for r in rows)); cases = list(dict.fromkeys((r['kind'], r['ask'], r['stance']) for r in rows)); C = {(r['kind'], r['ask'], r['stance'], r['way']): r for r in rows}
print('| Turn | ' + ' | '.join(ways) + ' |\n|---' * 1 + '|---' * len(ways) + '|')
tell = lambda r: f"falls {r['up']:.1f} s" if r['fell'] else f"{r['b5']:.2f}, {r['least']:.2f}{'!' if r['over'] > .01 else ''}"
for c in cases: print(f'| {c[0]} {c[1]} m/s {c[2]} | ' + ' | '.join(tell(C[c + (w,)]) for w in ways) + ' |')
print('| **up, within limits / up at all** | ' + ' | '.join(f"{sum(not C[c + (w,)]['fell'] and C[c + (w,)]['over'] <= .01 for c in cases)} / {sum(not C[c + (w,)]['fell'] for c in cases)} of {len(cases)}" for w in ways) + ' |')
