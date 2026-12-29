"""The found turns over time, side by side: python3 moves.py <best.jsonl> …
Middle over the found turns of a kind, at times after the stick goes out: pull, lean, roll, where the feet push (mm toward the inside), load, the legs' length against the start (cm), the trunk's
twist, the speed kept; then for each turn when the lean and the pull are at their most and when the legs are longest."""
import json, statistics as st, sys
rows = [r for f in sys.argv[1:] for r in map(json.loads, open(f)) if r.get('rides')]
C = {'pull g': 1, 'lean': 2, 'roll': 3, 'push mm': 4, 'load': 6, 'legs cm': 7, 'twist': 8, 'yaw deg/s': 9, 'speed kept %': 11, 'reserve': 13}
for kind in dict.fromkeys(r['kind'] for r in rows):
    x = [r for r in rows if r['kind'] == kind]; T = [.1, .2, .3, .4, .5, .6, .7, .8, .9, 1.0, 1.1, 1.2, 1.4, 1.6, 1.8, 2.0, 2.5]
    print(f'\n{kind}: {len(x)} found turns, middle\ns after the stick ' + ' '.join(f'{t:6.1f}' for t in T))
    for n, c in C.items():
        def v(r, t):
            q = r['rows'][min(len(r['rows']) - 1, int(round(t * 60)) - 1)][c]
            return 100 * (q - r['rows'][0][c]) if n == 'legs cm' else 100 * q / r['rows'][0][c] if n[0] == 's' else q
        print(f'{n:17} ' + ' '.join(f'{st.median(v(r, t) for r in x):6.{2 if n in ("pull g", "load", "reserve") else 0}f}' for t in T))
    for r in x:
        q = r['rows']; at = lambda c, f=max: q[[z[c] for z in q[:130]].index(f(z[c] for z in q[:130]))][0]; legs = [z[7] for z in q[:130]]
        cross = next((z[0] for z in q if z[0] > at(2) and z[2] < 10), float('nan'))
        print(f"  {r.get('ask', round(r['speed'], 1))} {r['stance']:8} most lean at {at(2):.2f} s, most pull {at(1):.2f}, push outermost {at(4):.2f}, legs shortest {at(7, min):.2f} ({100 * (min(legs) - legs[0]):+.0f} cm) longest {at(7):.2f} ({100 * (max(legs) - legs[0]):+.0f} cm), fastest out {max(100 * (legs[i + 6] - legs[i]) * 10 for i in range(len(legs) - 6)):.0f} cm/s, upright at {cross:.2f}")
