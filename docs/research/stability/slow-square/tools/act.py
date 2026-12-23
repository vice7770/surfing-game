"""act.py <folder of act.ts's rides> [runs]: M6, how many are down 5 and 8 s after the stand with the law and without it, action by action; and with [runs], that `plain` is the report's own ride (its arms off and sq)."""
import glob, json, os, sys
from collections import defaultdict
D = sys.argv[1]; F = defaultdict(dict)
for f in sorted(glob.glob(f'{D}/*.jsonl')):
    n = os.path.basename(f)[:-6]
    for l in open(f):
        if not l.startswith('{"kind":"f"'): continue
        d = json.loads(l); stance, side, act, arm = d['script'].split(':'); F[n.split('_')[0], act, (n, d['wave'], stance, side)].setdefault(arm, []).append(d)
end = lambda L: (L[-1]['tS'], not L[-1]['at'])
def down(L, t): return end(L)[0] < t - .009
WHAT = dict(plain='nothing', pump="the owner's pump", foot='the back foot, stick centred', footturn='the back foot with the stick the other way', front='the front pump', up='let up out of Compress')
print('| | rides | down at 5 s | down at 8 s | mean, s | longer / shorter by 0.3 s | down at 5 s only with it | only without |\n| --- | --- | --- | --- | --- | --- | --- | --- |')
worst = []
for act in WHAT:
    for z in ('med', 'big', None):
        K = [k for k in F if k[1] == act and z in (None, k[0]) and len(F[k]) == 2]
        if not K: continue
        P = [(F[k]['off'], F[k]['sq']) for k in K]; c = lambda i, t: sum(down(p[i], t) for p in P)
        print(f"| {WHAT[act]}, {dict(med='Medium', big='Big').get(z, 'both')} | {len(P)} | {c(0, 5)} -> {c(1, 5)} | {c(0, 8)} -> {c(1, 8)} | {sum(min(8, end(a)[0]) for a, _ in P) / len(P):.2f} -> {sum(min(8, end(b)[0]) for _, b in P) / len(P):.2f} | "
              f"{sum(end(b)[0] > end(a)[0] + .3 for a, b in P)} / {sum(end(b)[0] < end(a)[0] - .3 for a, b in P)} | {sum(down(b, 5) and not down(a, 5) for a, b in P)} | {sum(down(a, 5) and not down(b, 5) for a, b in P)} |")
        if z: worst += [(act, *k[2], round(end(a)[0], 2), round(end(b)[0], 2)) for k, (a, b) in zip(K, P) if end(b)[0] < end(a)[0] - .3 and end(b)[0] < 8 - .009]
print('\nshorter with the law by more than 0.3 s:'); [print('  ', *w) for w in worst]
# The same with the ride ended where the surfer stops standing (read.py's `gone`): the game's fall test lets one lie on a board that has stopped.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as q
stop = lambda L: min(8, q.gone(L) or end(L)[0])
print('\nended where the surfer stops standing\n| | rides | down at 5 s | down at 8 s | mean, s | longer / shorter by 0.3 s |\n| --- | --- | --- | --- | --- | --- |')
for act in WHAT:
    P = [(stop(F[k]['off']), stop(F[k]['sq'])) for k in F if k[1] == act and len(F[k]) == 2]
    if P: print(f"| {WHAT[act]} | {len(P)} | {sum(a < 4.991 for a, _ in P)} -> {sum(b < 4.991 for _, b in P)} | {sum(a < 7.991 for a, _ in P)} -> {sum(b < 7.991 for _, b in P)} | {sum(a for a, _ in P) / len(P):.2f} -> {sum(b for _, b in P) / len(P):.2f} | {sum(b > a + .3 for a, b in P)} / {sum(b < a - .3 for a, b in P)} |")
for act in WHAT:
    for k in F:
        if k[1] == act and len(F[k]) == 2 and stop(F[k]['sq']) < stop(F[k]['off']) - .15: print('   sooner by more than 0.15 s:', act, *k[2], round(stop(F[k]['off']), 2), round(stop(F[k]['sq']), 2))
from statistics import median
near = lambda L, t: next((r for r in L if abs(r['tS'] - t) < .009 and r['at']), None)
print('\nthe nose since 1 s, with it less without, deg: median, worst tenth, rides that lose more than 10 (pairs that both still stand); and who is down only with it / only without\n| | 2 s | 3 s | 4 s | 5 s | by 5 s | by 8 s |\n| --- | --- | --- | --- | --- | --- | --- |')
for act in WHAT:
    K = [k for k in F if k[1] == act and len(F[k]) == 2]; c = []
    if not K: continue
    for t in (2, 3, 4, 5):
        D = []
        for k in K:
            e = [near(F[k][arm], u) for arm in ('off', 'sq') for u in (1, t)]; side = 1 if k[2][3] == 'left' else -1
            if None not in e: D.append(side * (q.wrap(e[3]['hd'] - e[2]['hd']) - q.wrap(e[1]['hd'] - e[0]['hd'])))
        D.sort(); c.append(f"{median(D):+.1f}, {D[len(D) // 10]:+.0f}, {sum(d < -10 for d in D)} of {len(D)}" if len(D) > 4 else '-')
    for t in (5, 8): c.append(' / '.join(str(sum(down(F[k][x], t) and not down(F[k][y], t) for k in K)) for x, y in (('sq', 'off'), ('off', 'sq'))))
    print(f"| {WHAT[act]} | " + ' | '.join(c) + ' |')
if len(sys.argv) > 2:
    n = same = 0
    for k, v in F.items():
        if k[1] != 'plain': continue
        name, wave, stance, side = k[2]
        for arm, L in v.items():
            p = f'{sys.argv[2]}/{arm}/{name}.jsonl'
            if not os.path.exists(p): continue
            R = [d for d in map(json.loads, (l for l in open(p) if l.startswith('{"kind":"f"'))) if d['wave'] == wave and d['script'] == f'{stance}:{side}']
            if not R: continue
            n += 1; ok = len(R) == len(L) and all(all(x[q] == y.get(q) for q in x if q not in ('script', 'sq')) for x, y in zip(R, L)); same += ok
            if not ok: print('differs', k, arm, len(R), len(L), next(((x['tS'], [q for q in x if q not in ('script', 'sq') and x[q] != y.get(q)][:4]) for x, y in zip(R, L) if any(x[q] != y.get(q) for q in x if q not in ('script', 'sq'))), None))
    print(f"`plain` against the report's own rides: {same} of {n} equal in every row")
