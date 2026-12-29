"""Middle values of `table.ts`'s lines: over the rides of a wave first, then over the waves. python3 sum.py <table.jsonl...> [key=value ...]"""
import json, sys
from collections import defaultdict
from statistics import median

files = [a for a in sys.argv[1:] if '=' not in a]
want = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a)
rows = [json.loads(line) for f in files for line in open(f)]
# The first turn of the plans with a turn back is made with R2 whatever they hold later: the low turn is read from its own plans.
rows = [r for r in rows if r['turn'] == 'back' or r['name'].startswith('low')]
for r in rows:
    r['hold'], r['way'] = r['name'].split()[1:3]
    r['headWater'], r['hipsWater'], r['trunkWater'] = (r[k] - r['water'] for k in ('head', 'hips', 'trunk'))
    r['down'] = r['fell'] is not None and r['fell'] < r['t'] + 1.0
rows = [r for r in rows if all(str(r.get(k)) in v.split(',') for k, v in want.items())]
cols = ['ride', 'roll', 'pull', 'hips', 'head', 'trunk', 'trunkNose', 'headWater', 'hipsWater', 'trunkWater', 'handIn', 'hip', 'front', 'rear', 'speed', 'begun']
groups = defaultdict(lambda: defaultdict(list))
for r in rows: groups[(r['turn'], r['side'], r['swell'], r['hold'], r['drawing'])][(r['seed'], r['wave'])].append(r)
print('turn side sea hold drawing'.ljust(38), 'wv ride down', ' '.join(c[:6].rjust(6) for c in cols))
order = {'tall': 0, 'crouch': 1, 'compress': 2}
for key, waves in sorted(groups.items(), key=lambda kv: (kv[0][0] != 'low', kv[0][1] != 'toes', kv[0][2], order.get(kv[0][3], 9), kv[0][4] != 'today')):
    middle = {c: median(median(r[c] for r in w) for w in waves.values()) for c in cols}
    all_ = [r for w in waves.values() for r in w]
    print(' '.join(key).ljust(38), str(len(waves)).rjust(2), str(len(all_)).rjust(4), str(sum(r['down'] for r in all_)).rjust(4), ' '.join((f'{middle[c]:.2f}' if c in ('pull', 'handIn', 'hip', 'begun') else f'{middle[c]:.0f}').rjust(6) for c in cols))
