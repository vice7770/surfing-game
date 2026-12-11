"""3.9q phase 14 (post hoc): the bank hand's moment about t (`bk.qHb`), its integral and its tracking error over tS 0-3 s
(the ramp included), every `bk` row but each ride's first. usage: python3 -I p14hand.py <runs dir>/<run>"""
import json, sys, os, collections
root = sys.argv[1]
H = collections.defaultdict(list); I = collections.defaultdict(list); E = collections.defaultdict(list)
for seed in (1, 2, 3, 4):
    for line in open(os.path.join(root, f'big_s{seed}.jsonl')):
        if not line.startswith('{"kind":"bk"'): continue
        r = json.loads(line)
        if r.get('first') or r['tS'] > 3: continue
        H[r['script']].append(abs(r['qHb'])); I[r['script']].append(r['integ']); E[r['script']].append(abs(r['beta'] - r['tgt']))
q = lambda xs, p: sorted(xs)[int(p * (len(xs) - 1))]
for sc in sorted(H, key=lambda s: float(s.split('bank')[1])):
    print(f"- `{sc}`: rows {len(H[sc])}; |qHb| p50 {q(H[sc],.5):.1f}, p90 {q(H[sc],.9):.1f}, p99 {q(H[sc],.99):.1f}, max {max(H[sc]):.1f} N m; integral p50 {q(I[sc],.5):.1f} N m; |beta - target| p90 {q(E[sc],.9):.2f} deg")
