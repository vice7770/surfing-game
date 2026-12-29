"""Which falls of a sea the turn makes, and what the smooth way in does to them: python3 turned.py <seas.jsonl>   (waves.ts with NONE=1; caps 48:<cap> and 48:<cap>:-300)

A fall is the turn's when the same surfer, on the same wave with the same hands but without the stick, stays up at least as long. Rides that are the same until they fall are one fall ("different").
"""
import json, statistics as st, sys

middle = lambda x: st.median(x) if x else float('nan')
rides, waves = {}, {}
for name in sys.argv[1:]:
    for line in open(name):
        r = json.loads(line)
        if r['kind'] == 'sea': sea, col = f"{r['swell']} {r['seed']}", {k: i for i, k in enumerate(r['columns'])}
        elif r['kind'] == 'ride' and r['rows']:
            q = r['rows']; w = [z for z in q if 0.85 <= z[0] < 3.2]; pull = [z[col['pull']] for z in w]
            kind, hands, *rest = r['name'].split()
            cap, out = (rest[1], float(rest[2])) if kind == 'turn' else ('', 1.0)
            if kind == 'back': continue
            rides[(sea, r['wave'], hands, kind, cap, out)] = dict(
                fell=r['fell'], end=q[-1][0], pull=max((sum(pull[i:i + 30]) / 30 for i in range(len(pull) - 29)), default=0), lean=max((z[col['lean']] for z in w), default=0),
                round=max((z[col['round']] for z in w), default=0) - (w[0][col['round']] if w else 0), loadIn=min((z[col['load']] for z in q if 1.15 <= z[0] <= 0.9 + out), default=9),
                speed=next((z[col['through']] for z in q if z[0] >= 0.85), float('nan')), state=tuple(q[-1][1:8]))
            waves.setdefault((sea, r['wave']), 1)
hands = list(dict.fromkeys(k[2] for k in rides)); caps = list(dict.fromkeys(k[4] for k in rides if k[3] == 'turn')); outs = sorted({k[5] for k in rides if k[3] == 'turn'})
none = lambda k: rides.get((k[0], k[1], k[2], 'none', '', 1.0))
print(f'{len(waves)} waves; without the stick: ' + '; '.join(f"{h} {sum(bool(r['fell']) for k, r in rides.items() if k[2] == h and k[3] == 'none')} of {sum(k[2] == h and k[3] == 'none' for k in rides)} fell" for h in hands) + '\n')
print('| Cap | Falls | the turn\'s (different ones) | also without the stick | Pull, best 0.5 s | Way round | Deepest lean | Load under 0.7 on the way in |\n|---|---|---|---|---|---|---|---|')
def its(k, r):
    n = none(k)
    return bool(r['fell']) and not (n and n['fell'] and n['fell'] <= r['end'] + 0.3)
for cap in caps:
    x = [(k, r) for k, r in rides.items() if k[3] == 'turn' and k[4] == cap]
    mine = [(k, r) for k, r in x if its(k, r)]
    up = [r for _, r in x if not r['fell']]
    different = len({(k[0], k[1], k[2], r['fell'], r['state']) for k, r in mine})
    name = 'today' if cap == '0' else cap.split(':')[0] + '°' + (f", T {-int(cap.split(':')[1]) / 1000:g} s" if ':' in cap else '')
    print(f"| {name} | {sum(bool(r['fell']) for _, r in x)} of {len(x)} | {len(mine)} ({different}) | {sum(bool(r['fell']) for _, r in x) - len(mine)} | {middle([r['pull'] for r in up]):.2f} g | {middle([r['round'] for r in up]):.0f}° | {middle([r['lean'] for r in up]):.0f}° | {sum(r['loadIn'] < 0.7 for _, r in x)} |")
print('\n| Smooth beside quick, the same ride | Kept | Thrown anew | Pull where both stay up | Way round |\n|---|---|---|---|---|')
for cap in caps:
    if ':' not in cap: continue
    for against in (cap.split(':')[0], '0'):
        pairs = [(rides.get((*k[:4], against, k[5])), r, k) for k, r in rides.items() if k[3] == 'turn' and k[4] == cap]
        pairs = [p for p in pairs if p[0]]
        both = [(a, r) for a, r, _ in pairs if not a['fell'] and not r['fell']]
        lost = [(a, r) for a, r, k in pairs if a['fell']]
        print(f"| {cap.split(':')[0]}°, T {-int(cap.split(':')[1]) / 1000:g} s beside {'today' if against == '0' else against + '°, quick'} | {sum(not r['fell'] for _, r in lost)} of {len(lost)} | {sum(bool(r['fell']) and not a['fell'] for a, r, _ in pairs)} | {middle([r['pull'] - a['pull'] for a, r in both]):+.2f} g ({len(both)}) | {middle([r['round'] - a['round'] for a, r in both]):+.0f}° |")
print('\nevery fall: wave, hands, cap, stick | fell at, without the stick')
for k, r in sorted(rides.items(), key=str):
    if r['fell'] and k[3] == 'turn': n = none(k); print('  ', *k[:3], k[4], k[5], '|', round(r['fell'], 2), n and n['fell'] and round(n['fell'], 2))
