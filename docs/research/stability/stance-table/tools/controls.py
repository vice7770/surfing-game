"""The stance table's R1 and R2 (REGISTRATION.md §8), from the raw rows, as text.
usage: python3 -I controls.py <runs root> <seed> [<seed> ...]
R1: rows of two rides of one wave, every kind but x, s, sd, c and bd, the script's name taken out, up to the first different input.
R2: the stance key on every standing step, the depth asked and reached, and the trim."""
import json
import os
import re
import sys
from collections import defaultdict

ROOT, SEEDS = sys.argv[1], [int(x) for x in sys.argv[2:]]
SKIP = {'x', 's', 'sd', 'c', 'bd', 'summary'}
TS = re.compile(r'"tS":(-?[0-9.]+)')
SC = re.compile(r'"script":"([^"]+)","wave":(\d+)')
ASK = {'normal': (0, 0), 'medium': (0.72, 0.1955), 'tuck': (1, 0.45), 'compress': (1, 0.30), 'snap': (1, 0.30)}
tot = defaultdict(lambda: [0, 0, 0, []])
r2 = defaultdict(lambda: {'steps': 0, 'bad key': 0, 'hd': set(), 'tr': 0})


def grab(path):
    """{(script, wave): [(tS, text)]} up to tS 2.02."""
    out = defaultdict(list)
    for line in open(path):
        m = SC.search(line, 0, 120)
        if not m:
            continue
        k = line[9:line.find('"', 9)]
        if k in SKIP:
            continue
        t = TS.search(line, 0, 200)
        ts = float(t.group(1)) if t else -1.0
        if k in ('f', 'w') and m.group(1).startswith('way:'):
            r = json.loads(line)
            _, st, dr = m.group(1).split(':')
            if k == 'f' and r['ph'] == 'standing' and r['at'] == 1:
                want = ASK[st][0] if (2.0 - 1e-6 <= ts < 4.0 - 1e-6 if dr == 'inout' else ts >= 0.2 - 1e-6) else 0
                # the step the key changes on is left out of R2 only: the clock's rounding puts it there or a step later
                if not any(abs(ts - e) < 0.001 for e in ((2.0, 4.0) if dr == 'inout' else (0.2,))):
                    c = r2[(st, 'inout' if dr == 'inout' else 'held')]
                    c['steps'] += 1
                    c['bad key'] += r['sc'] != want
            if k == 'w' and ts >= 0.5 and dr != 'inout':
                r2[(st, 'held')]['hd'].add(r['hd'])
        if ts <= 2.02:
            out[(m.group(1), int(m.group(2)))].append((ts, line.replace(f'"script":"{m.group(1)}"', '"script":"*"', 1)))
    return out


def same(lab, x, y, until):
    """Rows with tS < until, as text, in order. The stand row has no tS and is compared too."""
    p = [t for ts, t in x if ts < until - 1e-6]
    q = [t for ts, t in y if ts < until - 1e-6]
    c = tot[lab]
    c[0] += 1
    c[1] += len(p)
    if p != q:
        c[2] += 1
        c[3].append(next((i for i, (u, v) in enumerate(zip(p, q)) if u != v), min(len(p), len(q))))


ST = list(ASK)
for s in SEEDS:
    D = {g: grab(f'{ROOT}/{g}/big_s{s}.jsonl') for g in ('R', 'T1', 'T2', 'C', 'S', 'I', 'H', 'P') if os.path.exists(f'{ROOT}/{g}/big_s{s}.jsonl')}
    waves = sorted({w for g in D.values() for _, w in g})
    for w in waves:
        G = lambda g, name: D.get(g, {}).get((name, w))
        base = G('S', 'way:normal:straight')
        if base is None:
            continue
        for g, ds in (('T1', ('left', 'right', 'rev', 'revR')), ('T2', ('left', 'right')), ('C', ('climb', 'climb1')), ('S', ('straight',)), ('H', ('hand',)), ('P', ('pump',))):
            for d in ds:
                for st in ST:
                    x = G(g, f'way:{st}:{d}')
                    if x is None:
                        continue
                    same('the five stances before tS 0.2', x, base, 0.2)
                    y = G('S', f'way:{st}:straight')
                    same(f'{g} against the straight ride of its stance, before its own input', x, y, 0.5 if d == 'climb' else 1.0)
        for st in ST:
            for a, b in (('left', 'rev'), ('right', 'revR')):
                if G('T1', f'way:{st}:{a}') is not None:
                    same('T1 and the reversal before tS 2.0', G('T1', f'way:{st}:{a}'), G('T1', f'way:{st}:{b}'), 2.0)
                    same('T1 and T2 before tS 2.0', G('T1', f'way:{st}:{a}'), G('T2', f'way:{st}:{a}'), 2.0)
            if G('I', f'way:{st}:inout') is not None:
                same('in and out against normal straight before tS 2.0', G('I', f'way:{st}:inout'), base, 2.0)
        for d in ('release0', 'release0:left', 'release0:right'):
            if G('R', d) is not None:
                same('the rise against Compress straight before tS 1.0', G('R', d), G('S', 'way:compress:straight'), 1.0)
print(f'R1, seeds {SEEDS}: pairs of rides, rows compared, pairs that differ (the first different rows)')
for k, v in tot.items():
    print(f'  {k}: {v[0]} pairs, {v[1]} rows, {v[2]} differ {v[3][:5] if v[3] else ""} -> {"EQUAL" if v[2] == 0 else "NOT EQUAL"}')
print('R2: standing steps, steps whose stance key is not the one asked, the depths asked from tS 0.5')
for k, v in sorted(r2.items()):
    print(f"  {k[0]} ({k[1]}): {v['steps']} steps, {v['bad key']} wrong, depth asked {sorted(v['hd']) if len(v['hd']) < 6 else (min(v['hd']), max(v['hd']), len(v['hd']))}")
