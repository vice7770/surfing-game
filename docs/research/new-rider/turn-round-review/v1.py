"""V1 check: vW (f rows) at tS 3/4/5 on Compress reversal rides, arm minus base, paired over rides standing in both at
that time (median, n, and the mean); plus where the base's Compress reversal rides end relative to the reversal."""
import json, os, sys, statistics as st, collections
runs, bench, base, arm, trev = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
def frames(v):
    out = collections.defaultdict(dict)
    for s in range(1, 10):
        p = os.path.join(runs, bench, v, f'big_s{s}.jsonl')
        if not os.path.exists(p): continue
        for l in open(p):
            if '"kind":"f"' not in l: continue
            r = json.loads(l)
            if not r['script'].startswith('compress:rev'): continue
            out[f"big:s{s}:w{r['wave']}:{r['script']}"][round(r['tS'] * 60)] = r
    return out
def rides(v):
    return {json.loads(l)['id']: json.loads(l) for l in open(os.path.join(runs, bench, v, 'rides.jsonl'))}
B, A = frames(base), frames(arm); RB = rides(base)
for script in ('compress:rev', 'compress:revR'):
    for T in (3, 4, 5):
        k = round(T * 60); d = []
        for rid in B:
            if not rid.endswith(script): continue
            b, a = B[rid].get(k), A.get(rid, {}).get(k)
            if b and a and b['ph'] == 'standing' and a['ph'] == 'standing': d.append(a['vW'] - b['vW'])
        print(f"{bench} {script} tS {T}: vW arm-base median {st.median(d):+.3f} mean {st.mean(d):+.3f} n {len(d)}" if d else f"{bench} {script} tS {T}: n 0")
ends = collections.Counter()
for rid, r in RB.items():
    if ':compress:rev' not in rid or not r.get('stood'): continue
    if r.get('fell') and r.get('fellAt') is not None:
        ends['fell before the reversal' if r['fellAt'] < trev else 'fell after the reversal'] += 1
    else: ends['no fall'] += 1
print(bench, base, 'Compress reversal rides:', dict(ends))
