"""3.9a C2: the lab's straight settle equals 3.8y's (REGISTRATION.md §3).

Each 3.9a cell's `st25` (Cz, hC, Gz, Lz, pitch, n) against 3.8y's `st` for the same (height, place, speed): 0.915 m from
3.8y's off.jsonl and all.jsonl, 0.61 m from low-all.jsonl (3.8y's `st` is the same for every rail of a (z, v), so the first
is taken). usage: python3 -I labsame.py <3.9a lab.jsonl>
"""
import json
import sys

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38y/lab'
ref = {}
for name in ('off.jsonl', 'all.jsonl', 'low-all.jsonl'):
    for line in open(f'{S}/{name}'):
        d = json.loads(line)
        if d.get('kind') != 'cell':
            continue
        key = (round(d['riderY'], 3), round(d['z'], 3), d['v'])
        ref.setdefault(key, d['st'])
n = bad = worst = 0
for line in open(sys.argv[1]):
    d = json.loads(line)
    if d.get('kind') != 'cell':
        continue
    key = (round(d['y'], 3), round(d['z'], 3), d['v'])
    if key not in ref:
        continue
    n += 1
    a, b = d['st25'], ref[key]
    for f in ('Cz', 'hC', 'Gz', 'Lz', 'pitch'):
        x, y = a.get(f), b.get(f)
        gap = abs(x - y) if x is not None and y is not None else (0 if x == y else float('inf'))
        worst = max(worst, gap)
        if gap > 1e-4:
            bad += 1
            print('differs', key, f, x, y)
print(f'{n} shared cells, {bad} fields differ, worst {worst:g}: ' + ('ALL EQUAL' if bad == 0 and n > 0 else 'NOT EQUAL'))
