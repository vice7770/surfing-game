#!/usr/bin/env python3
"""3.6x: the replays' plans (README §0.5). For each wave with searches in `<scratch>/36x/p1/`, the best ride of each case
over all its searches (the highest score; the earlier ride on a tie), its exact scaled values from its `ride` row, into
`<scratch>/36x/replay/s<seed>w<wave>.plans.json` as [{tag: 'best:<case id>', script, values, from: {file, rid}}].

    python3 -I replay.py <scratch>
"""
import collections, glob, json, os, sys

S = sys.argv[1]
best = {}
for p in sorted(glob.glob(f'{S}/36x/p1/*.jsonl')):
    seed = wave = None
    for line in open(p):
        if line.startswith('{"kind":"control"'):
            o = json.loads(line); seed, wave = o['seed'], o['wave']
        elif line.startswith('{"kind":"ride"'):
            o = json.loads(line)
            cid = f"big:s{seed}:w{wave}:{o['script']}"
            key = (o['score'], -o['n'])
            if cid not in best or key > best[cid][0]:
                best[cid] = (key, seed, wave, o, p)
os.makedirs(f'{S}/36x/replay', exist_ok=True)
by = collections.defaultdict(list)
for cid, (key, seed, wave, o, p) in sorted(best.items()):
    by[(seed, wave)].append({'tag': f'best:{cid}', 'script': o['script'], 'values': o['values'], 'from': {'file': p, 'rid': f"s{o['search']}:g{o['gen']}:k{o['k']}", 'score': o['score']}})
for (seed, wave), plans in sorted(by.items()):
    out = f'{S}/36x/replay/s{seed}w{wave}.plans.json'
    json.dump(plans, open(out, 'w'), indent=1)
    print(out, [p['tag'] for p in plans])
