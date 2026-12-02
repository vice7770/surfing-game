"""3.8m: the full report's regression lines grouped, for their explanation: kind (lasted-then-falls, a balance fall 0.25 s
or more sooner, a lowest reserve 0.10 lower), the steer (turned scripts or straight), and the new fall time against the
stick (the report's stick: TURN_AT 1.0 s for 1.0 s, so the release at 2.0 s).
usage: python3 -I regs.py <run rides.jsonl> <baseline .json>"""
import json, sys
from collections import Counter
base = json.load(open(sys.argv[2])); base = base['rides'] if isinstance(base, dict) and 'rides' in base else base
B = {r['id']: r for r in base}
R = {json.loads(l)['id']: json.loads(l) for l in open(sys.argv[1])}
lines = []
for k, r in R.items():
    b = B.get(k)
    if not b: continue
    steer = 'turned' if k.endswith(('left', 'right')) else 'straight'
    if b['fell'] is False and not b.get('cut') and r['fell']:
        lines.append(('lasted-then-falls', steer, r['fellAt'], r['cause'], k))
    elif b['fell'] and r['fell'] and b['cause'] == 'balance' and r['cause'] == 'balance' and r['fellAt'] <= b['fellAt'] - 0.25:
        lines.append(('sooner', steer, r['fellAt'], r['cause'], k))
    if b.get('lowest') is not None and r.get('lowest') is not None and r['lowest'] < b['lowest'] - 0.10:
        lines.append(('reserve', steer, r['fellAt'], r['cause'], k))
print(f'{len(lines)} regression lines on {len({l[4] for l in lines})} rides')
print('by kind and steer:', dict(Counter((l[0], l[1]) for l in lines)))
falls = [l for l in lines if l[0] != 'reserve']
bins = Counter('<2.0 (in the stick)' if l[2] < 2.0 else '2.0-3.0 (the first second after the release)' if l[2] < 3.0 else '>=3.0' for l in falls)
print('the new fall time of the', len(falls), 'fall lines:', dict(bins))
print('their causes:', dict(Counter(l[3] for l in falls)))
print('by group:', dict(Counter(l[4].split(':')[0] for l in lines)))
print('by stance:', dict(Counter(l[4].split(':')[-2] if l[4].count(':') >= 2 else l[4].split(':')[1] for l in lines)))
print('straight lines:', [l for l in lines if l[1] == 'straight'])
