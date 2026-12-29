"""How long the player may hold the stick: python3 window.py <hands.jsonl>   For R2 let go to Crouch (L2 held), over the let-go times 0.4 to 1.2 s:
up of 5 (with a reserve of 0.1 or more), the middle best 0.5 s pull of those up and the least reserve of them (middle)."""
import json, statistics as st, sys
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
for hands in ('r2>crouch', 'crouch', 'compress'):
    print(f'\n{hands}\n| Speed | Cap | ' + ' | '.join(f'stick {s} s' for s in dict.fromkeys(r['out'] for r in rows)) + ' |\n|---|---|' + '---|' * 5)
    for v in dict.fromkeys(r['speed'] for r in rows):
        for c in ('48:0', '48:45', '48:50', '60:55'):
            out = []
            for s in dict.fromkeys(r['out'] for r in rows):
                x = [r for r in rows if (r['speed'], r['rule'], r['hands'], r['out']) == (v, c, hands, s)]; up = [r for r in x if not r['fell']]
                out.append(f"{len(up)}/{len(x)} up ({sum(r['least'] >= .1 for r in up)}), {st.median(r['b5'] for r in up):.2f} g, {st.median(r['least'] for r in up):.2f}" if up else f'0/{len(x)} up')
            print(f"| {v} m/s | {'today' if c == '48:0' else c.split(':')[1] + '°'}{', rule 60' if c[:2] == '60' else ''} | " + ' | '.join(out) + ' |')
