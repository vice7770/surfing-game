"""3.8f: the per-ride table, the verdicts (REGISTRATION §4.1), the Medium counts, the pooled slow-end reading (§4.2)
and the damping sizes (§4.3), from the labelled split directories and the raw long-hold rows.
usage: python3 -I verdict.py <split root> <runs root>"""
import json
import os
import sys

S, R = sys.argv[1], sys.argv[2]
NUDGES = [('base', 'g1', ''), ('a0.99', 'g099', ''), ('a1.01', 'g101', ''), ('early', 'g1', '-e'), ('late', 'g1', '-l')]


def rides(group, variant, nudge=''):
    p = f'{S}/{group}-{variant}{nudge}/rides.jsonl'
    return {r['id']: r for r in map(json.loads, open(p))} if os.path.exists(p) else None


def lasts(r):
    return r is not None and r['stood'] and not r['fell'] and not r['cut']


def cell(r):
    if r is None:
        return 'no stand'
    if not r['stood']:
        return 'no stand'
    if r['fell']:
        return f"falls +{r['fellAt']:.2f} ({r['cause']}), low {r['lowest']:.3f}"
    return f"lasts, low {r['lowest']:.3f}" if not r['cut'] else 'cut'


TARGETS = ['med:s1:w6:hisway', 'med:s2:w11:hisway', 'med:s1:w10:hisway', 'med:s2:w2:hisway', 'big:s3:w6:none:left']
print('## Per ride, per nudge (today | braced)\n')
print('| ride | nudge | today | braced | pair splits |')
print('| --- | --- | --- | --- | --- |')
verdicts = {}
for rid in TARGETS:
    drop = rid in ('med:s1:w10:hisway', 'med:s2:w2:hisway')
    splits = []
    for name, g, nd in NUDGES:
        if nd and not rid.endswith('hisway'):
            continue
        a, b = rides(g, 'today', nd), rides(g, 'braced', nd)
        if a is None or b is None:
            print(f'| {rid} | {name} | (not run yet) | | |')
            continue
        ta, tb = a.get(rid), b.get(rid)
        if drop:
            s = (lasts(ta) and not lasts(tb)) or (lasts(ta) and lasts(tb) and tb['lowest'] < ta['lowest'] - 0.10)
        else:
            s = lasts(ta) and not lasts(tb)
        splits.append((name, s))
        print(f'| {rid} | {name} | {cell(ta)} | {cell(tb)} | {"yes" if s else "no"} |')
    base = dict(splits).get('base')
    others = [s for n, s in splits if n != 'base']
    miss = sum(1 for s in others if not s)
    if base is None or not others:
        v = 'incomplete'
    elif not base:
        v = 'base does not split'
    elif miss == 0:
        v = 'real'
    elif miss == 1 and len(others) > 2:
        v = 'mixed'
    else:
        v = 'edge'
    verdicts[rid] = (v, f'{len(others) - miss} of {len(others)} nudges split')
print('\n## Verdicts\n')
for rid, (v, why) in verdicts.items():
    print(f'- {rid}: **{v}** (base splits; {why})')

print('\n## Medium: balance falls (his way) and lasting, per run\n')
print('| run | today: balance (his way) / lasts | braced | bd05 | bd1 |')
print('| --- | --- | --- | --- | --- |')
pooled = {'today': [0, 0, 0], 'braced': [0, 0, 0]}
for name, g, nd in NUDGES:
    cells = []
    for v in ('today', 'braced', 'bd05', 'bd1'):
        x = rides(g, v, nd)
        if x is None:
            cells.append('—')
            continue
        med = [r for r in x.values() if r['group'] == 'med']
        bal = [r for r in med if r['fell'] and r['cause'] == 'balance']
        hw = [r for r in bal if r['script'] == 'hisway']
        hwall = [r for r in med if r['script'] == 'hisway' and r['stood']]
        cells.append(f'{len(bal)} ({len(hw)}) / {sum(1 for r in med if lasts(r))}' + ('' if not nd else ' (his way only)'))
        if v in pooled:
            pooled[v][0] += len(hw)
            pooled[v][1] += sum(1 for r in hwall if lasts(r))
            pooled[v][2] += len(hwall)
    print(f'| {name} | ' + ' | '.join(cells) + ' |')
print('\n## Pooled his way on Medium over the base and four nudges\n')
for v, (bal, last, n) in pooled.items():
    print(f'- {v}: {bal} balance falls, {last} last 5 s, of {n} ride-runs')

# The long hold (raw rows): every his-way rider, fall time up to 8 s, paired today vs braced by (nudge, seed, wave).
print('\n## The long hold (8 s), his way on Medium, today vs braced\n')
def long_falls(group, script_suffix):
    out = {}
    d = f'{R}/{group}'
    if not os.path.isdir(d):
        return out
    for name in os.listdir(d):
        if not name.startswith('med_') or not name.endswith('.jsonl'):
            continue
        rows = [json.loads(l) for l in open(f'{d}/{name}')]
        if not any(r['kind'] == 'done' for r in rows):
            continue
        for r in rows:
            if r['kind'] == 'summary' and r['script'].split('/', 1)[1] == script_suffix and r['stand'] is not None:
                out[(r['script'].split('/')[0], r['seed'], r['wave'])] = (r['fellAfterStand'], r['cause'])
    return out
diffs = []
sooner = later = both_last = 0
lines = []
for name, g, sfx in [('base', 'g1', 'hisway^'), ('a0.99', 'g099', 'hisway^'), ('a1.01', 'g101', 'hisway^'), ('early', 'g1', 'hisway~e^'), ('late', 'g1', 'hisway~l^')]:
    L = long_falls(g, sfx)
    for (v, seed, wave), (ft, cause) in sorted(L.items()):
        if v != 'today':
            continue
        b = L.get(('braced', seed, wave))
        if b is None:
            continue
        fa = ft if ft is not None else 8.0
        fb = b[0] if b[0] is not None else 8.0
        if ft is None and b[0] is None:
            both_last += 1
        else:
            diffs.append(fb - fa)
            sooner += fb < fa - 1e-9
            later += fb > fa + 1e-9
        lines.append(f'| {name} | s{seed} w{wave} | {ft if ft is not None else "lasts 8 s"} {cause or ""} | {b[0] if b[0] is not None else "lasts 8 s"} {b[1] or ""} |')
print('| nudge | wave | today falls at (s) | braced falls at (s) |')
print('| --- | --- | --- | --- |')
print('\n'.join(lines))
diffs.sort()
med = diffs[len(diffs) // 2] if len(diffs) % 2 else (sum(diffs[len(diffs) // 2 - 1:len(diffs) // 2 + 1]) / 2 if diffs else None)
print(f'\nPairs with a fall by 8 s: {len(diffs)} (braced sooner {sooner}, later {later}, same {len(diffs) - sooner - later}); both last 8 s: {both_last}; median braced - today: {med}')
