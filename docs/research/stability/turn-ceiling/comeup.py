"""The curve of upmap.py on the waves: python3 comeup.py <regular expression on the name> <waves.jsonl> …     (rows of waves.ts)
At the moment the stick is back (0.15 s after it was let go): the lean and the speed through the water, and whether the surfer still stands 1.9 s later. `over` = lean less the curve's,
atan(v2 / (4.5 m g)). Rides that fell before that moment are counted apart. Rides of one wave are not separate cases: the last column counts waves."""
import json, math, re, sys
pat, G, rows, before = re.compile(sys.argv[1]), 9.81, [], []
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] == 'sea': c = {k: i for i, k in enumerate(r['columns'])}; sea = (r['swell'], r['seed']); continue
        if r['kind'] != 'ride' or not pat.search(r['name']): continue
        back = .85 + float(r['name'].split()[-1]) + .15; q = [z for z in r['rows'] if z[0] >= back]
        if not q: before.append((sea, r['wave'], r['name'], r['fell'])); continue
        v, lean = q[0][c['through']], q[0][c['lean']]
        rows.append(dict(sea=sea, wave=r['wave'], name=r['name'], v=v, lean=lean, over=lean - math.degrees(math.atan(v * v / 4.5 / G)), fell=r['fell'], stand=r['name'].split()[1] == 'stand', reserve=q[0][c['reserve']]))
print(f'{len(rows)} rides, {len(before)} fell before the stick was back')
for sw in ('medium', 'big'):
    for tall in (False, True):
        print(f"\n{sw}, {'tall' if tall else 'Crouch / Compress / R2 let go to Crouch'}\n| Speed through the water | under the curve by 15° and more | by 5° to 15° | within 5° | over by 5° and more |\n|---|---|---|---|---|")
        for lo, hi in ((0, 5), (5, 6), (6, 7), (7, 8), (8, 9), (9, 20)):
            out = []
            for a, b in ((-99, -15), (-15, -5), (-5, 5), (5, 99)):
                x = [r for r in rows if r['sea'][0] == sw and r['stand'] == tall and lo <= r['v'] < hi and a <= r['over'] < b]
                out.append(f"{sum(r['fell'] is not None for r in x)} of {len(x)} fell ({len({(r['sea'], r['wave']) for r in x})} waves)" if x else '')
            if any(out): print(f"| {lo} to {hi} m/s | " + ' | '.join(out) + ' |')
