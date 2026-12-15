"""The stance table, checkpoint 2 and the end: the climbs, the straight rides, in and out of each stance, the hand and the pump
(REGISTRATION.md §3 to §7, groups C, S, I, H, P; T1 and T2 for the bar).
usage: python3 -I cp2.py <runs root> <cache> <out dir> <tag>"""
import json
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import CLASSES, INF, STANCES, at, deep, load, med, pair, q10, rise, steps, summ  # noqa: E402

ROOT, CACHE, OUT, TAG = sys.argv[1:5]
A = load(ROOT, ['S'], range(1, 11), CACHE)
A.update(load(ROOT, ['T1', 'T2', 'C', 'I', 'H', 'P'], range(1, 6), CACHE))
W, J = [], {}
NAMES = {'normal': 'Normal', 'medium': 'Crouch', 'tuck': 'The tuck, for a tube', 'compress': 'Compress', 'snap': 'Snap'}


def w(*x):
    W.append(' '.join(str(y) for y in x))


def f(x, n=1, sign=False):
    return '–' if x is None else 'not reached' if x == INF else (f'{x:+.{n}f}' if sign else f'{x:.{n}f}')


def put(key, v):
    J[key] = None if v is None else 'inf' if v == INF else round(v, 4) if isinstance(v, float) else v


def R(g, s, *ds):
    return [r for k, r in sorted(A.items()) if k[0] == g and k[1] == s and (not ds or k[2] in ds)]


def cell(q, n, key):
    put(key, q['diff'])
    put(key + '|n', q['n'])
    return f"{f(q['diff'], n, True)} ({q['more']} of {q['n']}; {f(q['lo'], n, True)} to {f(q['hi'], n, True)})"


def falls(g, d, s, key):
    c = Counter(r['cls'] for r in R(g, s, d))
    for x in CLASSES:
        put(f'{key}|{g} {d}|{s}|{x}', c[x])
    return ' / '.join(str(c[x]) for x in CLASSES)


w('# The stance table: the climbs, the straight rides, in and out, the hand and the pump\n')
w('## 1. The falls by class (take-off / stall / balance / other / lasting)\n')
w('| Drive | Seeds | Stands | ' + ' | '.join(NAMES[s] for s in STANCES) + ' |')
w('| --- | --- | --- |' + ' --- |' * 5)
for g, d, sd in (('C', 'climb', '1 to 5'), ('C', 'climb1', '1 to 5'), ('S', 'straight', '1 to 10'), ('I', 'inout', '1 to 3'), ('H', 'hand', '1 to 3'), ('P', 'pump', '1 to 3')):
    w(f"| {g} {d} | {sd} | {max(len(R(g, s, d)) for s in STANCES)} | " + ' | '.join(falls(g, d, s, 'falls') if R(g, s, d) else '–' for s in STANCES) + ' |')

# ---------------------------------------------------------------------------------------------------- the climbs
w('\n## 2. The climbs\n')


def first_turn(r):
    if r['P'] is None:
        return None
    return next((t - r['P'] for t, x in steps(r, r['P'], 9) if x.get('pH') is not None and x['pH'] >= 40), INF)


def phase(r):
    """Where a ride falls: the first turn, an up turn, or elsewhere."""
    t = r['ts'][-1]
    x = r['st'][t]
    if x.get('cm', 0) == 1 or (x.get('cm', 0) == 0 and x.get('sph') == 1):
        return 'up'
    ft = first_turn(r)
    return 'first' if x.get('cm', 0) == 0 and x.get('sph') == -1 and (ft is None or ft == INF) else 'else'


