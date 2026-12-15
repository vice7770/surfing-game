"""After the lines were read (not registered, decides nothing): the same counts for R2 at -0.05 s, which today's game already
starts in time; and the rides that became a balance fall with the switch on, beside the same wave at -0.05 s.
usage: python3 -I after.py <runs> <seed> [...]"""
import io
import contextlib
import runpy
import sys
from collections import Counter
from pathlib import Path
with contextlib.redirect_stdout(io.StringIO()):
    T = runpy.run_path(str(Path(__file__).with_name('tables.py')))
A, at = T['A'], T['NAME']
say = lambda r: r['cls'] if r['fa'] is None else f"{r['cls']} {r['fa']:.2f} s"
for h in ('l2', 'r2'):
    for a, arm in [('m05', 'off')] + [(x, y) for x in T['LATES'] for y in ('off', 'on')]:
        c = Counter(r['cls'] for r in T['cell'](arm, h, a).values())
        print(f"{T['HELD'][h]}, R2 at {at[a]} s, {arm}: balance {c['balance']}, stall {c['stall']}, lasting {c['lasting']}, before {c['before']}")
print('\nnew balance falls: the ride | off | on | the same wave with R2 at -0.05 s (off)')
for k in sorted(k[1:] for k in A if k[0] == 'off' and k[2] != 'm05'):
    x, y = A[('off', *k)], A[('on', *k)]
    if y['cls'] == 'balance' and x['cls'] != 'balance':
        print(f"{T['HELD'][k[0]]}, {at[k[1]]}, {k[2]}, s{k[3]} w{k[4]} | {say(x)} | {say(y)} | {say(A[('off', k[0], 'm05', *k[2:])])}")
d = Counter()
for k in (k[1:] for k in A if k[0] == 'off' and k[2] != 'm05'):
    x, y = A[('off', *k)], A[('on', *k)]
    if x['cls'] == y['cls'] == 'stall':
        d[(k[0], 'sooner' if y['fa'] <= x['fa'] - .25 else 'later' if y['fa'] >= x['fa'] + .25 else 'same')] += 1
print('\nrides that stall in both arms, the stall 0.25 s or more sooner / later:', dict(d))
