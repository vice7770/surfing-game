#!/usr/bin/env python3
"""3.6s §0.7: this probe's switch-off rows against 3.6j's off rows.

    python3 -I same.py <this round's off dir> <3.6j's off dir>

Per ride both carry (Big seeds 1-3 and the test wave's eight): the rides.jsonl line identical in every field; every `f`
row identical; every `o` field the two probes share identical (this probe adds beta, rSlip, pSlip, rR).
"""
import collections, json, os, sys

NEW = {'beta', 'rSlip', 'pSlip', 'rR'}


def rides(d):
    out = {}
    for p in (os.path.join(d, 'rides.jsonl'), os.path.join(d, 'tw', 'rides.jsonl')):
        if os.path.exists(p):
            for line in open(p):
                r = json.loads(line)
                out[r['id']] = r
    return out


def rows(d):
    out = collections.defaultdict(list)
    files = [(os.path.join(d, f'big_s{s}.jsonl'), f'big:s{s}') for s in (1, 2, 3)]
    for n in sorted(os.listdir(d)):
        if n.startswith('tw-') and n.endswith('.jsonl') and 'twin' not in n:
            g, rest = n[:-6].split('_', 1)
            files.append((os.path.join(d, n), f"{g}:{rest.replace('_', ':')}"))
    for p, tag in files:
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"'):
                o = json.loads(line)
                rid = f"{tag}:w{o['wave']}:{o['script']}" if tag.startswith('big') else tag
                if o['kind'] == 'o':
                    for k in NEW:
                        o.pop(k, None)
                out[rid].append(o)
    return out


a, b = sys.argv[1], sys.argv[2]
ra, rb = rides(a), rides(b)
shared = sorted(set(ra) & set(rb))
same_r = sum(1 for k in shared if ra[k] == rb[k])
fa, fb = rows(a), rows(b)
fs = sorted(set(fa) & set(fb))
same_f = sum(1 for k in fs if fa[k] == fb[k])
print(f'rides.jsonl: {same_r} of {len(shared)} shared rides identical (this dir {len(ra)}, the other {len(rb)})')
print(f'f and o rows (shared o fields): {same_f} of {len(fs)} rides identical')
for k in shared:
    if ra[k] != rb[k]:
        print('  differs (ride):', k)
for k in fs:
    if fa[k] != fb[k]:
        print('  differs (rows):', k)
