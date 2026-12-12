"""3.9t Amendment A2, control 2: the entry is A1's. Read only.

usage: python3 -I entryctl.py <runs dir> <run> <seeds, comma-separated> [scripts, default hisway:lineA3e,hisway:lineA4e]

For each seed, each ride (wave) and each entry arm, its rows (the variant's file and its `.fin.jsonl`, every row carrying
the script's name, in file order) are compared with `hisway:bank20`'s rows of the same ride, the script's name replaced.
Reported per ride: the tS of the first row that differs (or where one sequence ends), and whether every row up to tS
0.95 s is equal. The control holds if every ride's rows are equal to 0.95 s and its first difference is in 0.95-1.05 s
(a ride whose rows never differ, one that fell before the hand-over, is listed apart).
"""
import json
import os
import sys

root, run, seeds = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(',')]
arms = (sys.argv[4] if len(sys.argv) > 4 else 'hisway:lineA3e,hisway:lineA4e').split(',')
A1 = 'hisway:bank20'


def seqs(path, names):
    out = {n: {} for n in names}
    if not os.path.exists(path):
        return out
    for line in open(path):
        for n in names:
            tag = f'"script":"{n}"'
            if tag in line:
                r = json.loads(line)
                if r.get('script') != n or r.get('kind') == 'summary':
                    break
                out[n].setdefault(r.get('wave'), []).append((r.get('tS'), line.replace(tag, '"script":"X"').rstrip('\n')))
                break
    return out


ok = True
for arm in arms:
    firsts, never, bad = [], 0, []
    for seed in seeds:
        for suffix in ('', '.fin'):
            path = os.path.join(root, run, f'big_s{seed}{suffix}.jsonl')
            S = seqs(path, [A1, arm])
            for wave in sorted(set(S[A1]) | set(S[arm])):
                a, b = S[A1].get(wave, []), S[arm].get(wave, [])
                first = None
                for i in range(max(len(a), len(b))):
                    if i >= len(a) or i >= len(b) or a[i][1] != b[i][1]:
                        first = (a[i][0] if i < len(a) else b[i][0])
                        break
                if suffix == '':
                    if first is None:
                        never += 1
                    else:
                        firsts.append(first)
                        if not (0.95 <= first <= 1.05):
                            bad.append((seed, wave, first))
                elif first is not None and first < 0.95:
                    bad.append((seed, wave, f'fin {first}'))
    held = not bad
    ok &= held
    fs = sorted(firsts)
    print(f"- `{arm}` against `{A1}`: {len(fs)} rides differ, first difference at tS {fs[0] if fs else '-'}-{fs[-1] if fs else '-'} s; "
          f"{never} rides never differ; outside 0.95-1.05 s: {bad or 'none'} -> {'holds' if held else 'FAILS'}")
print(f"control 2: {'holds' if ok else 'FAILS'}")