w('| Stance | Drive | First turn come round (s from the stick) | Against normal | Balance falls: first turn / up turn / elsewhere | Deep leans | Back under 30° | Fell first | Still over |')
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for s in STANCES:
    for d in ('climb', 'climb1'):
        rs = R('C', s, d)
        v = [x for x in (first_turn(r) for r in rs) if x is not None]
        q = summ(pair(A, ('C', s), ('C', 'normal'), first_turn, (d,)))
        c = Counter(phase(r) for r in rs if r['cls'] == 'balance')
        e = Counter(x[1] for r in rs for x in deep(r))
        put(f'climb|{s}|{d}|first', med(v))
        for nme, x in (('first', c['first']), ('up', c['up']), ('else', c['else'])):
            put(f'climb|{s}|{d}|fall {nme}', x)
        for nme, x in (('leans', sum(e.values())), ('back', e['back']), ('fell', e['fell']), ('over', e['over'])):
            put(f'deep|{d}|{s}|{nme}', x)
        ok = s != 'normal'
        w(f"| {NAMES[s]} | {d} | {f(med(v), 2)} ({sum(x < INF for x in v)} of {len(v)} reach it) | {cell(q, 2, f'climb|{s}|{d}|first diff') if ok else ''} | {c['first']} / {c['up']} / {c['else']} | {sum(e.values())} | {e['back']} | {e['fell']} | {e['over']} |")

# ------------------------------------------------------------------------------------------------------ straight
w('\n## 3. The straight ride: the speed (m/s)\n')
w('| Stance | Reading | tS 2 | tS 4 | tS 6 | tS 8 |')
w('| --- | --- | --- | --- | --- | --- |')
V = lambda t, fld: (lambda r: None if (at(r, t) if t < 8 else at(r, r['ts'][-1]) if r['ts'] and r['ts'][-1] >= 7.95 else None) is None else (at(r, t) if t < 8 else r['st'][r['ts'][-1]])[fld])
for s in STANCES:
    for fld, lab in (('vW', 'through the water'), ('vG', 'over the ground')):
        o = []
        for t in (2, 4, 6, 8):
            v = [x for x in (V(t, fld)(r) for r in R('S', s)) if x is not None]
            put(f'straight|{s}|{fld}|{t}', med(v)); put(f'straight|{s}|{fld}|{t}|n', len(v))
            o.append(f'{f(med(v), 2)} ({len(v)})')
        w(f'| {NAMES[s]} | {lab} | ' + ' | '.join(o) + ' |')
        if s != 'normal':
            w(f'| | less normal, same waves | ' + ' | '.join(cell(summ(pair(A, ('S', s), ('S', 'normal'), V(t, fld))), 2, f'straight|{s}|{fld}|{t}|diff') for t in (2, 4, 6, 8)) + ' |')

# ------------------------------------------------------------------------------------------------------- the bar
w('\n## 4. The lowest bar, and the part that sets it\n')


def low(r, a, b):
    z = [(x['res'], x['lim']) for _, x in steps(r, a, b)]
    return min(z) if z else None


w('*From the stand to tS 5.0 s on the rides still up there; the straight ride also from tS 1 to 3 s. The red is the share of the standing steps from tS 1 to 5 s with the bar under 0.3, all rides pooled.*\n')
w('| Drive | Stance | Rides up at 5 s | Lowest bar, median | Set by | Red |')
w('| --- | --- | --- | --- | --- | --- |')
for g, ds, lab in (('S', ('straight',), 'straight'), ('T1', ('left', 'right'), 'T1 left, right'), ('T1', ('rev', 'revR'), 'T1 rev, revR'), ('T2', ('left', 'right'), 'T2 left, right'), ('C', ('climb', 'climb1'), 'climbs')):
    for s in STANCES:
        rs = R(g, s, *ds)
        up = [r for r in rs if at(r, 5.0) is not None]
        z = [low(r, 0, 5) for r in up]
        c = Counter(x[1] for x in z)
        red = [x['res'] < 0.3 for r in rs for _, x in steps(r, 1, 5)]
        put(f'bar5|{lab}|{s}', med([x[0] for x in z])); put(f'bar5|{lab}|{s}|n', len(up)); put(f'red|{lab}|{s}', sum(red) / len(red) if red else None)
        w(f"| {lab} | {NAMES[s]} | {len(up)} | {f(med([x[0] for x in z]), 2)} | {', '.join(f'{a} {b}' for a, b in c.most_common())} | {100 * sum(red) / max(1, len(red)):.0f} % |")
