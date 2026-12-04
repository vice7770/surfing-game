"""3.9g: a stability report's rides against today's (3.9c's quick-D or full), by CLAUDE.md's regression rule and by group.

usage: python3 -I qcmp.py <arm report dir> <today's report dir>
A regression: a ride that lasted in today's now falls; a balance fall 0.25 s or more sooner; the lowest reserve down > 0.10.
"""
import json
import sys


def load(d):
    return {r['id']: r for r in map(json.loads, open(f'{d}/rides.jsonl'))}


arm, base = load(sys.argv[1]), load(sys.argv[2])
groups = {}
reg, imp = [], []
for i, b in base.items():
    a = arm.get(i)
    if a is None:
        reg.append(f'{i}: missing')
        continue
    g = groups.setdefault(b['group'], [0, 0, 0, 0])
    g[0] += b['fell'] and b['cause'] == 'balance'
    g[1] += a['fell'] and a['cause'] == 'balance'
    g[2] += b['stood'] and not b['fell'] and not b.get('cut')
    g[3] += a['stood'] and not a['fell'] and not a.get('cut')
    if b['stood'] and not b['fell'] and not b.get('cut') and a['fell']:
        reg.append(f"{i}: lasted, now falls at {a['fellAt']} ({a['cause']})")
    elif b['fell'] and a['fell'] and a['cause'] == 'balance' and a['fellAt'] <= b['fellAt'] - 0.25:
        reg.append(f"{i}: balance fall sooner, {a['fellAt']:.2f} against {b['fellAt']:.2f} s")
    if (b.get('lowest') or 0) - (a.get('lowest') or 0) > 0.10:
        reg.append(f"{i}: lowest reserve {a.get('lowest'):.3f} against {b.get('lowest'):.3f}")
    if b['fell'] and not a['fell'] and a['stood']:
        imp.append(f"{i}: fell at {b['fellAt']} today, now lasts")
    elif b['fell'] and a['fell'] and a['fellAt'] >= b['fellAt'] + 0.25:
        imp.append(f"{i}: falls later, {a['fellAt']:.2f} against {b['fellAt']:.2f} s")
print('| group | balance falls arm / today | lasting arm / today |')
print('| --- | --- | --- |')
for g, (b0, a0, b2, a2) in sorted(groups.items()):
    print(f'| {g} | {a0} / {b0} | {a2} / {b2} |')
print(f'\nRegressions {len(reg)}:')
for r in reg:
    print('-', r)
print(f'\nImprovements {len(imp)}:')
for r in imp:
    print('-', r)
