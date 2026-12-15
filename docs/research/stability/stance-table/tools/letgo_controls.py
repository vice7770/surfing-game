"""The let-go test's R1 and R2 (LET-GO.md §6). usage: python3 -I letgo_controls.py <runs root> <seeds, comma-separated>
R1, as text and with the script's name taken out: each arm's rows before R2 is let go against the arm that holds it. R2: the keys sent, the
depths asked and reached, and in which arms the quicker turn back (`o.rv`, `reverseDip`) starts."""
import json
import re
import sys
from collections import defaultdict
from statistics import median

root, seeds = sys.argv[1], sys.argv[2].split(',')
SKIP = {'cp', 's', 'sd', 'c', 'bd', 'summary'}
SC = re.compile(r'"script":"lg:(\w+):(\w+)","wave":(\d+)')
TS = re.compile(r'"tS":(-?[0-9.]+)')
CUT = {'tall': 1.0, 'crouch': 1.0, 'xm1': 1.9, 'x0': 2.0, 'x1': 2.1, 'x2': 2.2}
r1, asked, sent = defaultdict(lambda: [0, 0, 0]), defaultdict(list), defaultdict(set)
leg, dip = defaultdict(list), defaultdict(lambda: [0, 0, []])
for s in seeds:
    text, rows = defaultdict(list), defaultdict(lambda: defaultdict(dict))
    for line in open(f'{root}/L/big_s{s}.jsonl'):
        m = SC.search(line, 0, 130)
        if not m:
            continue
        k, kind = (m.group(1), m.group(2), int(m.group(3))), line[9:line.index('"', 9)]
        t = TS.search(line, 0, 200)
        ts = float(t.group(1)) if t else -1.0
        if kind not in SKIP and kind != 'k' and ts < 2.3:
            text[k].append((ts, line.replace(m.group(0), '', 1)))
        if kind in ('k', 'w', 'o', 'f'):
            rows[k][round(ts, 4)][kind] = json.loads(line)
    for (arm, d, w), x in text.items():
        if arm in CUT:
            base = text.get(('both' if arm.startswith('x') else 'r2', d, w))
            if base is None:
                continue
            p, q = ([y for u, y in z if u < CUT[arm] - 0.001] for z in (x, base))
            c = r1[arm]
            c[0], c[1], c[2] = c[0] + 1, c[1] + len(p), c[2] + (p != q)
    for (arm, d, w), x in rows.items():
        st = [(t, y) for t, y in sorted(x.items()) if 'k' in y and 'w' in y and 'o' in y and y.get('f', {}).get('ph') == 'standing' and y['f']['at'] == 1]
        for t, y in st:
            key = (y['k']['l2'], y['k']['r2'])
            sent[arm].add((0 if t < 0.21 else 1 if t < CUT.get(arm, 9) - 0.02 else 2 if t > CUT.get(arm, 9) + 0.02 else 1.5, key))
            if t > 0.22:
                asked[(arm, key)].append((y['w']['hd'], y['o']['rv']['sh'] > 0))
        off = next((t for t, y in st if t > 0.3 and y['k']['r2'] == 0), None) if arm in CUT else None
        if off is not None:
            late = [-y['w']['le'] for t, y in st if off + 1.5 <= t <= off + 2.0 and y['o']['rv']['sh'] == 0]
            if late:
                leg[arm].append(median(late))
        if d.startswith('rev') and any(t >= 2.1 for t, _ in st):
            on = next((t for t, y in st if 1.95 <= t <= 2.3 and y['o']['rv']['sh'] > 0), None)
            c = dip[arm]
            c[0] += 1
            if on is not None:
                c[1] += 1
                c[2].append(on)
print(f'R1, seeds {",".join(seeds)}: rows before R2 is let go against the arm that holds it, as text')
for a, (n, m, bad) in sorted(r1.items()):
    print(f'  {a}: {n} pairs, {m} rows, {bad} differ -> {"EQUAL" if bad == 0 else "NOT EQUAL"}')
print('R2: (L2, R2) sent, before 0.2 s | held | the release step or its neighbours | after')
for a, v in sorted(sent.items()):
    print(f'  {a}: ' + ' | '.join(str(sorted(k for p, k in v if p == i)) for i in (0, 1, 1.5, 2)))
print('R2: the depth asked (m) by the keys held, away from a dip; and the deepest during one')
for (a, k), v in sorted(asked.items()):
    q, dd = [h for h, i in v if not i], [h for h, i in v if i]
    print(f'  {a} {k}: median {median(q):.4f}, {min(q):.4f} to {max(q):.4f} ({len(q)} steps)' + (f'; in a dip up to {max(dd):.4f} ({len(dd)})' if dd else '') if q else f'  {a} {k}: only in a dip')
print('R2: the leg 1.5 to 2 s after R2 is let go (m below the riding stance): median of the rides, least, most')
for a, v in sorted(leg.items()):
    print(f'  {a}: {median(v):.3f}, {min(v):.3f} to {max(v):.3f} ({len(v)} rides)')
print('R2: the quicker turn back starts at the crossing (rides up there)')
for a, (n, m, t) in sorted(dip.items()):
    print(f'  {a}: {m} of {n}' + (f', from tS {min(t):.3f} to {max(t):.3f}' if t else ''))