w('\n| Straight, tS 1 to 3 s | ' + ' | '.join(NAMES[s] for s in STANCES) + ' |')
w('| --- |' + ' --- |' * 5)
for lab, fn in (('Lowest bar, median over rides', lambda r: None if at(r, 3.0) is None else low(r, 1, 3)[0]), ('Median bar', lambda r: None if at(r, 3.0) is None else med([x['res'] for _, x in steps(r, 1, 3)]))):
    o = []
    for s in STANCES:
        v = [x for x in (fn(r) for r in R('S', s)) if x is not None]
        put(f'bar13|{lab}|{s}', med(v))
        o.append(f'{f(med(v), 2)} ({len(v)})')
    w(f'| {lab} | ' + ' | '.join(o) + ' |')

# ------------------------------------------------------------------------------------------------------ in and out
w('\n## 5. Into and out of each low stance (straight; in at tS 2.0, out at 4.0)\n')
rows = {}
for s in STANCES[1:]:
    rs = R('I', s)
    ins = [next((t - r['I'] for t, x in steps(r, r['I'], r['I'] + 2) if -x['le'] >= 0.9 * at(r, r['I'] + 0.5)['hd']), INF) for r in rs if r['I'] is not None and at(r, r['I'] + 0.5) is not None]
    out = [rise(r) for r in rs if r['L'] is not None]
    rows[s] = (ins, out)
w('| Reading | ' + ' | '.join(NAMES[s] for s in STANCES[1:]) + ' |')
w('| --- |' + ' --- |' * 4)


def q(v, n, key):
    put(key, med(v)); put(key + '|n', len(v))
    return f'{f(med(v), n)} ({f(q10(v, .1), n)} to {f(q10(v, .9), n)}; {len(v)})'


w('| In: to 90 % of the depth (s) | ' + ' | '.join(q(rows[s][0], 2, f'in|{s}') for s in STANCES[1:]) + ' |')
for k, lab, n in (('half', 'Out: half way up (s)', 2), ('tall', 'Out: tall, 90 % of the way up (s)', 2), ('top', 'Out: the top (s)', 2), ('topH', 'The leg there (m over the riding stance)', 3), ('set', 'Out: settled (s)', 2),
                  ('aim up', 'The aim back at the riding stance (s)', 2), ('lv', 'Fastest rise (m/s)', 2), ('load max', 'Largest leg force (body weights)', 2), ('load min', 'Least leg force (body weights)', 2)):
    w(f'| {lab} | ' + ' | '.join(q([o[k] for o in rows[s][1] if k in o], n, f'out|{s}|{k}') for s in STANCES[1:]) + ' |')
for s in STANCES[1:]:
    cells = [cell(summ(pair(A, ('I', s, 'inout'), ('S', 'normal', 'straight'), V(t, 'vW'))), 2, f'inout vW|{s}|{t}') for t in (3, 4, 5, 6)]
    w(f'\n{NAMES[s]}, speed through the water less normal straight at tS 3, 4, 5, 6: ' + '; '.join(cells))

