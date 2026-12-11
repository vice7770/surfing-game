#!/usr/bin/env python3
"""3.9r D4: the stability report's Snap rides, read from a saved report's ride rows (nothing rerun).
The report's `snap:left|right` scripts hold Snap from 0.2 s after the stand and the stick at +-1 from 1.0 s for 1.0 s.
The heading turned is the integral of the `f` rows' yaw rate (deg/s about the world's up) the stick's way, from the first
row with the stick on. Also reads the `compress:*` rides the same way, as the report's own reference turn.
  python3 -I d4read.py <report folder> [--out file.md]
"""
import glob
import json
import os
import statistics
import sys

STEP = 1 / 60


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'


folder = sys.argv[1]
out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None
rides = {}
for path in sorted(glob.glob(f'{folder}/*.jsonl')):
    name = os.path.basename(path)
    if name == 'rides.jsonl':
        continue
    with open(path) as fh:
        for line in fh:
            if not line.startswith('{"kind":"f"'):
                continue
            r = json.loads(line)
            script = r.get('script') or ':'.join(name[:-6].split('_')[1:3])
            if not (script.startswith('snap:') or script.startswith('compress:')) or script.endswith('straight'):
                continue
            rides.setdefault((name, script, r.get('wave')), []).append(r)
items = []
for (name, script, wave), rows in rides.items():
    on = [i for i, r in enumerate(rows) if r.get('st')]
    if not on:
        continue
    i0 = on[0]
    sgn = 1 if rows[i0]['st'] > 0 else -1
    turned, acc, peak = [], 0.0, None
    seq = [r for r in rows[i0:] if r.get('at')]
    for r in seq:
        acc += sgn * r['yaw'] * STEP
        turned.append(acc)
        peak = sgn * r['yaw'] if peak is None or sgn * r['yaw'] > peak else peak

    def first(level):
        return next(((i + 1) * STEP for i, x in enumerate(turned) if x >= level), None)

    def at(t):
        i = round(t / STEP) - 1
        return turned[i] if 0 <= i < len(turned) else None

    fell = next((r['tS'] - rows[i0]['tS'] for r in rows[i0:] if not r.get('at')), None)
    cause = None
    if fell is not None:
        cause = next((r.get('ph') for r in rows[i0:] if not r.get('at')), None)
    items.append({'group': name.split('_')[0] if name.startswith('tw') else name.split('_')[0], 'file': name, 'script': script, 'wave': wave, 'stance': script.split(':')[0],
                  'v0': rows[i0 - 1]['vW'] if i0 > 0 else rows[i0]['vW'], 'h05': at(0.5), 'h10': at(1.0), 't45': first(45), 't90': first(90), 'peak': peak, 'fell': fell, 'cause': cause, 'last': rows[-1]['tS']})
lines = ['| group | stance | rides | speed at the stick m/s (median) | turned at +0.5 s | at +1.0 s | reach 45° in 1.0 s | reach 90° in 1.0 s | peak yaw °/s (median, most) | fell within 2 s of the stick | fell later |',
         '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |']
for group in sorted({i['group'] for i in items}):
    for stance in ('snap', 'compress'):
        sel = [i for i in items if i['group'] == group and i['stance'] == stance]
        if not sel:
            continue
        lines.append(f"| {group} | {stance} | {len(sel)} | {f(med([i['v0'] for i in sel]), 2)} | {f(med([i['h05'] for i in sel]))} | {f(med([i['h10'] for i in sel]))} | "
                     f"{sum(1 for i in sel if i['t45'] is not None and i['t45'] <= 1.0)} | {sum(1 for i in sel if i['t90'] is not None and i['t90'] <= 1.0)} | "
                     f"{f(med([i['peak'] for i in sel]), 0)}, {f(max(i['peak'] for i in sel), 0)} | {sum(1 for i in sel if i['fell'] is not None and i['fell'] <= 2.0)} | {sum(1 for i in sel if i['fell'] is not None and i['fell'] > 2.0)} |")
text = '\n'.join(lines) + '\n'
if out:
    with open(out, 'w') as fh:
        fh.write(text)
    with open(out.replace('.md', '.jsonl'), 'w') as fh:
        for i in items:
            fh.write(json.dumps(i) + '\n')
print(text)
