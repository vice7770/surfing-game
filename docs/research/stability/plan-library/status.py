#!/usr/bin/env python3
"""3.6y: the running processes' progress (generations done, the restore's controls) - never their scores."""
import glob, json, sys
U = sys.argv[1]
for p in sorted(glob.glob(f'{U}/p1/*.jsonl')):
    g = set(); same = []; done = False
    for l in open(p):
        if l.startswith('{"kind":"ctl"'): o = json.loads(l); g.add(o['gen']); same.append(o['same'])
        elif l.startswith('{"kind":"done"'): done = True
    print(p.split('/')[-1], 'gens', len(g), 'ctl same', sum(same), 'of', len(same), 'done' if done else '')