# ------------------------------------------------------------------------------------------------------- the hand
w('\n## 6. The hand held from tS 1.0 (straight)\n')
w('| Stance | Held steps | Hand in the water | A side found | In the water without the key, same stance and seconds | Speed less the same stance: 1 s | 2 s | 3 s | Falls here | Falls without the key |')
w('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for s in ('normal', 'medium', 'compress'):
    rs = R('H', s)
    h = [x for r in rs for _, x in r['st'].items() if x.get('hk') == 1]
    wav = {r['key'][3:] for r in rs}
    base = [r for r in R('S', s) if r['key'][3:] in wav]
    n = [x for r in base for _, x in steps(r, 1.0, 9)]
    wet, side, dry = (sum(x['fhd'] > 1 for x in h) / max(1, len(h)), sum(x['hs'] != 0 for x in h) / max(1, len(h)), sum(x['fhd'] > 1 for x in n) / max(1, len(n)))
    put(f'hand|{s}|wet', wet); put(f'hand|{s}|side', side); put(f'hand|{s}|without', dry)
    cb, cs = Counter(r['cls'] for r in rs), Counter(r['cls'] for r in base)
    v = [cell(summ(pair(A, ('H', s, 'hand'), ('S', s, 'straight'), V(1 + t, 'vW'))), 2, f'hand|{s}|vW {t}') for t in (1, 2, 3)]
    w(f"| {NAMES[s]} | {len(h)} | {100 * wet:.1f} % | {100 * side:.1f} % | {100 * dry:.1f} % | " + ' | '.join(v) + f" | {' / '.join(str(cb[x]) for x in CLASSES)} | {' / '.join(str(cs[x]) for x in CLASSES)} |")

# ------------------------------------------------------------------------------------------------------- the pump
w('\n## 7. The front pump, a press each second from tS 1.0 (straight)\n')
w('| Stance | Presses sent / started / refused | Net speed less the same stance, per press, at tS 2 | 4 | 6 | Net at 1 s after a press, every press pooled | Falls here | Falls without it |')
w('| --- | --- | --- | --- | --- | --- | --- | --- |')
for s in ('normal', 'medium', 'compress'):
    rs = R('P', s)
    wav = {r['key'][3:] for r in rs}
    base = [r for r in R('S', s) if r['key'][3:] in wav]
    last = [r['st'][r['ts'][-1]].get('fp') for r in rs if r['ts']]
    last = [x for x in last if x]
    v = []
    for t in (2, 4, 6):
        m = summ(pair(A, ('P', s, 'pump'), ('S', s, 'straight'), V(t, 'vW')))
        put(f'pump|{s}|net {t}', m['diff']); put(f'pump|{s}|net {t}|n', m['n'])
        v.append(f"{f(m['diff'] / (t - 1), 3, True) if m['n'] else '–'} (net {f(m['diff'], 2, True)}, {m['more']} of {m['n']}; {f(m['lo'], 2, True)} to {f(m['hi'], 2, True)})")
    step = []
    for r in rs:
        b = A.get(('S', s, 'straight', *r['key'][3:]))
        for t in [t for t, x in r['st'].items() if x.get('pp') == 1]:
            x0, x1, y0, y1 = at(r, t), at(r, t + 1.0), b and at(b, t), b and at(b, t + 1.0)
            if None not in (x0, x1, y0, y1):
                step.append((x1['vW'] - x0['vW']) - (y1['vW'] - y0['vW']))
    put(f'pump|{s}|a press', med(step)); put(f'pump|{s}|a press|n', len(step))
    cb, cs = Counter(r['cls'] for r in rs), Counter(r['cls'] for r in base)
    w(f"| {NAMES[s]} | {sum(x['pr'] for x in last)} / {sum(x['n'] for x in last)} / {sum(x['ig'] for x in last)} | " + ' | '.join(v) + f" | {f(med(step), 3, True)} ({sum(x > 0 for x in step)} of {len(step)} up) | {' / '.join(str(cb[x]) for x in CLASSES)} | {' / '.join(str(cs[x]) for x in CLASSES)} |")

os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/tables-{TAG}.md', 'w').write('\n'.join(W) + '\n')
json.dump(J, open(f'{OUT}/main-{TAG}.json', 'w'), indent=0)
with open(f'{OUT}/rides-{TAG}.jsonl', 'w') as out:
    for k, r in sorted(A.items()):
        if k[0] in ('T1', 'T2'):
            continue
        z = low(r, 0, 5)
        d = {'g': k[0], 'stance': k[1], 'drive': k[2], 'seed': k[3], 'wave': k[4], 'fell': r['fa'], 'cls': r['cls'], 'bar5': None if z is None else [round(z[0], 2), z[1]], 'up5': at(r, 5.0) is not None,
             **{f'v{t}': (lambda x: None if x is None else round(x, 2))(V(t, 'vW')(r)) for t in (2, 4, 6, 8)}}
        if k[0] == 'C':
            ft = first_turn(r)
            d.update(first=None if ft in (None, INF) else round(ft, 2), where=phase(r), deep=[[round(x[0], 2), x[1]] for x in deep(r)])
        if k[0] == 'I' and r['L'] is not None:
            d['rise'] = {a: (None if b in (None, INF) else round(b, 3)) for a, b in rise(r).items()}
        out.write(json.dumps(d) + '\n')
print(len(A), 'rides;', len(J), 'numbers')
