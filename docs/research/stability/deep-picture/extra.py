#!/usr/bin/env python3
"""3.6t's extra-set reader (README §0.6), deciding nothing; written before any game run of this round.

    python3 -I extra.py OFF=DIR NAME=DIR ...   (each DIR: the probe's big_s1..3.jsonl and the report's rides.jsonl, Big 1-3)

Per drive (`<stance>:long`, a continued turn, +1 for 2 s from tS 1.0; `<stance>:rev`, +1 for 1 s then -1 for 1 s; and
`release0`, the let-go with no steer): balance falls over the ride (the benchmark's cause rule), the rides standing at
tS 3.0, and for `:long` the mean paired heading change toward the steer (+ the board's left, the script's +1) from tS 1.0
to tS 3.0 on rides standing at 3.0 in both. The release offsets are 3.6i's `release.py`, run beside.
"""
import json, sys, statistics as st, collections
DRIVES = ['none:long', 'compress:long', 'crouch:long', 'none:rev', 'compress:rev', 'crouch:rev', 'release0']


def load(d):
    R = {}
    for l in open(f'{d}/rides.jsonl'):
        r = json.loads(l)
        if r['group'] == 'big': R[r['id']] = r
    H = collections.defaultdict(dict)
    for seed in (1, 2, 3):
        for l in open(f'{d}/big_s{seed}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            o = json.loads(l)
            if o['script'].endswith(':long'): H[f"big:s{seed}:w{o['wave']}:{o['script']}"][round(o['tS'] * 60)] = o['hdg']
    return R, H


bal = lambda r: r is not None and r['stood'] and r['fell'] and r['cause'] == 'balance'
up = lambda r, t: r is not None and r['stood'] and (not r['fell'] or r['fellAt'] > t)
wrap = lambda x: (x + 180) % 360 - 180
cfg = [(a.split('=', 1)[0], load(a.split('=', 1)[1])) for a in sys.argv[1:]]
oR, oH = cfg[0][1]
print('| configuration | drive | balance falls of n | standing at tS 3.0 | heading tS 1.0 -> 3.0 toward the steer: off / arm / paired (n) |')
print('| --- | --- | --- | --- | --- |')
for name, (R, H) in cfg:
    for dr in DRIVES:
        sel = [r for r in R.values() if r['script'] == dr]
        cell = '-'
        if dr.endswith(':long'):
            pairs = []
            for r in sel:
                i = r['id']
                if not (up(r, 3.0) and up(oR.get(i), 3.0)): continue
                a, b = H.get(i, {}), oH.get(i, {})
                if 60 in a and 180 in a and 60 in b and 180 in b: pairs.append((wrap(b[180] - b[60]), wrap(a[180] - a[60])))
            if pairs: cell = f'{st.mean(p[0] for p in pairs):+.2f} / {st.mean(p[1] for p in pairs):+.2f} / {st.mean(p[1] - p[0] for p in pairs):+.2f} ({len(pairs)})'
        print(f"| {name} | {dr} | {sum(1 for r in sel if bal(r))} of {len(sel)} | {sum(1 for r in sel if up(r, 3.0))} | {cell} |")
