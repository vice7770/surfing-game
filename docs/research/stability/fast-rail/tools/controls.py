"""3.9v phase 2: controls 1 and 2 summed over seeds and benches, as text with no local paths.

python3 -I controls.py <p2 rows root: {off,on,early}/{T1,T2}> <p1 rows root: {A0,G12b,G12}/{T1,T2}>
"""
import json
import os
import subprocess
import sys

R, P1 = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
out = []
for mine, theirs in [('off', 'A0'), ('on', 'G12b'), ('early', 'G12')]:
    tot = {'files': 0, 'rows': 0, 'equal': 0, 'differ': 0, 'unpaired': 0}
    meta = {}
    firsts = []
    for g in ['T1', 'T2']:
        for s in range(1, 6):
            a = f'{R}/{mine}/{g}/big_s{s}.jsonl'
            b = f'{P1}/{theirs}/{g}/big_s{s}.jsonl'
            if not os.path.exists(a):
                out.append(f'{mine}/{g} s{s}: missing')
                continue
            d = json.loads(subprocess.run(['python3', '-I', f'{HERE}/rowcmp.py', a, b], capture_output=True, text=True, check=True).stdout)
            tot['files'] += 1
            for k in ('rows', 'equal', 'differ', 'unpaired'):
                tot[k] += d[k]
            for k, v in d['meta'].items():
                m = meta.setdefault(k, {'pairs': 0, 'differ': 0, 'unpaired': 0, 'fields': set()})
                m['pairs'] += v['pairs']
                m['differ'] += v['differ']
                m['unpaired'] += v['unpaired']
                m['fields'].update(v['fields'])
            firsts += [dict(f, file=f'{mine}/{g} s{s}') for f in d['first']]
    out.append(f'{mine} against phase 1\'s {theirs} ({tot["files"]} files: T1 and T2, seeds 1-5): {tot["rows"]} data rows paired, '
               f'{tot["equal"]} equal, {tot["differ"]} differ, {tot["unpaired"]} unpaired')
    for k in sorted(meta):
        m = meta[k]
        out.append(f'  {k}: {m["pairs"]} paired, {m["differ"]} differ ({", ".join(sorted(m["fields"])) or "-"}), {m["unpaired"]} unpaired')
    for f in firsts[:4]:
        out.append(f'  first difference: {json.dumps(f, default=str)[:400]}')
print('\n'.join(out))
