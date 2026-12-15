"""3.9y §4.3 and §C.2: the dropped-in gate's threshold P, from the twin's `pr` rows.

For each `hisway` wave whose 3.9x `hisway` stand lasted (fellAfterStand null or >= 2.0), the twin's deepest nose-down
is max(-pit) over its `pr` rows with at 1 and t in [cue, cue + 1.0] (cue: the twin's summary `cue`, within half a step).
P is the largest whole degree D that at least 90 % of the waves reach. Seeds 1-10 fix P; 11-20 are the test half.
Usage: python3 -I p.py <3.9x extract dir> <twin pr rows dir (big_s<seed>.jsonl)> <seeds...>  (prints P for those seeds)
"""
import json, math, sys

xdir, prdir, seeds = sys.argv[1], sys.argv[2], [int(s) for s in sys.argv[3:]]
HALF = 1 / 120 + 1e-9
vals = []
for seed in seeds:
    x = json.load(open(f'{xdir}/s{seed}.json'))
    lasting = {s['wave'] for s in x['summary'] if s['script'] == 'hisway' and s.get('stand') is not None
               and (s.get('fellAfterStand') is None or s['fellAfterStand'] >= 2.0)}
    pr, cue = {}, {}
    with open(f'{prdir}/big_s{seed}.jsonl') as fh:
        for line in fh:
            if line.startswith('{"kind":"pr"'):
                d = json.loads(line)
                if d['script'] == 'twin':
                    pr.setdefault(d['wave'], []).append(d)
            elif line.startswith('{"kind":"summary"'):
                d = json.loads(line)
                if d['script'] == 'twin':
                    cue[d['wave']] = d.get('cue')
    for w in sorted(lasting):
        c = cue.get(w)
        rows = [d for d in pr.get(w, []) if c is not None and c - HALF <= d['t'] <= c + 1.0 + HALF and d['at'] == 1 and d['pit'] is not None]
        deep = max((-d['pit'] for d in rows), default=None)
        vals.append((seed, w, c, len(rows), deep))
ok = [v[4] for v in vals if v[4] is not None]
n = len(vals)
print(f'seeds {seeds[0]}-{seeds[-1]}: {n} lasting hisway waves; with twin rows {len(ok)}')
best = None
for D in range(0, 61):
    share = sum(1 for v in ok if v >= D) / n if n else 0
    if share >= 0.9:
        best = D
print('P =', best)
srt = sorted(ok)
print('deepest nose-down, sorted (deg):', ' '.join(f'{v:.1f}' for v in srt))
for D in (best - 2, best - 1, best, best + 1, best + 2) if best is not None else ():
    print(f'  reach {D} deg: {sum(1 for v in ok if v >= D)} of {n} ({sum(1 for v in ok if v >= D) / n:.3f})')
for v in vals:
    if v[4] is None:
        print('  no twin rows:', v)
