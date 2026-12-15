"""Round T: one line per arm from a `probes.py` table (arm less control, the median of the paired differences).
usage: python3 -I summary.py <probes-*.md> ..."""
import re
import sys

PRESS = ['t5 s', 'deepest wrong-way ° (to 0.6 s)', 'heading at 0.4 °', 'heading at 0.6 °', 'heading at 0.8 °', 'heading at 1.0 °', 'body 10° s', 'rail 10° s']
REV = ['the board starts back s', 'deepest old-way °', "heading back at the reversal's s", 'heading at 0.5 °', 'heading at 1.0 °', 'body upright s', 'deck level s', 'rail 10° new side s']
for path in sys.argv[1:]:
    arm, rows, head = None, {}, ''
    for line in open(path):
        if line.startswith('# '):
            head = line[2:].strip()
        if line.startswith('Control'):
            con = line.strip()
        m = re.match(r'## (\S+): (\d+) pairs', line)
        if m:
            arm = m.group(1)
            rows[arm] = {'pairs': m.group(2)}
        elif line.startswith('Falls') and arm:
            f = re.match(r'Falls: (\d+) rides, (\d+) within 1.5 s of the event \((\d+) leaning toward the stick\), (\d+) by 8 s', line)
            rows[arm]['falls'] = f'{f.group(2)} ({f.group(3)} in) / {f.group(4)} of {f.group(1)}'
        elif line.startswith('| ') and arm:
            c = [x.strip() for x in line.strip('|\n').split('|')]
            if len(c) >= 6 and c[0] not in ('Mark', '---', 's'):
                rows[arm][c[0]] = (c[4], c[1].split()[0], c[5], c[2], c[3])
    keys = REV if any(REV[0] in r for r in rows.values()) else PRESS
    print(f'**{head}**\n\n{con}\n')
    print('| Arm | Pairs | ' + ' | '.join(k for k in keys) + ' | Falls within 1.5 s (leaning in) / by 8 s |')
    print('| --- | --- |' + ' --- |' * (len(keys) + 1))
    for a, r in rows.items():
        cells = []
        for k in keys:
            v = r.get(k)
            cells.append('–' if v is None or v[0] == '–' else f'{v[0]} ({v[2].replace(" ", "")} of {v[1]})')
        print(f"| {a} | {r['pairs']} | " + ' | '.join(cells) + f" | {r.get('falls', '')} |")
    print('\nEach cell: the arm less the control, the median of the pairs, then (pairs lower / pairs higher of the pairs with both).\n')
