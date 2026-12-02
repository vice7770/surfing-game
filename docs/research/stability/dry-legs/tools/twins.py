"""3.8j control C4: the prone twins ride the same in every arm (the hollow acts only under an upright rider), and the
three arms' files carry the same waves. usage: python3 -I twins.py <bench dir> ...  (each with braced/, on/, dry/)"""
import json
import os
import sys

for bench in sys.argv[1:]:
    for name in sorted(os.listdir(os.path.join(bench, 'braced'))):
        if not name.endswith('.jsonl') or name == 'rides.jsonl':
            continue
        tw = {}
        for arm in ('braced', 'on', 'dry'):
            p = os.path.join(bench, arm, name)
            if not os.path.exists(p):
                continue
            tw[arm] = [l for l in open(p) if l.startswith('{"kind":"tw"')]
        base = tw.get('braced', [])
        print(f'{os.path.basename(bench)}/{name}: twin rows braced {len(base)}; ' + ', '.join(f'{a} {len(v)} identical {v == base}' for a, v in tw.items() if a != 'braced'))
