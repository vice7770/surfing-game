"""Amendment 4 (after reading, not registered): the falls within 2 s of letting Compress go with the stick over, ride against ride.
usage: python3 -I rise_falls.py <rides jsonl from cp1.py> [<runs root>]
Each ride of release0:left/right is set beside Compress held and normal (T1, the same side, seed and wave). With the runs root it also
prints the body, the board and the leg of the balance falls that only the let-go ride has, beside Compress held."""
import json
import sys
from collections import Counter, defaultdict

rides = [json.loads(x) for x in open(sys.argv[1])]
ix = {(r['g'], r['stance'], r['drive'], r['seed'], r['wave']): r for r in rides}
pairs = {'compress': Counter(), 'normal': Counter()}
only = []
print('side, seed, wave: fall (tS) and class when let go | Compress held | normal')
for d in ('left', 'right'):
    for r in sorted((r for r in rides if r['g'] == 'R' and r['drive'] == d and r['P'] is not None), key=lambda r: (r['seed'], r['wave'])):
        end = r['P'] + 2.0
        o = {s: ix[('T1', s, d, r['seed'], r['wave'])] for s in pairs}
        f = {s: q['fell'] is not None and q['fell'] <= end for s, q in o.items()}
        me = r['fell'] is not None and r['fell'] <= end
        for s in pairs:
            pairs[s][(me, f[s])] += 1
        if me or any(f.values()):
            print(f"  {d} s{r['seed']} w{r['wave']}: {r['fell']} {r['cls']} | " + ' | '.join(f"{o[s]['fell']} {o[s]['cls']}" for s in pairs))
        if me and not f['compress'] and r['cls'] == 'balance':
            only.append((d, r['seed'], r['wave']))
for s, c in pairs.items():
    print(f"against {s}: both fall {c[(True, True)]}, only let go {c[(True, False)]}, only {s} {c[(False, True)]}, neither {c[(False, False)]}")
if len(sys.argv) > 2:
    for s in sorted({x[1] for x in only}):
        D = defaultdict(lambda: defaultdict(dict))
        for g, nm in (('R', 'release0:'), ('T1', 'way:compress:')):
            for line in open(f'{sys.argv[2]}/{g}/big_s{s}.jsonl'):
                h = line[:120]
                for d, ss, w in only:
                    if ss == s and f'"{nm}{d}"' in h and f'"wave":{w},' in h:
                        r = json.loads(line)
                        if r['kind'] in ('f', 'o', 'w') and 'tS' in r:
                            D[(d, w, 'let go' if g == 'R' else 'held')][round(r['tS'], 3)][r['kind']] = r
        for (d, w, who), R in sorted(D.items()):
            ts = [t for t in sorted(R) if len(R[t]) == 3 and R[t]['f']['ph'] == 'standing']
            k = 1 if next(R[t]['f']['st'] for t in ts if R[t]['f']['st']) > 0 else -1
            print(f'{d} s{s} w{w}, {who}, last standing step {ts[-1]}:  tS | lean | roll | speed | bar, its part | leg (m)')
            for x in (1.4, 1.8, 2.0, 2.2, 2.3, 2.4):
                t = min(ts, key=lambda q: abs(q - x))
                if abs(t - x) < 0.009:
                    a = R[t]
                    print(f"    {t:.2f} | {k * a['o']['bank']:.0f} | {k * a['o']['roll']:.0f} | {a['f']['vW']:.1f} | {a['f']['res']:.2f} {a['f']['lim']} | {a['w']['le']:.2f}")
