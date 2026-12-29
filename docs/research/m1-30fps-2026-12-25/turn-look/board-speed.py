# How much faster the board goes than the speed the bench kept, by speed and lean: python3 board-speed.py docs/research/stability/turn-ceiling/results/steady.jsonl (on claude/turn-ceiling)
import collections, json, math, statistics, sys
by = collections.defaultdict(list)
for r in map(json.loads, open(sys.argv[1])):
    if r['lean'] is not None and r['ground'] is not None: by[r['v0'], 10 * round(r['lean'] / 10)].append(r['ground'] - r['v0'])
curve = lambda v: math.degrees(math.atan(v * v / (9.81 * 4.5)))
for v in sorted({k[0] for k in by}):
    print(v, '  '.join(f'{a}: {statistics.median(by[v, a]):+.2f} ({len(by[v, a])})' for a in (20, 30, 40, 50, 60) if by.get((v, a))), f'| curve {curve(v):.0f}, read at the board at 50 degrees {curve(v + statistics.median(by.get((v, 50), [0]))):.0f}')
